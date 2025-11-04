# ✈️ Air Learning Platform

Plataforma educativa con arquitectura híbrida (Local + AWS S3) y sistema de roles diferenciados.

## 🚀 Inicio Rápido

### 1. Backend
```bash
cd backend
npm install
copy .env.example .env
# Editar .env con tus credenciales
psql -U postgres -c "CREATE DATABASE air_learning"
psql -U postgres -d air_learning -f database.sql
npm run dev
```

### 2. Frontend
```bash
npm install
npm run dev
```

### 3. Acceder
- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- **Login:** admin@airlearning.com / admin123

## 📚 Documentación Completa
Ver ackend/README.md para documentación detallada de la API y configuración de AWS S3 híbrido.

## 🎯 Roles
- **ADMIN:** Gestión total, asignar alumnos a cursos
- **PROFESOR:** Crear cursos, módulos y subir videos
- **ALUMNO:** Ver cursos inscritos, seguir progreso

## 🏗️ Stack
- Frontend: React + TypeScript + Vite
- Backend: Node.js + Express + PostgreSQL
- Storage: AWS S3 (híbrido) + Local File Server
- Auth: JWT

---
Desarrollado con ❤️ - Air Learning 2024
