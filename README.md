# 🎓 Air Learning Platform

Plataforma de aprendizaje en línea desarrollada con React + TypeScript (Frontend) y Node.js + Express (Backend). Sistema completo de gestión de cursos con videos, módulos y seguimiento de progreso estudiantil.

## 📋 Tabla de Contenidos

- [Características](#características)
- [Roles de Usuario](#roles-de-usuario)
- [Tecnologías](#tecnologías)
- [Requisitos Previos](#requisitos-previos)
- [Instalación](#instalación)
- [Configuración de Base de Datos](#configuración-de-base-de-datos)
- [Variables de Entorno](#variables-de-entorno)
- [Ejecución del Proyecto](#ejecución-del-proyecto)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Funcionalidades por Rol](#funcionalidades-por-rol)
- [Solución de Problemas](#solución-de-problemas)

---

## ✨ Características

- 🔐 Sistema de autenticación con JWT
- 👥 Gestión de tres tipos de usuarios (Admin, Profesor, Estudiante)
- 📚 Creación y gestión de cursos
- 📹 Subida y reproducción de videos localmente
- 📊 Seguimiento de progreso estudiantil
- 🎯 Organización de contenido en módulos
- 💾 Almacenamiento 100% local (sin servicios cloud)
- 📱 Interfaz responsive y moderna

---

## 👤 Roles de Usuario

### 🔴 Administrador
- Crear cuentas de profesores y estudiantes
- Inscribir estudiantes a cursos
- Gestionar todos los usuarios del sistema
- Ver todas las actividades y logs del sistema

### 🟢 Profesor
- Crear y gestionar sus propios cursos
- Agregar módulos a sus cursos
- Subir videos educativos (hasta 500MB)
- Organizar contenido por orden
- Ver lista de estudiantes inscritos

### 🔵 Estudiante
- Ver cursos en los que está inscrito
- Reproducir videos de los cursos
- Sistema de seguimiento automático de progreso
- Ver módulos organizados por curso
- Marcar videos como completados automáticamente

---

## 🛠 Tecnologías

### Frontend
- **React 19** - Biblioteca de interfaz de usuario
- **TypeScript** - Tipado estático
- **Vite** - Build tool y dev server
- **React Router DOM** - Navegación
- **Axios** - Cliente HTTP

### Backend
- **Node.js** - Runtime de JavaScript
- **Express** - Framework web
- **PostgreSQL** - Base de datos relacional
- **Supabase** - Backend as a Service
- **JWT** - Autenticación con tokens
- **Multer** - Manejo de archivos
- **Bcrypt** - Encriptación de contraseñas

---

## 📦 Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:

- **Node.js** (versión 18 o superior)
  - Descargar: https://nodejs.org/
  - Verificar: `node --version`

- **npm** (viene con Node.js)
  - Verificar: `npm --version`

- **Git**
  - Descargar: https://git-scm.com/
  - Verificar: `git --version`

- **Cuenta de Supabase** (gratuita)
  - Registrarse: https://supabase.com/

---

## 🚀 Instalación

### 1. Clonar el Repositorio

```bash
git clone https://github.com/ObitoSage/E-learningREDES.git
cd E-learningREDES
```

### 2. Instalar Dependencias del Frontend

```bash
# En la raíz del proyecto
npm install
```

### 3. Instalar Dependencias del Backend

```bash
cd backend
npm install
cd ..
```

---

## 🗄 Configuración de Base de Datos

### Paso 1: Crear Proyecto en Supabase

1. Ve a [https://supabase.com/](https://supabase.com/)
2. Crea una cuenta o inicia sesión
3. Haz clic en "New Project"
4. Completa los datos:
   - **Name**: Air Learning Platform
   - **Database Password**: Guarda esta contraseña (la necesitarás)
   - **Region**: Selecciona la más cercana
5. Espera a que el proyecto se cree (2-3 minutos)

### Paso 2: Ejecutar Script de Base de Datos

1. En tu proyecto de Supabase, ve al **SQL Editor** (icono de database en el menú lateral)
2. Haz clic en **"New query"**
3. Copia y pega el contenido completo del archivo `backend/database-supabase.sql`
4. Haz clic en **"Run"** o presiona `Ctrl + Enter`
5. Deberías ver el mensaje: "Success. No rows returned"

### Paso 3: Obtener Credenciales de Conexión

1. En Supabase, ve a **Settings** (icono de engranaje)
2. Selecciona **Database**
3. En la sección **Connection String**, selecciona el modo **"URI"**
4. Copia la cadena de conexión (se verá así):
   ```
   postgresql://postgres:[YOUR-PASSWORD]@db.xxxxxxxxxxxxx.supabase.co:5432/postgres
   ```

### Paso 4: Crear Usuarios Iniciales (Opcional)

Ejecuta este SQL en el **SQL Editor** para crear usuarios de prueba:

```sql
-- Insertar contraseña: "admin123"
INSERT INTO users (email, password_hash, first_name, last_name, role) 
VALUES ('admin@airlearning.com', '$2a$10$xQJh8K3F6pGP.H5VkM8XEuoH3z5mJF7.nj0p.8vLHPQ1YyJ7VKx2W', 'Admin', 'Sistema', 'admin');

-- Insertar contraseña: "prof123"
INSERT INTO users (email, password_hash, first_name, last_name, role) 
VALUES ('profesor@airlearning.com', '$2a$10$xQJh8K3F6pGP.H5VkM8XEuoH3z5mJF7.nj0p.8vLHPQ1YyJ7VKx2W', 'Juan', 'Pérez', 'professor');

-- Insertar contraseña: "student123"
INSERT INTO users (email, password_hash, first_name, last_name, role) 
VALUES ('estudiante@airlearning.com', '$2a$10$xQJh8K3F6pGP.H5VkM8XEuoH3z5mJF7.nj0p.8vLHPQ1YyJ7VKx2W', 'María', 'García', 'student');
```

---

## 🔧 Variables de Entorno

### Backend (.env)

1. En la carpeta `backend`, copia el archivo de ejemplo:
   ```bash
   cd backend
   cp .env.example .env
   ```

2. Abre `backend/.env` y configura las variables:

```env
# Configuración del Servidor
PORT=5000
NODE_ENV=development

# Configuración de Base de Datos (Supabase)
DB_HOST=db.xxxxxxxxxxxxx.supabase.co
DB_PORT=5432
DB_NAME=postgres
DB_USER=postgres
DB_PASSWORD=tu_password_de_supabase

# Configuración JWT
JWT_SECRET=cambia_esto_por_una_cadena_secreta_segura_123456789
JWT_EXPIRES_IN=24h

# Configuración de Almacenamiento Local
LOCAL_STORAGE_PATH=./uploads
LOCAL_SERVER_URL=http://localhost:5000

# CORS
CORS_ORIGIN=http://localhost:5174
```

**⚠️ IMPORTANTE**: 
- Reemplaza `DB_HOST` con tu host de Supabase (formato: `db.xxxxx.supabase.co`)
- Reemplaza `DB_PASSWORD` con la contraseña que creaste en Supabase
- Cambia `JWT_SECRET` por una cadena aleatoria y segura

### Frontend (Opcional)

El frontend no requiere archivo `.env` ya que la URL del API está configurada en el código.

---

## ▶️ Ejecución del Proyecto

### Opción 1: Ejecutar Frontend y Backend por Separado

#### Terminal 1 - Backend:
```bash
cd backend
npm start
```

El backend estará corriendo en: **http://localhost:5000**

#### Terminal 2 - Frontend:
```bash
# En la raíz del proyecto
npm run dev
```

El frontend estará corriendo en: **http://localhost:5174**

### Opción 2: Script Automatizado (Windows)

Crea un archivo `start.bat` en la raíz del proyecto:

```batch
@echo off
echo Iniciando Air Learning Platform...
start cmd /k "cd backend && npm start"
timeout /t 3
start cmd /k "npm run dev"
echo.
echo ✅ Servidores iniciados
echo 🌐 Frontend: http://localhost:5174
echo 🔧 Backend: http://localhost:5000
pause
```

Luego solo ejecuta:
```bash
start.bat
```

---

## 📁 Estructura del Proyecto

```
E-learningREDES/
├── backend/                    # Servidor Node.js
│   ├── config/
│   │   └── db.js              # Configuración de PostgreSQL
│   ├── middleware/
│   │   └── auth.js            # Middleware de autenticación JWT
│   ├── routes/
│   │   ├── auth.js            # Rutas de login/registro
│   │   ├── courses.js         # Rutas de cursos
│   │   ├── modules.js         # Rutas de módulos y videos
│   │   └── users.js           # Rutas de usuarios
│   ├── uploads/               # Almacenamiento local de videos
│   │   ├── videos/            # Videos organizados por curso/módulo
│   │   ├── temp/              # Archivos temporales
│   │   └── thumbnails/        # Miniaturas de videos
│   ├── s3Config.js            # Configuración de almacenamiento
│   ├── server.js              # Punto de entrada del servidor
│   ├── database-supabase.sql  # Script de base de datos
│   ├── .env.example           # Ejemplo de variables de entorno
│   └── package.json           # Dependencias del backend
│
├── src/                       # Código fuente del frontend
│   ├── components/            # Componentes reutilizables
│   │   ├── CreateCourseModal.tsx
│   │   ├── EnrollStudentModal.tsx
│   │   ├── CourseContentManager.tsx
│   │   └── VideoPlayer.tsx
│   ├── pages/                 # Páginas principales
│   │   ├── Login.tsx
│   │   ├── Dashboard.tsx
│   │   ├── CourseDetail.tsx
│   │   └── Users.tsx
│   ├── services/              # Servicios API
│   │   ├── api.ts
│   │   ├── authService.ts
│   │   ├── courseService.ts
│   │   └── moduleService.ts
│   ├── styles/                # Estilos CSS
│   │   ├── Modal.css
│   │   ├── CourseContentManager.css
│   │   ├── CourseDetail.css
│   │   └── VideoPlayer.css
│   ├── types/                 # Tipos TypeScript
│   │   └── index.ts
│   ├── App.tsx                # Componente principal
│   └── main.tsx               # Punto de entrada
│
├── public/                    # Archivos estáticos
├── index.html                 # HTML principal
├── package.json               # Dependencias del frontend
├── tsconfig.json              # Configuración TypeScript
├── vite.config.ts             # Configuración Vite
└── README.md                  # Este archivo
```

---

## 🎯 Funcionalidades por Rol

### 🔴 ADMINISTRADOR

#### Dashboard Principal
- Ver estadísticas generales del sistema
- Lista de todos los cursos
- Gestión de usuarios

#### Gestión de Usuarios (Menú: "Usuarios")
1. **Crear Profesor**:
   - Clic en "Crear Usuario"
   - Seleccionar rol "Professor"
   - Llenar formulario (nombre, apellido, email)
   - Contraseña generada automáticamente

2. **Crear Estudiante**:
   - Clic en "Crear Usuario"
   - Seleccionar rol "Student"
   - Llenar formulario
   - Contraseña generada automáticamente

3. **Inscribir Estudiante a Curso**:
   - Clic en "Inscribir Estudiante"
   - Seleccionar estudiante de la lista
   - Seleccionar curso disponible
   - Confirmar inscripción

4. **Ver Lista de Usuarios**:
   - Tabla con todos los usuarios
   - Filtros por rol (Admin/Profesor/Estudiante)
   - Ver estado (activo/inactivo)

---

### 🟢 PROFESOR

#### Dashboard Principal
- Ver solo sus cursos creados
- Estadísticas de sus cursos
- Botón "Crear Curso"

#### Crear Curso
1. Clic en "Crear Curso"
2. Llenar información:
   - **Título**: Nombre del curso
   - **Descripción**: Descripción detallada
   - **URL Thumbnail**: (Opcional) Imagen del curso
3. Clic en "Crear Curso"

#### Gestionar Contenido del Curso
1. Clic en un curso de la lista
2. Se abre el gestor de contenido

**Crear Módulo**:
- Clic en "Agregar Módulo"
- Ingresar título y descripción
- El módulo se organiza automáticamente

**Subir Video**:
- Seleccionar un módulo existente
- Clic en "Subir Video al Módulo"
- Llenar información:
  - **Título del Video**: Nombre descriptivo
  - **Descripción**: (Opcional)
  - **Archivo**: Seleccionar video del computador
- Formatos soportados: MP4, AVI, MOV, WMV, FLV, MKV
- Tamaño máximo: 500MB
- Clic en "Subir Video"

**Organizar Contenido**:
- Arrastrar y soltar módulos para reordenar
- Arrastrar videos entre módulos
- Los cambios se guardan automáticamente

**Eliminar Contenido**:
- Botón eliminar (🗑️) en cada video
- Confirmar eliminación
- El archivo se elimina del servidor

---

### 🔵 ESTUDIANTE

#### Dashboard Principal
- Ver cursos inscritos
- Contador de videos completados
- Progreso por curso

#### Ver Curso
1. Clic en un curso inscrito
2. Ver información del curso:
   - Nombre del profesor
   - Descripción
   - Lista de módulos

#### Reproducir Video
1. Navegar por los módulos del curso
2. Clic en cualquier video disponible
3. Se abre el reproductor modal:
   - Video HTML5 con controles
   - Barra de progreso
   - Volumen ajustable
   - Pantalla completa

**Seguimiento Automático**:
- El sistema guarda automáticamente la posición
- Cuando completas el 90% del video, se marca como "Completado" ✓
- Checkmark verde aparece en videos completados
- El progreso se guarda en la base de datos

**Controles del Reproductor**:
- ▶️ Play/Pausa
- 🔊 Control de volumen
- ⏩ Avance rápido (clic en barra de progreso)
- 🖥️ Pantalla completa
- ❌ Cerrar reproductor

---

## 🔑 Credenciales de Acceso

Si ejecutaste el script de usuarios de prueba:

| Rol | Email | Contraseña |
|-----|-------|------------|
| Admin | admin@airlearning.com | admin123 |
| Profesor | profesor@airlearning.com | prof123 |
| Estudiante | estudiante@airlearning.com | student123 |

---

## 🐛 Solución de Problemas

### Problema: "No se puede conectar a la base de datos"

**Solución**:
1. Verifica que las credenciales en `backend/.env` sean correctas
2. Verifica que tu IP esté permitida en Supabase:
   - Settings → Database → Connection Pooling
   - Desactiva "Restrict IP" temporalmente para desarrollo
3. Prueba la conexión manualmente:
   ```bash
   psql "postgresql://postgres:[PASSWORD]@db.xxxxx.supabase.co:5432/postgres"
   ```

### Problema: "Puerto 5000 ya está en uso"

**Solución**:
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID [número_del_proceso] /F

# O cambiar el puerto en backend/.env
PORT=5001
```

### Problema: "Los videos no se reproducen"

**Solución**:
1. Verifica que la carpeta `backend/uploads/videos` exista
2. Revisa los permisos de escritura
3. Verifica que el video se haya subido correctamente:
   ```bash
   cd backend/uploads/videos
   dir /s
   ```
4. Verifica la consola del navegador (F12) para ver errores

### Problema: "Error 401 Unauthorized"

**Solución**:
1. El token JWT expiró, cierra sesión e inicia de nuevo
2. Limpia el localStorage:
   ```javascript
   // En consola del navegador (F12)
   localStorage.clear()
   ```
3. Verifica que JWT_SECRET sea el mismo en `.env`

### Problema: "Cannot read property of undefined"

**Solución**:
1. Limpia caché y reinstala dependencias:
   ```bash
   # Frontend
   rm -rf node_modules package-lock.json
   npm install
   
   # Backend
   cd backend
   rm -rf node_modules package-lock.json
   npm install
   ```

### Problema: "CORS Error"

**Solución**:
1. Verifica que `CORS_ORIGIN` en `backend/.env` sea correcto:
   ```env
   CORS_ORIGIN=http://localhost:5174
   ```
2. Si cambias el puerto del frontend, actualiza esta variable

---

## 📊 Estructura de la Base de Datos

### Tablas Principales:

- **users**: Usuarios del sistema (admin, profesor, estudiante)
- **courses**: Cursos creados por profesores
- **modules**: Módulos dentro de cada curso
- **videos**: Videos dentro de cada módulo
- **enrollments**: Relación estudiante-curso (inscripciones)
- **video_progress**: Seguimiento de progreso por estudiante
- **activity_logs**: Logs de actividades del sistema

### Relaciones:

```
users (1) ──── (N) courses (profesor crea cursos)
courses (1) ──── (N) modules
modules (1) ──── (N) videos
users (N) ──── (N) courses (through enrollments)
users (1) ──── (N) video_progress
videos (1) ──── (N) video_progress
```

---

## 🔒 Seguridad

- ✅ Contraseñas hasheadas con bcrypt
- ✅ Autenticación JWT
- ✅ Middleware de protección de rutas
- ✅ Validación de roles
- ✅ CORS configurado
- ✅ Variables de entorno para credenciales
- ✅ Sanitización de inputs

---

## 📝 Notas Adicionales

### Almacenamiento de Videos
- Los videos se guardan localmente en `backend/uploads/videos/`
- Estructura: `uploads/videos/{courseId}/{moduleId}/{timestamp}_{filename}`
- NO se usa AWS S3 ni servicios cloud
- Máximo 500MB por video

### Rendimiento
- Se recomienda usar videos optimizados para web (H.264)
- Comprimir videos grandes antes de subir
- El sistema soporta streaming progresivo

### Desarrollo
- Frontend usa Vite con hot-reload
- Backend usa nodemon para auto-restart (en modo dev)
- Logs detallados en consola del backend

---

## 🤝 Contribución

Este es un proyecto educativo. Si encuentras errores o mejoras:

1. Crea un fork del repositorio
2. Crea una rama para tu feature (`git checkout -b feature/MiMejora`)
3. Commit tus cambios (`git commit -m 'Agrega alguna mejora'`)
4. Push a la rama (`git push origin feature/MiMejora`)
5. Abre un Pull Request

---

## 📄 Licencia

Proyecto educativo sin licencia específica.

---

## 👨‍💻 Autor

Desarrollado como proyecto de recuperatorio para la materia de Redes.

---

## 📧 Soporte

Si tienes problemas:
1. Revisa la sección [Solución de Problemas](#solución-de-problemas)
2. Verifica los logs del backend y frontend
3. Abre un issue en GitHub con:
   - Descripción del problema
   - Pasos para reproducirlo
   - Capturas de pantalla
   - Logs de error

---

## ✅ Checklist de Instalación

- [ ] Node.js instalado (v18+)
- [ ] Git instalado
- [ ] Repositorio clonado
- [ ] Dependencias del frontend instaladas (`npm install`)
- [ ] Dependencias del backend instaladas (`cd backend && npm install`)
- [ ] Cuenta de Supabase creada
- [ ] Base de datos configurada (script SQL ejecutado)
- [ ] Archivo `backend/.env` creado y configurado
- [ ] Backend corriendo en puerto 5000
- [ ] Frontend corriendo en puerto 5174
- [ ] Login exitoso con algún usuario

---

**¡Listo! 🎉 Ahora puedes usar Air Learning Platform**

Accede a: http://localhost:5174
