# Air Learning Platform - Backend

Backend API para la plataforma educativa Air Learning con arquitectura híbrida (Local Storage + AWS S3).

## 🏗️ Arquitectura

### Stack Tecnológico
- **Node.js** + Express
- **PostgreSQL** (Base de datos)
- **AWS S3** (Almacenamiento híbrido)
- **JWT** (Autenticación)
- **Multer** (Subida de archivos)

### Arquitectura Híbrida de Almacenamiento

La plataforma utiliza una configuración híbrida única:

```
Cliente → Backend → AWS S3 (Gateway) → Servidor Local → Videos
                                ↓
                          Base de Datos (Metadata)
```

**Flujo de Subida de Video:**
1. Video se guarda en el file server local
2. Metadata se sube a AWS S3 (configurado para apuntar al servidor local)
3. Información se registra en PostgreSQL
4. S3 actúa como gateway hacia el almacenamiento local

**Flujo de Consulta de Video:**
1. Cliente solicita video
2. Backend genera URL firmada de S3
3. S3 redirige al servidor local
4. Video se transmite desde almacenamiento local
5. Cliente recibe el stream

## 📋 Requisitos Previos

- Node.js 18+ 
- PostgreSQL 14+
- AWS Account (para configuración S3)
- MinIO (opcional, para simular S3 localmente)

## 🚀 Instalación

### 1. Instalar Dependencias

```bash
cd backend
npm install
```

### 2. Configurar PostgreSQL

```bash
# Crear base de datos
psql -U postgres
CREATE DATABASE air_learning;
\q

# Ejecutar script de schema
psql -U postgres -d air_learning -f database.sql
```

### 3. Configurar Variables de Entorno

```bash
cp .env.example .env
```

Editar `.env` con tus valores:

```env
# Server
PORT=5000

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=air_learning
DB_USER=postgres
DB_PASSWORD=tu_password

# JWT
JWT_SECRET=tu_clave_secreta_muy_segura
JWT_EXPIRES_IN=24h

# AWS S3 (Configuración Híbrida)
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=tu_access_key
AWS_SECRET_ACCESS_KEY=tu_secret_key
AWS_BUCKET_NAME=air-learning-videos
AWS_ENDPOINT=http://localhost:9000  # Apunta a servidor local
AWS_FORCE_PATH_STYLE=true

# Local Storage
LOCAL_STORAGE_PATH=./uploads/videos
```

### 4. Configurar AWS S3 Híbrido

#### Opción A: Usar MinIO (Recomendado para desarrollo)

```bash
# Instalar MinIO
# Windows (con Chocolatey):
choco install minio

# O descargar desde: https://min.io/download

# Ejecutar MinIO
minio server C:\minio-data --console-address ":9001"

# Acceder a consola: http://localhost:9001
# Crear bucket: air-learning-videos
```

#### Opción B: AWS S3 Real con VPN/Endpoint

```bash
# Configurar AWS PrivateLink o VPN
# Configurar endpoint personalizado en AWS S3
# Apuntar endpoint a tu servidor local
```

### 5. Crear Usuario Admin Inicial

```bash
# Editar database.sql y cambiar el hash de password
# O usar este script:

node -e "const bcrypt = require('bcryptjs'); console.log(bcrypt.hashSync('admin123', 10));"

# Copiar el hash y ejecutar:
psql -U postgres -d air_learning -c "INSERT INTO users (email, password_hash, first_name, last_name, role) VALUES ('admin@airlearning.com', 'TU_HASH_AQUI', 'Admin', 'User', 'admin');"
```

## 🎯 Ejecutar el Servidor

### Modo Desarrollo
```bash
npm run dev
```

### Modo Producción
```bash
npm start
```

El servidor estará disponible en `http://localhost:5000`

## 📚 API Endpoints

### Autenticación

#### POST /api/auth/register
Registrar nuevo usuario.

```json
{
  "email": "usuario@example.com",
  "password": "password123",
  "firstName": "Juan",
  "lastName": "Pérez",
  "role": "student" // "student" | "professor" | "admin"
}
```

#### POST /api/auth/login
Iniciar sesión.

```json
{
  "email": "usuario@example.com",
  "password": "password123"
}
```

**Respuesta:**
```json
{
  "token": "jwt_token_aqui",
  "user": {
    "id": "uuid",
    "email": "usuario@example.com",
    "firstName": "Juan",
    "lastName": "Pérez",
    "role": "student"
  }
}
```

#### GET /api/auth/me
Obtener información del usuario autenticado.

**Headers:** `Authorization: Bearer <token>`

### Usuarios (Admin only)

#### GET /api/users
Listar todos los usuarios.

**Query Params:**
- `role`: Filtrar por rol
- `search`: Buscar por nombre o email

#### GET /api/users/students/enrollments
Listar alumnos con sus suscripciones.

**Ejemplo de respuesta:**
```json
{
  "students": [
    {
      "id": "uuid",
      "firstName": "Alumno",
      "lastName": "1",
      "email": "alumno1@example.com",
      "courses": [
        {
          "courseId": "uuid",
          "courseTitle": "Clase 1",
          "enrolledAt": "2024-01-01"
        },
        {
          "courseId": "uuid",
          "courseTitle": "Clase 3",
          "enrolledAt": "2024-01-02"
        }
      ]
    }
  ]
}
```

#### POST /api/users
Crear usuario.

#### PUT /api/users/:id
Actualizar usuario.

#### DELETE /api/users/:id
Eliminar usuario.

### Cursos

#### GET /api/courses
Listar cursos (filtrados según rol).

- **Admin:** Ve todos los cursos
- **Professor:** Ve solo sus cursos
- **Student:** Ve solo cursos en los que está inscrito

#### GET /api/courses/:id
Obtener detalle de curso con módulos y videos.

#### POST /api/courses
Crear curso (Professor/Admin).

```json
{
  "title": "Introducción a Python",
  "description": "Curso completo de Python",
  "thumbnailUrl": "https://example.com/thumb.jpg"
}
```

#### PUT /api/courses/:id
Actualizar curso.

#### DELETE /api/courses/:id
Eliminar curso.

#### POST /api/courses/:id/enroll
Inscribir alumno en curso (Admin only).

```json
{
  "studentId": "uuid_del_alumno"
}
```

#### DELETE /api/courses/:id/enroll/:studentId
Desinscribir alumno (Admin only).

### Módulos

#### POST /api/courses/:courseId/modules
Crear módulo en curso.

```json
{
  "title": "Módulo 1: Bienvenida",
  "description": "Introducción al curso",
  "orderIndex": 0
}
```

#### PUT /api/modules/:moduleId
Actualizar módulo.

#### DELETE /api/modules/:moduleId
Eliminar módulo.

### Videos

#### POST /api/modules/:moduleId/videos
Subir video a módulo (Multipart/Form-Data).

**Form Data:**
- `video`: Archivo de video (max 500MB)
- `title`: Título del video
- `description`: Descripción
- `orderIndex`: Orden en el módulo

**Proceso de subida:**
1. Video se guarda localmente
2. Se sube metadata a S3
3. Se registra en base de datos
4. Se retorna confirmación

#### GET /api/videos/:videoId/stream
Obtener URL de streaming.

**Respuesta:**
```json
{
  "videoId": "uuid",
  "title": "Video 1",
  "streamUrl": "https://s3-signed-url...",
  "duration": 1200
}
```

**Flujo:**
1. Backend genera URL firmada de S3
2. S3 redirige a servidor local
3. Video se transmite desde almacenamiento local

#### DELETE /api/videos/:videoId
Eliminar video (del almacenamiento local y S3).

#### POST /api/videos/:videoId/progress
Actualizar progreso de video (Student).

```json
{
  "completed": false,
  "lastPosition": 125 // segundos
}
```

## 🔒 Sistema de Autenticación y Autorización

### Roles y Permisos

#### ADMIN
- ✅ Acceso total
- ✅ Gestión de usuarios (CRUD)
- ✅ Ver todos los cursos y módulos
- ✅ Asignar alumnos a cursos
- ✅ Ver listado de alumnos con suscripciones
- ✅ Acceso a logs y estadísticas

#### PROFESSOR
- ✅ Ver solo SUS cursos
- ✅ Crear y editar sus cursos
- ✅ Gestionar módulos de sus cursos
- ✅ Subir y eliminar videos
- ❌ NO puede ver cursos de otros profesores
- ❌ NO puede asignar calificaciones

#### STUDENT
- ✅ Ver solo cursos inscritos
- ✅ Ver videos de sus cursos
- ✅ Actualizar progreso de videos
- ❌ NO puede ver otros cursos
- ❌ NO puede subir contenido

### Middleware de Autenticación

```javascript
// Proteger ruta
import { authenticate, isAdmin } from './middleware.js';

router.get('/protected', authenticate, (req, res) => {
  // req.user contiene info del usuario
});

// Solo admins
router.get('/admin-only', authenticate, isAdmin, (req, res) => {
  // Solo accesible por admins
});
```

## 🗄️ Esquema de Base de Datos

### Tablas Principales

1. **users** - Usuarios del sistema
2. **courses** - Cursos creados por profesores
3. **modules** - Módulos dentro de cursos
4. **videos** - Videos en módulos
5. **enrollments** - Relación muchos-a-muchos (estudiantes ↔ cursos)
6. **progress** - Progreso de videos por estudiante
7. **activity_logs** - Registro de actividades

### Relaciones

```
users (professor) --1:N--> courses
courses --1:N--> modules
modules --1:N--> videos
users (student) --N:M--> courses (via enrollments)
users (student) --1:N--> progress
videos --1:N--> progress
```

## ☁️ Configuración Detallada AWS S3 Híbrido

### Arquitectura Híbrida

La configuración híbrida permite:
- Videos almacenados localmente (control total, menor costo)
- AWS S3 como gateway/proxy (escalabilidad, CDN)
- Sincronización bidireccional
- Fallback automático

### Configurar MinIO como S3 Local

```bash
# 1. Instalar MinIO
minio server C:\minio-data

# 2. Acceder a http://localhost:9001

# 3. Crear bucket "air-learning-videos"

# 4. Configurar .env
AWS_ENDPOINT=http://localhost:9000
AWS_ACCESS_KEY_ID=minioadmin
AWS_SECRET_ACCESS_KEY=minioadmin
```

### Configurar AWS S3 Real

```bash
# 1. Crear bucket en AWS S3

# 2. Configurar AWS CLI
aws configure

# 3. Crear VPN o PrivateLink hacia tu servidor local

# 4. Configurar endpoint personalizado
AWS_ENDPOINT=https://your-custom-endpoint.amazonaws.com
```

### Funciones de Storage Híbrido

Ver `backend/s3Config.js`:

- `uploadVideoToHybridStorage()` - Sube a local + S3
- `getVideoStreamUrl()` - Genera URL firmada
- `deleteVideoFromHybridStorage()` - Elimina de ambos
- `videoExistsInStorage()` - Verifica existencia

## 🧪 Testing

```bash
# Probar salud del servidor
curl http://localhost:5000/health

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@airlearning.com","password":"admin123"}'

# Obtener cursos (con token)
curl http://localhost:5000/api/courses \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 📈 Monitoreo y Logs

Todos los eventos importantes se registran en `activity_logs`:

```sql
SELECT * FROM activity_logs 
WHERE user_id = 'uuid' 
ORDER BY created_at DESC 
LIMIT 10;
```

Tipos de eventos:
- USER_REGISTERED, USER_LOGIN
- COURSE_CREATED, COURSE_UPDATED, COURSE_DELETED
- MODULE_CREATED, MODULE_UPDATED, MODULE_DELETED
- VIDEO_UPLOADED, VIDEO_DELETED
- STUDENT_ENROLLED, STUDENT_UNENROLLED

## 🔧 Troubleshooting

### Error: Database connection failed
```bash
# Verificar PostgreSQL está corriendo
pg_isready

# Verificar credenciales en .env
```

### Error: AWS S3 connection failed
```bash
# Verificar MinIO está corriendo
curl http://localhost:9000/minio/health/live

# Verificar credenciales en .env
```

### Error: Video upload fails
```bash
# Verificar permisos de carpeta uploads
# Verificar límite de tamaño en multer
# Verificar espacio en disco
```

## 🚀 Deployment

### Producción

1. Configurar variables de entorno de producción
2. Usar PM2 para gestionar proceso:

```bash
npm install -g pm2
pm2 start server.js --name air-learning-api
pm2 save
pm2 startup
```

3. Configurar NGINX como reverse proxy
4. Configurar SSL con Let's Encrypt
5. Configurar backup automático de PostgreSQL
6. Configurar monitoreo con CloudWatch o Datadog

## 📝 Licencia

Air Learning Platform - 2024
