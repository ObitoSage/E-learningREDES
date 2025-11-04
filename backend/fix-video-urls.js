import { query } from './db.js';

async function fixVideoUrls() {
  try {
    console.log('🔧 Fixing video URLs...\n');

    // Get all videos with incorrect URLs
    const videos = await query(`
      SELECT id, s3_url, s3_key
      FROM videos
      WHERE s3_url LIKE '%/uploads/videos/videos/%';
    `);

    console.log(`Found ${videos.rows.length} videos with incorrect URLs\n`);

    for (const video of videos.rows) {
      // Fix the URL by removing the duplicate /videos/
      const correctUrl = video.s3_url.replace('/uploads/videos/videos/', '/uploads/videos/');
      
      await query(
        'UPDATE videos SET s3_url = $1 WHERE id = $2',
        [correctUrl, video.id]
      );

      console.log(`✅ Fixed: ${video.s3_key}`);
      console.log(`   Old: ${video.s3_url}`);
      console.log(`   New: ${correctUrl}\n`);
    }

    console.log('✅ All video URLs fixed!');

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
  
  process.exit(0);
}

fixVideoUrls();
