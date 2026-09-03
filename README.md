# Project Hub

A full-stack project management dashboard built with Node.js, Express, and PostgreSQL.

## 🚀 Live Demo

**https://project-hub-gwme.onrender.com/**

## Features

- Project dashboard
- Add, edit, search, and delete projects
- Project statistics
- PostgreSQL persistence
- JSON fallback for local development
- Health check API
- Responsive UI
- Dark/light mode

## Tech Stack

- Node.js
- Express.js
- PostgreSQL
- HTML, CSS, JavaScript

## API

- `GET /api/projects`
- `POST /api/projects`
- `PUT /api/projects/:id`
- `DELETE /api/projects/:id`
- `GET /api/health`

## Deployment

Deployed on Render with PostgreSQL persistence. The application uses the `DATABASE_URL` environment variable for PostgreSQL and falls back to JSON storage when it is not configured.
