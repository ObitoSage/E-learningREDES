# 🚀 Guía de Despliegue en Producción

## ⚠️ ANTES DE DESPLEGAR

### Seguridad Crítica
1. ✅ Cambiar `JWT_SECRET` en `.env` por uno aleatorio y seguro
2. ✅ Cambiar password del usuario admin
3. ✅ Configurar CORS solo para dominio de producción
4. ✅ Habilitar HTTPS/SSL
5. ✅ Configurar firewall para PostgreSQL

### Variables de Entorno
```env
NODE_ENV=production
JWT_SECRET=generate_random_string_here_very_long_and_secure
CORS_ORIGIN=https://tu-dominio.com
DB_PASSWORD=password_super_seguro_aqui
AWS_ACCESS_KEY_ID=tu_key_real
AWS_SECRET_ACCESS_KEY=tu_secret_real
```

---

## 📦 Opción 1: Despliegue Tradicional (VPS)

### Backend

#### 1. Preparar Servidor
```bash
# Instalar Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Instalar PostgreSQL
sudo apt install postgresql postgresql-contrib

# Instalar PM2
sudo npm install -g pm2
```

#### 2. Configurar PostgreSQL
```bash
sudo -u postgres psql
CREATE USER airlearning WITH PASSWORD 'password_seguro';
CREATE DATABASE air_learning OWNER airlearning;
GRANT ALL PRIVILEGES ON DATABASE air_learning TO airlearning;
\q

# Ejecutar schema
psql -U airlearning -d air_learning -f database.sql
```

#### 3. Desplegar Backend
```bash
cd backend

# Instalar dependencias
npm install --production

# Configurar .env
nano .env
# Editar con valores de producción

# Iniciar con PM2
pm2 start server.js --name air-learning-api
pm2 save
pm2 startup
```

#### 4. Configurar NGINX
```nginx
server {
    listen 80;
    server_name api.tu-dominio.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

#### 5. SSL con Let's Encrypt
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d api.tu-dominio.com
```

### Frontend

#### 1. Build de Producción
```bash
npm run build
# Genera carpeta dist/
```

#### 2. Configurar NGINX para Frontend
```nginx
server {
    listen 80;
    server_name tu-dominio.com;
    root /var/www/air-learning/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # SSL configuration
    listen 443 ssl;
    ssl_certificate /etc/letsencrypt/live/tu-dominio.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/tu-dominio.com/privkey.pem;
}
```

---

## ☁️ Opción 2: Despliegue en AWS

### Backend en EC2 + RDS

#### 1. RDS PostgreSQL
```
- Crear instancia RDS PostgreSQL
- Configurar Security Group (puerto 5432)
- Anotar endpoint de conexión
- Actualizar DB_HOST en .env
```

#### 2. EC2 para Backend
```bash
# SSH a EC2
ssh -i key.pem ubuntu@ec2-ip

# Instalar Node.js y PM2
# Seguir pasos de "Despliegue Tradicional"
```

#### 3. S3 Real
```bash
# Crear bucket S3
aws s3 mb s3://air-learning-videos

# Configurar .env
AWS_BUCKET_NAME=air-learning-videos
AWS_ENDPOINT=https://s3.amazonaws.com
AWS_REGION=us-east-1
```

### Frontend en S3 + CloudFront

#### 1. Build y Subir
```bash
npm run build
aws s3 sync dist/ s3://air-learning-frontend
```

#### 2. Configurar CloudFront
```
- Crear distribución CloudFront
- Origin: Bucket S3
- Comportamiento: Redirect HTTP a HTTPS
- Error Pages: 404 → /index.html (200)
```

---

## 🐳 Opción 3: Docker

### Backend Dockerfile
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 5000
CMD ["node", "server.js"]
```

### Frontend Dockerfile
```dockerfile
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Docker Compose
```yaml
version: '3.8'

services:
  postgres:
    image: postgres:14
    environment:
      POSTGRES_DB: air_learning
      POSTGRES_PASSWORD: password
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./backend/database.sql:/docker-entrypoint-initdb.d/init.sql

  backend:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      DB_HOST: postgres
      DB_PASSWORD: password
    depends_on:
      - postgres

  frontend:
    build: .
    ports:
      - "80:80"
    depends_on:
      - backend

volumes:
  postgres_data:
```

---

## 🔐 Seguridad Post-Despliegue

### 1. Firewall
```bash
# UFW en Ubuntu
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

### 2. Limitar Acceso PostgreSQL
```bash
# Editar postgresql.conf
listen_addresses = 'localhost'

# Editar pg_hba.conf
local   all   all   md5
host    air_learning   airlearning   127.0.0.1/32   md5
```

### 3. Rate Limiting NGINX
```nginx
limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;

server {
    location /api/ {
        limit_req zone=api burst=20 nodelay;
        # ... resto de configuración
    }
}
```

### 4. Monitoreo
```bash
# PM2 Monitoring
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M

# Configurar alertas
pm2 install pm2-slack
```

---

## 📊 Monitoreo y Logs

### Backend Logs
```bash
# Ver logs con PM2
pm2 logs air-learning-api

# Logs persistentes
pm2 install pm2-logrotate
```

### Base de Datos
```bash
# Habilitar logging en PostgreSQL
# postgresql.conf:
logging_collector = on
log_directory = 'pg_log'
log_filename = 'postgresql-%Y-%m-%d.log'
```

### Métricas
```bash
# Instalar Prometheus + Grafana
# O usar servicios cloud:
# - AWS CloudWatch
# - Datadog
# - New Relic
```

---

## 🔄 Backups

### PostgreSQL
```bash
# Backup diario
0 2 * * * pg_dump -U airlearning air_learning > /backups/air_learning_$(date +\%Y\%m\%d).sql

# Restaurar
psql -U airlearning air_learning < backup.sql
```

### Videos (S3)
```bash
# Configurar S3 Versioning
aws s3api put-bucket-versioning \
  --bucket air-learning-videos \
  --versioning-configuration Status=Enabled

# Lifecycle policy para backups
```

---

## 🚀 CI/CD con GitHub Actions

```yaml
name: Deploy

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Deploy Backend
        run: |
          ssh user@server "cd /app && git pull && pm2 restart all"
      
      - name: Deploy Frontend
        run: |
          npm run build
          aws s3 sync dist/ s3://bucket --delete
```

---

## ✅ Checklist Pre-Producción

- [ ] JWT_SECRET cambiado y seguro
- [ ] Passwords fuertes en todos los usuarios
- [ ] CORS configurado solo para dominio de producción
- [ ] HTTPS/SSL habilitado
- [ ] Firewall configurado
- [ ] PostgreSQL con acceso limitado
- [ ] Rate limiting activo
- [ ] Backups automáticos configurados
- [ ] Monitoreo activo
- [ ] Logs configurados y rotando
- [ ] Variables de entorno en producción
- [ ] S3 con permisos correctos
- [ ] Pruebas de carga realizadas

---

## 📞 Soporte Post-Despliegue

### Problemas Comunes

**"502 Bad Gateway"**
```bash
# Verificar backend corriendo
pm2 status

# Verificar logs
pm2 logs
```

**"Database connection failed"**
```bash
# Verificar PostgreSQL
systemctl status postgresql

# Verificar conexión
psql -U airlearning -d air_learning
```

**"CORS Error"**
```bash
# Verificar CORS_ORIGIN en .env
# Debe coincidir con dominio del frontend
```

---

✈️ **Air Learning Platform** - ¡Listo para producción!
