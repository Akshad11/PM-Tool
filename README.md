# PM-Tool (Multi-Tenant Project Management & SaaS Platform)

A full-stack multi-tenant Project Management tool built with **NestJS**, **Next.js 16**, **PostgreSQL 16**, **Prisma ORM**, and **Redis 7**.

---

## 🚀 Quick Start with Docker

The entire platform is containerized and managed via Docker Compose and 4 automated scripts for Windows and Linux/macOS.

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Windows / macOS) or Docker Engine + Docker Compose v2 (Linux)

---

## 🛠️ The 4 Management Scripts

| Script | Purpose | Windows Command | Linux / macOS Command |
| :--- | :--- | :--- | :--- |
| **1. Full Deploy** | Builds images, waits for DB, syncs Prisma models, seeds Super Admin & tenants, and starts Frontend & Backend | `.\deployment\deploy-all.bat` | `./deployment/deploy-all.sh` |
| **2. Pull & Recreate** | Pulls latest Git commits, rebuilds images, recreates containers **without data loss**, and syncs Prisma schema | `.\deployment\pull-recreate.bat` | `./deployment/pull-recreate.sh` |
| **3. Delete Data** | Confirmation-guarded wipe of PostgreSQL, Redis, and upload volumes (keeps built images intact) | `.\deployment\delete-data.bat` | `./deployment/delete-data.sh` |
| **4. Full Delete All** | Confirmation-guarded teardown of all containers, volumes, networks, and locally built images | `.\deployment\delete-all.bat` | `./deployment/delete-all.sh` |

---

## 🌐 Service Endpoints

Once deployed, access the services:

- **Frontend Web Application**: [http://localhost:3000](http://localhost:3000)
- **Backend REST API**: [http://localhost:5000/api/v1](http://localhost:5000/api/v1)
- **API Swagger Documentation**: [http://localhost:5000/docs](http://localhost:5000/docs)
- **PostgreSQL**: `localhost:5432` (`db: hrms_db`, `user: postgres`, `pass: postgres`)
- **Redis**: `localhost:6379`

---

## 🔑 Default Super Admin Credentials

When the database is seeded by `deploy-all`, the following master administrative user is provisioned:

- **Email**: `superadmin@system.com`
- **Password**: `Admin@123`

---

## 📁 Architecture Overview

```text
├── docker-compose.yml       # Docker Compose multi-service specification
├── .env.example             # Template for all environment variables
├── .env                     # Active environment configuration
├── deployment/              # Automated management scripts
│   ├── deploy-all.bat/.sh       # Script 1: Full build, deploy, Prisma sync & seed
│   ├── pull-recreate.bat/.sh    # Script 2: Git pull & container recreation
│   ├── delete-data.bat/.sh      # Script 3: Clear DB/Redis/Upload volumes
│   └── delete-all.bat/.sh       # Script 4: Full teardown of images, volumes & containers
├── backend/                 # NestJS 11 + Prisma ORM + PostgreSQL + Redis
│   ├── Dockerfile
│   ├── docker-entrypoint.sh
│   └── prisma/
│       ├── schema.prisma
│       └── seed.ts
└── frontend/                # Next.js 16 + React 19 + Tailwind CSS
    ├── Dockerfile
    └── .dockerignore
```
