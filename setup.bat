@echo off
echo ========================================
echo  AIR LEARNING PLATFORM - Setup Helper
echo ========================================
echo.

:menu
echo.
echo 1. Crear Base de Datos
echo 2. Generar Hash de Password
echo 3. Instalar Dependencias Backend
echo 4. Instalar Dependencias Frontend
echo 5. Iniciar Backend
echo 6. Iniciar Frontend
echo 7. Verificar Puertos
echo 8. Salir
echo.
set /p choice="Selecciona una opcion (1-8): "

if "%choice%"=="1" goto createdb
if "%choice%"=="2" goto genhash
if "%choice%"=="3" goto installbackend
if "%choice%"=="4" goto installfrontend
if "%choice%"=="5" goto startbackend
if "%choice%"=="6" goto startfrontend
if "%choice%"=="7" goto checkports
if "%choice%"=="8" goto end

:createdb
echo.
echo Creando base de datos...
psql -U postgres -c "CREATE DATABASE air_learning;"
echo.
echo Ejecutando schema...
cd backend
psql -U postgres -d air_learning -f database.sql
cd ..
echo.
echo Base de datos creada!
pause
goto menu

:genhash
echo.
set /p password="Ingresa el password a hashear: "
cd backend
node -e "const bcrypt = require('bcryptjs'); console.log('Hash generado: ' + bcrypt.hashSync('%password%', 10));"
cd ..
echo.
echo Copia este hash y usalo en el INSERT de usuario
pause
goto menu

:installbackend
echo.
echo Instalando dependencias del backend...
cd backend
npm install
copy .env.example .env
echo.
echo IMPORTANTE: Edita backend\.env con tus credenciales
notepad .env
cd ..
pause
goto menu

:installfrontend
echo.
echo Instalando dependencias del frontend...
npm install
echo.
echo Dependencias instaladas!
pause
goto menu

:startbackend
echo.
echo Iniciando backend en http://localhost:5000
cd backend
npm run dev
goto menu

:startfrontend
echo.
echo Iniciando frontend en http://localhost:5173
npm run dev
goto menu

:checkports
echo.
echo Verificando puertos...
echo.
echo Puerto 5000 (Backend):
netstat -ano | findstr :5000
echo.
echo Puerto 5173 (Frontend):
netstat -ano | findstr :5173
echo.
pause
goto menu

:end
echo.
echo Gracias por usar Air Learning!
echo.
exit
