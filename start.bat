@echo off
echo ═══════════════════════════════════════════════════════
echo      AIR LEARNING PLATFORM - Iniciador Automatico
echo ═══════════════════════════════════════════════════════
echo.
echo 🚀 Iniciando servidores...
echo.

REM Iniciar Backend en una nueva ventana
echo [1/2] Iniciando Backend (Puerto 5000)...
start "Air Learning - Backend" cmd /k "cd backend && npm start"

REM Esperar 3 segundos para que el backend inicie primero
timeout /t 3 /nobreak > nul

REM Iniciar Frontend en una nueva ventana
echo [2/2] Iniciando Frontend (Puerto 5174)...
start "Air Learning - Frontend" cmd /k "npm run dev"

echo.
echo ═══════════════════════════════════════════════════════
echo ✅ Servidores iniciados correctamente
echo ═══════════════════════════════════════════════════════
echo.
echo 🌐 Frontend: http://localhost:5174
echo 🔧 Backend:  http://localhost:5000
echo.
echo Presiona cualquier tecla para cerrar esta ventana...
echo (Los servidores seguirán corriendo en sus ventanas)
echo ═══════════════════════════════════════════════════════
pause > nul
