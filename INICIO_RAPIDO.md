# 🚀 INICIO RÁPIDO - Air Learning Platform

## ⚡ 5 Pasos para Ejecutar

### 1️⃣ Instalar PostgreSQL
```bash
# Descargar desde: https://www.postgresql.org/download/
# Durante instalación, recordar password de usuario 'postgres'
```

### 2️⃣ Crear Base de Datos
```bash
# Abrir PowerShell/CMD
psql -U postgres

# En psql:
CREATE DATABASE air_learning;
\q

# Ejecutar schema
cd backend
psql -U postgres -d air_learning -f database.sql
```

### 3️⃣ Crear Usuario Admin
```bash
# En PowerShell (dentro de carpeta backend):
cd backend
npm install bcryptjs

# Generar hash de password
node -e "const bcrypt = require('bcryptjs'); console.log(bcrypt.hashSync('admin123', 10));"

# Copiar el hash generado (ejemplo: $2a$10$ABC123...)

# Abrir psql nuevamente
psql -U postgres -d air_learning

# Ejecutar (reemplazar YOUR_HASH con el hash copiado):
INSERT INTO users (email, password_hash, first_name, last_name, role) 
VALUES (
  'admin@airlearning.com',
  'YOUR_HASH_AQUI',
  'Admin',
  'User',
  'admin'
);

\q
```

### 4️⃣ Configurar y Ejecutar Backend
```bash
cd backend

# Instalar dependencias
npm install

# Copiar configuración
copy .env.example .env

# Editar .env (abrir con notepad)
notepad .env

# IMPORTANTE: Cambiar estas líneas:
# DB_PASSWORD=TU_PASSWORD_DE_POSTGRES
# JWT_SECRET=cambiar_esto_por_algo_seguro_123

# Guardar y cerrar notepad

# Ejecutar backend
npm run dev

# Deberías ver: "Server running on: http://localhost:5000"
```

### 5️⃣ Ejecutar Frontend (Nueva Terminal)
```bash
# Abrir NUEVA terminal PowerShell
# NO cerrar la terminal del backend

cd recuperatorio

# Instalar dependencias (solo primera vez)
npm install

# Ejecutar frontend
npm run dev

# Deberías ver: "Local: http://localhost:5173"
```

## 🎉 ¡Listo!

Abre tu navegador en: **http://localhost:5173**

**Credenciales:**
- Email: `admin@airlearning.com`
- Password: `admin123`

---

## 🔧 Comandos Útiles

### Ver si PostgreSQL está corriendo:
```bash
pg_isready
```

### Reiniciar Backend:
```bash
# Ctrl+C para detener
npm run dev
```

### Reiniciar Frontend:
```bash
# Ctrl+C para detener
npm run dev
```

### Ver puertos en uso:
```bash
netstat -ano | findstr :5000
netstat -ano | findstr :5173
```

---

## ❌ Problemas Comunes

### "Cannot connect to database"
- Verificar que PostgreSQL esté corriendo
- Verificar password en `backend/.env`
- Ejecutar: `psql -U postgres` para probar conexión

### "Port 5000 already in use"
- Cerrar proceso anterior: `netstat -ano | findstr :5000`
- Anotar PID (número al final)
- Ejecutar: `taskkill /PID NUMERO /F`

### "Backend no responde"
- Verificar que `backend/.env` existe
- Verificar que DB_PASSWORD está correcto
- Ver logs en terminal del backend

### "Frontend no carga"
- Verificar que backend está corriendo
- Verificar archivo `.env` en raíz del proyecto
- Debe contener: `VITE_API_URL=http://localhost:5000/api`

---

## 📚 Siguiente Paso

Una vez dentro, puedes:
1. **Como Admin:** Crear usuarios (profesores y alumnos)
2. **Cambiar a Profesor:** Crear cursos y módulos
3. **Cambiar a Alumno:** Ver tus cursos inscritos

Ver `PROYECTO_COMPLETO.md` para documentación detallada.

---

✈️ **Air Learning Platform** - ¡Buena suerte!
