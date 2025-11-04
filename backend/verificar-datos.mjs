import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes('supabase') ? { rejectUnauthorized: false } : false
});

async function verificarDatos() {
  console.log('🔍 Verificando datos en Supabase...\n');

  try {
    // 1. Verificar usuarios
    console.log('👥 USUARIOS:');
    const usuarios = await pool.query(`
      SELECT id, email, first_name, last_name, role 
      FROM users 
      ORDER BY role, email
    `);
    console.table(usuarios.rows);

    // 2. Verificar cursos
    console.log('\n📚 CURSOS:');
    const cursos = await pool.query(`
      SELECT c.id, c.title, c.is_published,
             u.email as profesor_email,
             COUNT(DISTINCT e.student_id) as estudiantes_inscritos
      FROM courses c
      JOIN users u ON c.professor_id = u.id
      LEFT JOIN enrollments e ON c.id = e.course_id
      GROUP BY c.id, c.title, c.is_published, u.email
      ORDER BY c.created_at DESC
    `);
    console.table(cursos.rows);

    // 3. Verificar inscripciones
    console.log('\n📝 INSCRIPCIONES:');
    const inscripciones = await pool.query(`
      SELECT e.id, 
             u.email as estudiante,
             c.title as curso,
             e.enrolled_at
      FROM enrollments e
      JOIN users u ON e.student_id = u.id
      JOIN courses c ON e.course_id = c.id
      ORDER BY e.enrolled_at DESC
    `);
    
    if (inscripciones.rows.length === 0) {
      console.log('❌ No hay inscripciones en la base de datos');
    } else {
      console.table(inscripciones.rows);
    }

    // 4. Verificar módulos
    console.log('\n📦 MÓDULOS:');
    const modulos = await pool.query(`
      SELECT m.id, m.title, c.title as curso,
             COUNT(v.id) as videos
      FROM modules m
      JOIN courses c ON m.course_id = c.id
      LEFT JOIN videos v ON m.id = v.module_id
      GROUP BY m.id, m.title, c.title
      ORDER BY c.title, m.order_index
    `);
    
    if (modulos.rows.length === 0) {
      console.log('❌ No hay módulos en la base de datos');
    } else {
      console.table(modulos.rows);
    }

    console.log('\n✅ Verificación completada');

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
  } finally {
    await pool.end();
  }
}

verificarDatos();
