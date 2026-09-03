const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, "data", "projects.json");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function getProjects() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  } catch {
    return [];
  }
}

function saveProjects(projects) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(projects, null, 2));
}

app.get("/api/health", (req, res) => {
  res.json({
    status: "online",
    service: "Project Hub API",
    timestamp: new Date().toISOString()
  });
});

app.get("/api/projects", (req, res) => {
  res.json(getProjects());
});

app.post("/api/projects", (req, res) => {
  const name = String(req.body.name || "").trim();
  const type = String(req.body.type || "").trim();

  if (!name || !type) {
    return res.status(400).json({
      error: "Name and type are required"
    });
  }

  const projects = getProjects();

  const project = {
    id: projects.length
      ? Math.max(...projects.map(p => p.id)) + 1
      : 1,
    name,
    type
  };

  projects.push(project);
  saveProjects(projects);

  res.status(201).json(project);
});

app.put("/api/projects/:id", (req, res) => {
  const id = Number(req.params.id);
  const projects = getProjects();
  const project = projects.find(p => p.id === id);

  if (!project) {
    return res.status(404).json({
      error: "Project not found"
    });
  }

  const name = String(req.body.name || "").trim();
  const type = String(req.body.type || "").trim();

  if (!name || !type) {
    return res.status(400).json({
      error: "Name and type are required"
    });
  }

  project.name = name;
  project.type = type;

  saveProjects(projects);

  res.json({
    message: "Project updated successfully",
    project
  });
});

app.delete("/api/projects/:id", (req, res) => {
  const id = Number(req.params.id);
  const projects = getProjects();
  const updated = projects.filter(p => p.id !== id);

  if (updated.length === projects.length) {
    return res.status(404).json({
      error: "Project not found"
    });
  }

  saveProjects(updated);

  res.json({
    message: "Project deleted successfully"
  });
});

app.use("/api", (req, res) => {
  res.status(404).json({
    error: "API endpoint not found"
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Project Hub running at http://localhost:${PORT}`);
});
