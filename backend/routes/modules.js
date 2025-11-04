import express from 'express';
import multer from 'multer';
import path from 'path';
import { query } from '../db.js';
import { authenticate, isProfessorOrAdmin, verifyCourseOwnership } from '../middleware.js';
import { uploadVideoToHybridStorage, getVideoStreamUrl, deleteVideoFromHybridStorage } from '../s3Config.js';

const router = express.Router();

// Configure multer for video uploads
const upload = multer({
  dest: 'uploads/temp/',
  limits: {
    fileSize: 500 * 1024 * 1024, // 500MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /mp4|avi|mov|wmv|flv|mkv/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error('Only video files are allowed'));
  },
});

/**
 * POST /api/courses/:courseId/modules
 * Create new module in course
 */
router.post('/:courseId/modules', authenticate, isProfessorOrAdmin, verifyCourseOwnership, async (req, res) => {
  try {
    const { courseId } = req.params;
    const { title, description, orderIndex } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    // Get next order index if not provided
    let finalOrderIndex = orderIndex;
    if (finalOrderIndex === undefined) {
      const maxOrder = await query(
        'SELECT COALESCE(MAX(order_index), -1) + 1 as next_index FROM modules WHERE course_id = $1',
        [courseId]
      );
      finalOrderIndex = maxOrder.rows[0].next_index;
    }

    const result = await query(
      'INSERT INTO modules (course_id, title, description, order_index) VALUES ($1, $2, $3, $4) RETURNING *',
      [courseId, title, description, finalOrderIndex]
    );

    const module = result.rows[0];

    // Log activity
    await query(
      'INSERT INTO activity_logs (user_id, action, entity_type, entity_id) VALUES ($1, $2, $3, $4)',
      [req.user.id, 'MODULE_CREATED', 'module', module.id]
    );

    res.status(201).json({
      message: 'Module created successfully',
      module: {
        id: module.id,
        courseId: module.course_id,
        title: module.title,
        description: module.description,
        orderIndex: module.order_index,
      },
    });
  } catch (error) {
    console.error('Create module error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * PUT /api/modules/:moduleId
 * Update module
 */
router.put('/:moduleId', authenticate, isProfessorOrAdmin, async (req, res) => {
  try {
    const { moduleId } = req.params;
    const { title, description, orderIndex } = req.body;

    // Verify ownership through course
    const moduleCheck = await query(
      'SELECT m.id, m.course_id, c.professor_id FROM modules m JOIN courses c ON m.course_id = c.id WHERE m.id = $1',
      [moduleId]
    );

    if (moduleCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Module not found' });
    }

    const module = moduleCheck.rows[0];
    if (req.user.role !== 'admin' && module.professor_id !== req.user.id) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    const updates = [];
    const params = [];
    let paramCount = 1;

    if (title !== undefined) {
      updates.push(`title = $${paramCount}`);
      params.push(title);
      paramCount++;
    }
    if (description !== undefined) {
      updates.push(`description = $${paramCount}`);
      params.push(description);
      paramCount++;
    }
    if (orderIndex !== undefined) {
      updates.push(`order_index = $${paramCount}`);
      params.push(orderIndex);
      paramCount++;
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    params.push(moduleId);
    const result = await query(
      `UPDATE modules SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`,
      params
    );

    const updatedModule = result.rows[0];

    // Log activity
    await query(
      'INSERT INTO activity_logs (user_id, action, entity_type, entity_id) VALUES ($1, $2, $3, $4)',
      [req.user.id, 'MODULE_UPDATED', 'module', moduleId]
    );

    res.json({
      message: 'Module updated successfully',
      module: {
        id: updatedModule.id,
        courseId: updatedModule.course_id,
        title: updatedModule.title,
        description: updatedModule.description,
        orderIndex: updatedModule.order_index,
      },
    });
  } catch (error) {
    console.error('Update module error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * DELETE /api/modules/:moduleId
 * Delete module
 */
router.delete('/:moduleId', authenticate, isProfessorOrAdmin, async (req, res) => {
  try {
    const { moduleId } = req.params;

    // Verify ownership
    const moduleCheck = await query(
      'SELECT m.id, c.professor_id FROM modules m JOIN courses c ON m.course_id = c.id WHERE m.id = $1',
      [moduleId]
    );

    if (moduleCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Module not found' });
    }

    if (req.user.role !== 'admin' && moduleCheck.rows[0].professor_id !== req.user.id) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    // Delete module (cascades to videos)
    await query('DELETE FROM modules WHERE id = $1', [moduleId]);

    // Log activity
    await query(
      'INSERT INTO activity_logs (user_id, action, entity_type, entity_id) VALUES ($1, $2, $3, $4)',
      [req.user.id, 'MODULE_DELETED', 'module', moduleId]
    );

    res.json({ message: 'Module deleted successfully' });
  } catch (error) {
    console.error('Delete module error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * POST /api/modules/:moduleId/videos
 * Upload video to module (Local Storage Only)
 */
router.post('/:moduleId/videos', authenticate, isProfessorOrAdmin, upload.single('video'), async (req, res) => {
  try {
    const { moduleId } = req.params;
    const { title, description, orderIndex } = req.body;
    const videoFile = req.file;

    if (!videoFile) {
      return res.status(400).json({ error: 'Video file is required' });
    }

    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    // Verify ownership
    const moduleCheck = await query(
      'SELECT m.id, m.course_id, c.professor_id FROM modules m JOIN courses c ON m.course_id = c.id WHERE m.id = $1',
      [moduleId]
    );

    if (moduleCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Module not found' });
    }

    if (req.user.role !== 'admin' && moduleCheck.rows[0].professor_id !== req.user.id) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    // Get next order index if not provided
    let finalOrderIndex = orderIndex;
    if (finalOrderIndex === undefined) {
      const maxOrder = await query(
        'SELECT COALESCE(MAX(order_index), -1) + 1 as next_index FROM videos WHERE module_id = $1',
        [moduleId]
      );
      finalOrderIndex = maxOrder.rows[0].next_index;
    }

    // Generate unique key for local storage
    const timestamp = Date.now();
    const s3Key = `videos/${moduleCheck.rows[0].course_id}/${moduleId}/${timestamp}_${videoFile.originalname}`;

    // Upload to local storage
    const { localPath, s3Key: finalS3Key, s3Url } = await uploadVideoToHybridStorage(videoFile, s3Key);

    // Save video metadata to database
    const result = await query(
      `INSERT INTO videos (module_id, title, description, file_path, s3_key, s3_url, file_size, order_index) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [moduleId, title, description, localPath, finalS3Key, s3Url, videoFile.size, finalOrderIndex]
    );

    const video = result.rows[0];

    // Log activity
    await query(
      'INSERT INTO activity_logs (user_id, action, entity_type, entity_id) VALUES ($1, $2, $3, $4)',
      [req.user.id, 'VIDEO_UPLOADED', 'video', video.id]
    );

    res.status(201).json({
      message: 'Video uploaded successfully to local storage',
      video: {
        id: video.id,
        moduleId: video.module_id,
        title: video.title,
        description: video.description,
        orderIndex: video.order_index,
        fileSize: video.file_size,
      },
    });
  } catch (error) {
    console.error('Upload video error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * GET /api/videos/:videoId/stream
 * Get streaming URL for video (Local Storage)
 */
router.get('/:videoId/stream', authenticate, async (req, res) => {
  try {
    const { videoId } = req.params;

    // Get video info
    const result = await query('SELECT * FROM videos WHERE id = $1', [videoId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Video not found' });
    }

    const video = result.rows[0];

    // Verify access permissions
    const accessCheck = await query(`
      SELECT e.student_id, c.professor_id
      FROM videos v
      JOIN modules m ON v.module_id = m.id
      JOIN courses c ON m.course_id = c.id
      LEFT JOIN enrollments e ON c.id = e.course_id AND e.student_id = $1
      WHERE v.id = $2
    `, [req.user.id, videoId]);

    if (accessCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Video not found' });
    }

    const access = accessCheck.rows[0];
    const isOwner = access.professor_id === req.user.id;
    const isEnrolled = access.student_id === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isEnrolled && !isAdmin) {
      return res.status(403).json({ error: 'You do not have access to this video' });
    }

    // Use the stored s3_url (which is actually the local URL when S3 is not available)
    // or construct the local URL from s3_key
    let streamUrl = video.s3_url;
    
    // If s3_url is not set or still points to S3, construct local URL
    if (!streamUrl || streamUrl.includes(':9000')) {
      streamUrl = `${process.env.LOCAL_SERVER_URL || 'http://localhost:5000'}/uploads/${video.s3_key}`;
    }

    res.json({
      videoId: video.id,
      title: video.title,
      streamUrl,
      duration: video.duration,
    });
  } catch (error) {
    console.error('Get video stream error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * DELETE /api/videos/:videoId
 * Delete video
 */
router.delete('/:videoId', authenticate, isProfessorOrAdmin, async (req, res) => {
  try {
    const { videoId } = req.params;

    // Get video info and verify ownership
    const result = await query(`
      SELECT v.*, c.professor_id
      FROM videos v
      JOIN modules m ON v.module_id = m.id
      JOIN courses c ON m.course_id = c.id
      WHERE v.id = $1
    `, [videoId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Video not found' });
    }

    const video = result.rows[0];

    if (req.user.role !== 'admin' && video.professor_id !== req.user.id) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    // Delete from local storage
    await deleteVideoFromHybridStorage(video.s3_key, video.file_path);

    // Delete from database
    await query('DELETE FROM videos WHERE id = $1', [videoId]);

    // Log activity
    await query(
      'INSERT INTO activity_logs (user_id, action, entity_type, entity_id) VALUES ($1, $2, $3, $4)',
      [req.user.id, 'VIDEO_DELETED', 'video', videoId]
    );

    res.json({ message: 'Video deleted successfully from local storage' });
  } catch (error) {
    console.error('Delete video error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * POST /api/videos/:videoId/progress
 * Update video progress for student
 */
router.post('/:videoId/progress', authenticate, async (req, res) => {
  try {
    const { videoId } = req.params;
    const { completed, lastPosition } = req.body;
    const studentId = req.user.id;

    // Verify enrollment
    const enrollmentCheck = await query(`
      SELECT e.id
      FROM enrollments e
      JOIN courses c ON e.course_id = c.id
      JOIN modules m ON c.id = m.course_id
      JOIN videos v ON m.id = v.module_id
      WHERE e.student_id = $1 AND v.id = $2
    `, [studentId, videoId]);

    if (enrollmentCheck.rows.length === 0) {
      return res.status(403).json({ error: 'You are not enrolled in this course' });
    }

    // Upsert progress
    await query(`
      INSERT INTO progress (student_id, video_id, completed, last_position)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (student_id, video_id)
      DO UPDATE SET completed = $3, last_position = $4, updated_at = CURRENT_TIMESTAMP
    `, [studentId, videoId, completed || false, lastPosition || 0]);

    res.json({ message: 'Progress updated successfully' });
  } catch (error) {
    console.error('Update progress error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
