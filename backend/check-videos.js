import { query } from './db.js';

async function checkVideosTable() {
  try {
    console.log('🔍 Checking videos table...\n');

    // Check videos table structure
    const structure = await query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_name = 'videos'
      ORDER BY ordinal_position;
    `);
    
    console.log('📊 Videos table structure:');
    console.table(structure.rows);

    // Check if table has any records
    const count = await query('SELECT COUNT(*) FROM videos');
    console.log(`\n📈 Records in videos table: ${count.rows[0].count}`);

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
  }
  
  process.exit(0);
}

checkVideosTable();
