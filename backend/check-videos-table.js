import pkg from 'pg';
const { Client } = pkg;
import dotenv from 'dotenv';

dotenv.config();

async function checkVideosTable() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: {
      rejectUnauthorized: false
    }
  });

  try {
    await client.connect();
    console.log('✅ Connected\n');

    // Check videos table structure
    const structure = await client.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'videos'
      ORDER BY ordinal_position;
    `);
    
    console.log('📊 Videos table structure:');
    console.table(structure.rows);

    // Check if table has any records
    const count = await client.query('SELECT COUNT(*) FROM videos');
    console.log(`\n📈 Records in videos table: ${count.rows[0].count}`);

    await client.end();
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

checkVideosTable();
