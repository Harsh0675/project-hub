# 🚀 Project Hub

A full-stack project management dashboard for managing, searching, and tracking software projects.

[![Live Demo](https://img.shields.io/badge/Live-Demo-success)](https://project-hub-gwme.onrender.com/)
[![Node.js](https://img.shields.io/badge/Node.js-26.x-green)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express.js-5.x-lightgrey)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Persistence-blue)](https://www.postgresql.org/)
[![Render](https://img.shields.io/badge/Deployed-Render-purple)](https://render.com/)

## 🌐 Live Demo

👉 **https://project-hub-gwme.onrender.com/**

## ✨ Features

- 📊 Project dashboard and statistics
- ➕ Add projects
- ✏️ Edit projects
- 🗑️ Delete projects
- 🔎 Search projects
- 🗄️ PostgreSQL persistent storage
- 🔄 JSON fallback for local development
- ❤️ API health check
- 📱 Responsive mobile-friendly interface
- 🌙 Dark/light mode
- 🚀 Render deployment

## 🛠️ Tech Stack

- **Backend:** Node.js, Express.js
- **Database:** PostgreSQL
- **Fallback Storage:** JSON
- **Frontend:** HTML, CSS, JavaScript
- **Deployment:** Render

## 🔌 API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/projects` | Get all projects |
| POST | `/api/projects` | Create a project |
| PUT | `/api/projects/:id` | Update a project |
| DELETE | `/api/projects/:id` | Delete a project |
| GET | `/api/health` | Check API/database health |

## 💾 Data Persistence

The application uses PostgreSQL when the `DATABASE_URL` environment variable is configured. For local development without PostgreSQL, it automatically falls back to JSON storage.

When PostgreSQL is empty, the application can seed the database from the existing project data.

## 🚀 Run Locally

```bash
npm install
npm start
```

Then open:

```text
http://localhost:3000
```

For PostgreSQL, configure `DATABASE_URL` using your local environment or deployment platform. Never commit database credentials to GitHub.

## ☁️ Deployment

The application is deployed on Render and connected to the GitHub repository. PostgreSQL persistence is configured through the `DATABASE_URL` environment variable.

## 📁 Project Structure

```text
project-hub/
├── data/
│   └── projects.json
├── public/
│   ├── index.html
│   └── style.css
├── server.js
├── package.json
├── package-lock.json
├── .env.example
└── README.md
```

## 👨‍💻 Author

**Harsh**

GitHub: [@Harsh0675](https://github.com/Harsh0675)

---

⭐ If you find this project useful, consider giving the repository a star!