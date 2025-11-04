// Local storage configuration only - NO S3/Cloud storage
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const LOCAL_STORAGE_PATH = process.env.LOCAL_STORAGE_PATH || './uploads';

// Ensure local storage directory exists
if (!fs.existsSync(LOCAL_STORAGE_PATH)) {
  fs.mkdirSync(LOCAL_STORAGE_PATH, { recursive: true });
}

/**
 * Upload file to local storage ONLY
 * No S3/cloud storage - 100% local
 */
export const uploadVideoToHybridStorage = async (file, key) => {
  try {
    // Save to local file system
    const localPath = path.join(LOCAL_STORAGE_PATH, key);
    const localDir = path.dirname(localPath);
    
    if (!fs.existsSync(localDir)) {
      fs.mkdirSync(localDir, { recursive: true });
    }

    // Copy file to local storage
    fs.copyFileSync(file.path, localPath);
    console.log(`✅ File saved locally: ${localPath}`);

    // Generate local URL
    const localUrl = `${process.env.LOCAL_SERVER_URL || 'http://localhost:5000'}/uploads/${key}`;
    console.log(`✅ Local URL: ${localUrl}`);

    // Clean up temp file
    if (file.path !== localPath && fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
    }

    return {
      localPath,
      s3Key: key,
      s3Url: localUrl,
    };
  } catch (error) {
    console.error('Error uploading to local storage:', error);
    throw error;
  }
};

/**
 * Get local URL for video streaming
 * No S3 - returns local URL only
 */
export const getVideoStreamUrl = async (s3Key) => {
  const localUrl = `${process.env.LOCAL_SERVER_URL || 'http://localhost:5000'}/uploads/${s3Key}`;
  console.log(`✅ Local stream URL: ${localUrl}`);
  return localUrl;
};

/**
 * Delete video from local storage only
 */
export const deleteVideoFromHybridStorage = async (s3Key, localPath) => {
  try {
    // Delete from local storage
    if (localPath && fs.existsSync(localPath)) {
      fs.unlinkSync(localPath);
      console.log(`✅ Deleted from local storage: ${localPath}`);
    }

    return true;
  } catch (error) {
    console.error('Error deleting from local storage:', error);
    throw error;
  }
};

/**
 * Check if video exists in local storage
 */
export const videoExistsInStorage = (localPath) => {
  return fs.existsSync(localPath);
};
