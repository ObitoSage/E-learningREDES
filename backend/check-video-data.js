import { query } from './db.js';

async function checkVideoData() {
  try {
    console.log('🔍 Checking video data...\n');

    const videos = await query(`
      SELECT id, title, file_path, s3_key, s3_url, file_size
      FROM videos
      ORDER BY created_at DESC
      LIMIT 5;
    `);
    
    console.log('📹 Recent videos:');
    console.table(videos.rows);

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
  
  process.exit(0);
}

checkVideoData();
