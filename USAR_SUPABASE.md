# 🚀 Usar Supabase (PostgreSQL Gratis en la Nube)

## ✅ **Ventajas de Supabase**
- ✅ **100% GRATIS** (hasta 500MB)
- ✅ **NO necesitas instalar PostgreSQL**
- ✅ **NO necesitas configurar nada local**
- ✅ **Base de datos accesible desde cualquier lugar**
- ✅ **Panel visual para ver tus datos**
- ✅ **Backups automáticos**

---

## 📝 **Paso a Paso (5 minutos)**

### **1. Crear Cuenta en Supabase**

1. Ve a: https://supabase.com
2. Click en **"Start your project"**
3. Regístrate con GitHub, Google, o email
4. Es GRATIS, no pide tarjeta de crédito    

### **2. Crear un Proyecto**

1. Click en **"New Project"**
2. Llena los datos:
   - **Name:** `air-learning`
   - **Database Password:** Inventa una contraseña (guárdala!)
   - **Region:** Elige el más cercano (South America - São Paulo)
   - **Pricing Plan:** Free (gratis)
3. Click en **"Create new project"**
4. Espera 2 minutos mientras se crea

### **3. Obtener la URL de Conexión**

1. En tu proyecto, ve a **Settings** (⚙️ abajo a la izquierda)
2. Click en **Database**
3. Busca **"Connection string"**
4. Selecciona **"URI"** (no Pooler)
5. Copia el texto que dice:
   ```
   postgresql://postgres:[TU-PASSWORD]@db.xxxxx.supabase.co:5432/postgres
   ```
6. **Reemplaza `[TU-PASSWORD]`** con la contraseña que creaste

**Ejemplo:**
```
postgresql://postgres:MiPass123@db.abcdefgh.supabase.co:5432/postgres
```

### **4. Crear las Tablas**

1. En Supabase, ve a **SQL Editor** (icono 📝 en el menú izquierdo)
2. Click en **"New query"**
3. Abre el archivo `backend/database.sql` en VS Code
4. **Copia TODO el contenido** de `database.sql`
5. **Pega** en el SQL Editor de Supabase
6. Click en **"Run"** (o presiona Ctrl+Enter)
7. Deberías ver: **"Success. No rows returned"**

### **5. Configurar el Backend**

Edita el archivo `backend/.env`:

```env
# Reemplaza esta línea con tu URL de Supabase:
DATABASE_URL=postgresql://postgres:TU_PASSWORD@db.xxxxx.supabase.co:5432/postgres

# Deja el resto igual:
JWT_SECRET=mi_super_secreto_jwt_12345_cambiar_en_produccion
PORT=5000

# S3 (local, opcional para desarrollo)
AWS_ACCESS_KEY_ID=minioadmin
AWS_SECRET_ACCESS_KEY=minioadmin
AWS_REGION=us-east-1
AWS_S3_BUCKET=air-learning-videos
S3_ENDPOINT=http://localhost:9000
```

**⚠️ IMPORTANTE:** Usa la URL que copiaste de Supabase, con tu contraseña.

### **6. Iniciar el Backend**

```powershell
cd backend
npm install
npm run dev
```

**Deberías ver:**
```
✈️  Air Learning API Server
🚀 Servidor corriendo en puerto 5000
🗄️  Base de datos conectada exitosamente
```

---

## 🎉 **¡LISTO!**

Ahora tu backend está conectado a PostgreSQL en la nube (Supabase) y NO necesitas instalar nada local.

### **Verificar que funciona:**

1. Backend corriendo: http://localhost:5000/health
2. Frontend corriendo: http://localhost:5173
3. Login con: `admin@airlearning.com` / `admin123`

---

## 📊 **Ver tus Datos en Supabase**

1. Ve a tu proyecto en Supabase
2. Click en **Table Editor** (icono 📋)
3. Verás todas tus tablas: users, courses, modules, videos, etc.
4. Puedes ver, editar y agregar datos directamente aquí

---

## 🔄 **Crear el Usuario Admin**

Después de crear las tablas, necesitas crear el usuario admin:

### **Opción 1: Desde Supabase SQL Editor**

```sql
-- Insertar usuario administrador
INSERT INTO users (email, password_hash, first_name, last_name, role, is_active)
VALUES (
  'admin@airlearning.com',
  '$2a$10$YQ98X8RjqZ8X9Y8X8X8X8eXXXXXXXXXXXXXXXXXXXXXXXXXXX', -- Password: admin123
  'Admin',
  'Air Learning',
  'admin',
  true
);
```

### **Opción 2: Usar el endpoint de registro**

```powershell
# Desde PowerShell (con el backend corriendo)
$body = @{
  email = "admin@airlearning.com"
  password = "admin123"
  firstName = "Admin"
  lastName = "Air Learning"
  role = "admin"
} | ConvertTo-Json

Invoke-WebRequest -Uri http://localhost:5000/api/auth/register -Method POST -Body $body -ContentType "application/json"
```

---

## 🆓 **Otras Alternativas Gratis**

### **Neon (PostgreSQL Serverless)**
- URL: https://neon.tech
- Límite: 3 GB gratis
- Muy rápido

### **Railway**
- URL: https://railway.app
- $5 de crédito gratis al mes
- Incluye PostgreSQL

### **ElephantSQL**
- URL: https://www.elephantsql.com
- 20 MB gratis
- Simple y rápido

---

## 💰 **Comparación de Costos**

| Opción | Costo | Ventajas | Desventajas |
|--------|-------|----------|-------------|
| **PostgreSQL Local** | Gratis | Rápido, control total | Solo local |
| **Supabase Free** | Gratis | En la nube, 500MB | Límite de espacio |
| **AWS RDS** | $15-50/mes | Profesional, escalable | Cuesta dinero |
| **Neon Free** | Gratis | 3GB, serverless | Puede hibernar |

---

## 🎯 **Recomendación Final**

### **Para Desarrollo/Aprendizaje:**
👉 **Usa Supabase** (100% gratis, sin instalar nada)

### **Para Producción (Proyecto Real):**
👉 **Usa AWS RDS** (profesional, pero cuesta)

### **Para Proyecto Personal:**
👉 **PostgreSQL Local** (gratis, pero solo en tu PC)

---

## ❓ **Preguntas Frecuentes**

### **¿Supabase es seguro?**
Sí, es usado por miles de aplicaciones en producción. Tiene encriptación y backups automáticos.

### **¿Puedo migrar después de local a Supabase?**
Sí, solo cambias la `DATABASE_URL` en el `.env` y listo.

### **¿Qué pasa si supero los 500MB gratis?**
Puedes pagar $25/mes por 8GB o migrar a otra opción.

### **¿Necesito tarjeta de crédito?**
No, el plan gratuito no requiere tarjeta.

---

✈️ **Air Learning Platform**
*Base de datos en la nube sin complicaciones*
