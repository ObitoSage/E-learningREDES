import { query } from './db.js';

async function addS3UrlColumn() {
  try {
    console.log('🔧 Adding s3_url column to videos table...\n');

    await query(`
      ALTER TABLE videos 
      ADD COLUMN IF NOT EXISTS s3_url VARCHAR(500);
    `);

    console.log('✅ Column added successfully!\n');

    // Verify
    const structure = await query(`
      SELECT column_name, data_type
      FROM information_schema.columns
      WHERE table_name = 'videos'
      ORDER BY ordinal_position;
    `);
    
    console.log('📊 Updated videos table structure:');
    console.table(structure.rows);

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
  
  process.exit(0);
}

addS3UrlColumn();
