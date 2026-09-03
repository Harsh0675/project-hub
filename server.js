const express = require("express");
const fs = require("fs");
const path = require("path");
const { Pool } = require("pg");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, "data", "projects.json");
const usePostgres = Boolean(process.env.DATABASE_URL);

const pool = usePostgres
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === "production"
        ? { rejectUnauthorized: false }
        : false
    })
  : null;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function readJsonProjects() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  } catch {
    return [];
  }
}

function saveJsonProjects(projects) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(projects, null, 2));
}

async function initDatabase() {
  if (!usePostgres) return;

  await pool.query(`
    CREATE TABLE IF NOT EXISTS projects (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  const count = await pool.query("SELECT COUNT(*)::int AS count FROM projects");

  if (count.rows[0].count === 0) {
    const seed = readJsonProjects();
    for (const project of seed) {
      await pool.query(
        "INSERT INTO projects (id, name, type) VALUES ($1, $2, $3) ON CONFLICT (id) DO NOTHING",
        [project.id, project.name, project.type]
      );
    }
    if (seed.length) {
      await pool.query(`SELECT setval(pg_get_serial_sequence('projects','id'), GREATEST((SELECT MAX(id) FROM projects), 1))`);
    }
  }
}

async function getProjects() {
  if (usePostgres) {
    const result = await pool.query("SELECT id, name, type FROM projects ORDER BY id");
    return result.rows;
  }
  return readJsonProjects();
}

app.get("/api/health", async (req, res) => {
  try {
    let database = "json";
    if (usePostgres) {
      await pool.query("SELECT 1");
      database = "postgresql";
    }
    res.json({
      status: "online",
      service: "Project Hub API",
      database,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(503).json({ status: "degraded", database: "unavailable" });
  }
});

app.get("/api/projects", async (req, res) => {
  try {
    res.json(await getProjects());
  } catch (error) {
    res.status(500).json({ error: "Failed to load projects" });
  }
});

app.post("/api/projects", async (req, res) => {
  const name = String(req.body.name || "").trim();
  const type = String(req.body.type || "").trim();

  if (!name || !type) {
    return res.status(400).json({ error: "Name and type are required" });
  }

  try {
    if (usePostgres) {
      const result = await pool.query(
        "INSERT INTO projects (name, type) VALUES ($1, $2) RETURNING id, name, type",
        [name, type]
      );
      return res.status(201).json(result.rows[0]);
    }

    const projects = readJsonProjects();
    const project = {
      id: projects.length ? Math.max(...projects.map(p => p.id)) + 1 : 1,
      name,
      type
    };
    projects.push(project);
    saveJsonProjects(projects);
    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ error: "Failed to create project" });
  }
});

app.put("/api/projects/:id", async (req, res) => {
  const id = Number(req.params.id);
  const name = String(req.body.name || "").trim();
  const type = String(req.body.type || "").trim();

  if (!Number.isInteger(id) || !name || !type) {
    return res.status(400).json({ error: "Valid id, name and type are required" });
  }

  try {
    if (usePostgres) {
      const result = await pool.query(
        "UPDATE projects SET name=$1, type=$2, updated_at=NOW() WHERE id=$3 RETURNING id, name, type",
        [name, type, id]
      );
      if (!result.rowCount) return res.status(404).json({ error: "Project not found" });
      return res.json({ message: "Project updated successfully", project: result.rows[0] });
    }

    const projects = readJsonProjects();
    const project = projects.find(p => p.id === id);
    if (!project) return res.status(404).json({ error: "Project not found" });
    project.name = name;
    project.type = type;
    saveJsonProjects(projects);
    res.json({ message: "Project updated successfully", project });
  } catch (error) {
    res.status(500).json({ error: "Failed to update project" });
  }
});

app.delete("/api/projects/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: "Invalid project id" });

  try {
    if (usePostgres) {
      const result = await pool.query("DELETE FROM projects WHERE id=$1", [id]);
      if (!result.rowCount) return res.status(404).json({ error: "Project not found" });
      return res.json({ message: "Project deleted successfully" });
    }

    const projects = readJsonProjects();
    const updated = projects.filter(p => p.id !== id);
    if (updated.length === projects.length) return res.status(404).json({ error: "Project not found" });
    saveJsonProjects(updated);
    res.json({ message: "Project deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete project" });
  }
});

app.use("/api", (req, res) => {
  res.status(404).json({ error: "API endpoint not found" });
});

async function start() {
  try {
    await initDatabase();
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Project Hub running on port ${PORT} (${usePostgres ? "PostgreSQL" : "JSON storage"})`);
    });
  } catch (error) {
    console.error("Database initialization failed:", error.message);
    process.exit(1);
  }
}

start();
