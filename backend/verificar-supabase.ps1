# Script para verificar tablas en Supabase
# Ejecutar desde el directorio backend

Write-Host "🔍 Verificando conexión a Supabase..." -ForegroundColor Cyan

# Cargar variables de entorno
Get-Content .env | ForEach-Object {
    if ($_ -match '^([^=]+)=(.*)$') {
        $key = $matches[1]
        $value = $matches[2]
        [Environment]::SetEnvironmentVariable($key, $value, "Process")
    }
}

$DATABASE_URL = $env:DATABASE_URL

if (-not $DATABASE_URL) {
    Write-Host "❌ DATABASE_URL no encontrado en .env" -ForegroundColor Red
    exit 1
}

Write-Host "✅ DATABASE_URL configurado" -ForegroundColor Green
Write-Host ""

# Verificar que las tablas existen
Write-Host "📊 Verificando tablas necesarias..." -ForegroundColor Cyan
Write-Host ""

$queries = @(
    @{
        name = "users"
        query = "SELECT COUNT(*) as count FROM users;"
    },
    @{
        name = "courses"
        query = "SELECT COUNT(*) as count FROM courses;"
    },
    @{
        name = "enrollments"
        query = "SELECT COUNT(*) as count FROM enrollments;"
    },
    @{
        name = "modules"
        query = "SELECT COUNT(*) as count FROM modules;"
    },
    @{
        name = "videos"
        query = "SELECT COUNT(*) as count FROM videos;"
    }
)

Write-Host "Para verificar manualmente, ejecuta estas consultas en Supabase SQL Editor:" -ForegroundColor Yellow
Write-Host ""

foreach ($q in $queries) {
    Write-Host "-- Tabla: $($q.name)" -ForegroundColor Magenta
    Write-Host $q.query
    Write-Host ""
}

Write-Host "🔗 URL de Supabase Dashboard:" -ForegroundColor Cyan
Write-Host "https://supabase.com/dashboard/project/gdbzxndbfxsaaauxtrah/editor" -ForegroundColor Blue
Write-Host ""

Write-Host "✨ Tablas necesarias para las nuevas funcionalidades:" -ForegroundColor Cyan
Write-Host "  ✓ users (para profesores y estudiantes)" -ForegroundColor Green
Write-Host "  ✓ courses (para crear cursos)" -ForegroundColor Green
Write-Host "  ✓ enrollments (para inscribir estudiantes)" -ForegroundColor Green
Write-Host ""

Write-Host "🎯 Funcionalidades implementadas:" -ForegroundColor Cyan
Write-Host "  1. Profesores pueden crear cursos" -ForegroundColor White
Write-Host "  2. Administradores pueden inscribir estudiantes" -ForegroundColor White
Write-Host "  3. Todo se guarda automáticamente en Supabase" -ForegroundColor White
Write-Host ""

Write-Host "🚀 Para probar:" -ForegroundColor Yellow
Write-Host "  1. Inicia el backend: npm start" -ForegroundColor White
Write-Host "  2. Inicia el frontend: npm run dev" -ForegroundColor White
Write-Host "  3. Login como profesor: profesor@airlearning.com / profesor123" -ForegroundColor White
Write-Host "  4. Click en '+ Crear Nuevo Curso'" -ForegroundColor White
Write-Host ""
