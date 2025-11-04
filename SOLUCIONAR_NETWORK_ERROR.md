# 🔧 Solución al Error "Network Error"

## ❌ Problema
La página muestra **"Network Error"** porque el **backend NO está corriendo**.

---

## ✅ Solución Rápida (5 minutos)

### **Paso 1: Instalar PostgreSQL** (si no lo tienes)
```powershell
# Descarga PostgreSQL desde:
# https://www.postgresql.org/download/windows/

# O usa Chocolatey:
choco install postgresql
```

### **Paso 2: Crear la Base de Datos**
```powershell
# Abrir PowerShell COMO ADMINISTRADOR y ejecutar:
cd backend

# Crear la base de datos
psql -U postgres -c "CREATE DATABASE air_learning"

# Importar el schema
psql -U postgres -d air_learning -f database.sql
```

Si `psql` no está en el PATH, usa la ruta completa:
```powershell
"C:\Program Files\PostgreSQL\16\bin\psql.exe" -U postgres -c "CREATE DATABASE air_learning"
"C:\Program Files\PostgreSQL\16\bin\psql.exe" -U postgres -d air_learning -f database.sql
```

### **Paso 3: Configurar el Backend**
```powershell
# Entrar a la carpeta backend
cd backend

# Copiar el archivo de configuración
copy .env.example .env

# Abrir .env y configurar:
notepad .env
```

**Editar el archivo `.env` con estos valores:**
```env
# Base de datos PostgreSQL
DATABASE_URL=postgresql://postgres:tu_password@localhost:5432/air_learning

# JWT Secret (puedes usar cualquier texto largo)
JWT_SECRET=mi_super_secreto_jwt_12345_cambiar_en_produccion

# Puerto del servidor
PORT=5000

# AWS S3 (para desarrollo local usa estos valores)
AWS_ACCESS_KEY_ID=minioadmin
AWS_SECRET_ACCESS_KEY=minioadmin
AWS_REGION=us-east-1
AWS_S3_BUCKET=air-learning-videos
S3_ENDPOINT=http://localhost:9000
```

**⚠️ IMPORTANTE:** Cambia `tu_password` por la contraseña que configuraste en PostgreSQL.

### **Paso 4: Instalar Dependencias del Backend**
```powershell
# Asegúrate de estar en la carpeta backend
cd backend

# Instalar dependencias
npm install
```

### **Paso 5: Iniciar el Backend**
```powershell
# Desde la carpeta backend
npm run dev
```

**Deberías ver:**
```
✈️  Air Learning API Server
🚀 Servidor corriendo en puerto 5000
🗄️  Base de datos conectada exitosamente
```

---

## 🎯 Verificar que Funciona

### **Método 1: Desde el navegador**
Abre otra pestaña y ve a: http://localhost:5000/health

Deberías ver:
```json
{
  "status": "ok",
  "timestamp": "2024-11-03T..."
}
```

### **Método 2: Desde PowerShell**
```powershell
curl http://localhost:5000/health
```

---

## 🚀 Iniciar Todo el Sistema

Necesitas **2 terminales PowerShell**:

### **Terminal 1 - Backend:**
```powershell
cd backend
npm run dev
```

### **Terminal 2 - Frontend:**
```powershell
npm run dev
```

---

## 🔑 Login de Prueba

Una vez que ambos estén corriendo:

1. Ve a: http://localhost:5173
2. Usa estas credenciales:
   - **Email:** `admin@airlearning.com`
   - **Password:** `admin123`

---

## ❌ Errores Comunes

### Error: "psql no se reconoce como comando"
**Solución:** Agrega PostgreSQL al PATH o usa la ruta completa:
```powershell
"C:\Program Files\PostgreSQL\16\bin\psql.exe" -U postgres
```

### Error: "ECONNREFUSED localhost:5432"
**Solución:** PostgreSQL no está corriendo. Inicia el servicio:
```powershell
# Como administrador
net start postgresql-x64-16
```

O desde "Servicios" de Windows (services.msc), busca "postgresql" e inícialo.

### Error: "password authentication failed"
**Solución:** La contraseña en `.env` no coincide con PostgreSQL. Verifica:
```powershell
# Edita el archivo .env
notepad backend\.env

# Cambia esta línea con tu contraseña correcta:
# DATABASE_URL=postgresql://postgres:TU_PASSWORD_AQUI@localhost:5432/air_learning
```

### Error: "Port 5000 is already in use"
**Solución:** Mata el proceso que usa el puerto 5000:
```powershell
# Ver qué proceso usa el puerto 5000
Get-NetTCPConnection -LocalPort 5000 | Select-Object -Property OwningProcess
# Matar el proceso (reemplaza PID con el número que salió arriba)
Stop-Process -Id PID -Force
```

---

## 📋 Checklist Final

- [ ] PostgreSQL instalado y corriendo
- [ ] Base de datos `air_learning` creada
- [ ] Schema importado desde `database.sql`
- [ ] Archivo `backend/.env` configurado
- [ ] Dependencias instaladas (`npm install` en backend)
- [ ] Backend corriendo en puerto 5000
- [ ] Frontend corriendo en puerto 5173
- [ ] Login funciona con admin@airlearning.com / admin123

---

## 🆘 Si Aún No Funciona

### Opción 1: Usar el Script Automático
```powershell
# Ejecuta el script de ayuda
.\setup.bat

# Selecciona la opción 1 para crear la base de datos
```

### Opción 2: Verificar Logs
```powershell
# En la terminal del backend, busca mensajes de error
# Los errores más comunes son:
# - Conexión a PostgreSQL
# - Puerto ocupado
# - Variables de entorno mal configuradas
```

### Opción 3: Reiniciar desde Cero
```powershell
# 1. Eliminar la base de datos
psql -U postgres -c "DROP DATABASE IF EXISTS air_learning"

# 2. Volver a crearla
psql -U postgres -c "CREATE DATABASE air_learning"

# 3. Importar schema
cd backend
psql -U postgres -d air_learning -f database.sql

# 4. Reiniciar backend
npm run dev
```

---

✈️ **Air Learning Platform**
*Cualquier duda, revisa: INICIO_RAPIDO.md*
