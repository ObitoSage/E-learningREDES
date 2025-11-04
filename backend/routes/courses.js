import express from 'express';
import { query } from '../db.js';
import { authenticate, isAdmin, isProfessor, isProfessorOrAdmin, verifyCourseOwnership, verifyEnrollment } from '../middleware.js';

const router = express.Router();

/**
 * GET /api/courses
 * Get all courses (filtered by role)
 */
router.get('/', authenticate, async (req, res) => {
  try {
    const { role, id: userId } = req.user;
    const { search } = req.query;

    console.log('📋 GET /api/courses - Usuario:', { role, userId, search });

    let queryText = '';
    let params = [];

    if (role === 'admin') {
      // Admin sees all courses
      queryText = `
        SELECT c.*, u.first_name as professor_first_name, u.last_name as professor_last_name,
               COUNT(DISTINCT e.student_id) as student_count,
               COUNT(DISTINCT m.id) as module_count
        FROM courses c
        JOIN users u ON c.professor_id = u.id
        LEFT JOIN enrollments e ON c.id = e.course_id
        LEFT JOIN modules m ON c.id = m.course_id
        WHERE 1=1
      `;
      
      if (search) {
        queryText += ' AND (c.title ILIKE $1 OR c.description ILIKE $1)';
        params.push(`%${search}%`);
      }
      
      queryText += ' GROUP BY c.id, u.first_name, u.last_name ORDER BY c.created_at DESC';
    } else if (role === 'professor') {
      // Professor sees only their courses
      queryText = `
        SELECT c.*,
               COUNT(DISTINCT e.student_id) as student_count,
               COUNT(DISTINCT m.id) as module_count
        FROM courses c
        LEFT JOIN enrollments e ON c.id = e.course_id
        LEFT JOIN modules m ON c.id = m.course_id
        WHERE c.professor_id = $1
      `;
      params.push(userId);
      
      if (search) {
        queryText += ' AND (c.title ILIKE $2 OR c.description ILIKE $2)';
        params.push(`%${search}%`);
      }
      
      queryText += ' GROUP BY c.id ORDER BY c.created_at DESC';
    } else {
      // Student sees only enrolled courses
      queryText = `
        SELECT c.*, u.first_name as professor_first_name, u.last_name as professor_last_name,
               COUNT(DISTINCT m.id) as module_count,
               COUNT(DISTINCT v.id) as video_count,
               COUNT(DISTINCT p.id) FILTER (WHERE p.completed = true) as completed_videos
        FROM courses c
        JOIN enrollments e ON c.id = e.course_id
        JOIN users u ON c.professor_id = u.id
        LEFT JOIN modules m ON c.id = m.course_id
        LEFT JOIN videos v ON m.id = v.module_id
        LEFT JOIN progress p ON v.id = p.video_id AND p.student_id = $1
        WHERE e.student_id = $1
      `;
      params.push(userId);
      
      if (search) {
        queryText += ' AND (c.title ILIKE $2 OR c.description ILIKE $2)';
        params.push(`%${search}%`);
      }
      
      queryText += ' GROUP BY c.id, u.first_name, u.last_name, e.enrolled_at ORDER BY e.enrolled_at DESC';
    }

    const result = await query(queryText, params);

    console.log('✅ Cursos encontrados:', result.rows.length);

    res.json({
      courses: result.rows.map(course => ({
        id: course.id,
        title: course.title,
        description: course.description,
        thumbnailUrl: course.thumbnail_url,
        isPublished: course.is_published,
        professorId: course.professor_id,
        professorName: course.professor_first_name ? 
          `${course.professor_first_name} ${course.professor_last_name}` : undefined,
        studentCount: parseInt(course.student_count) || 0,
        moduleCount: parseInt(course.module_count) || 0,
        videoCount: parseInt(course.video_count) || 0,
        completedVideos: parseInt(course.completed_videos) || 0,
        createdAt: course.created_at,
      })),
    });
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * GET /api/courses/:id
 * Get course by ID
 */
router.get('/:id', authenticate, verifyEnrollment, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    console.log('📖 GET /api/courses/:id - Curso:', id, 'Usuario:', userId);

    const result = await query(`
      SELECT c.*, u.first_name as professor_first_name, u.last_name as professor_last_name,
             u.email as professor_email
      FROM courses c
      JOIN users u ON c.professor_id = u.id
      WHERE c.id = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Course not found' });
    }

    const course = result.rows[0];

    // Get modules with videos
    const modulesResult = await query(`
      SELECT m.*, 
             json_agg(
               json_build_object(
                 'id', v.id,
                 'title', v.title,
                 'description', v.description,
                 'duration', v.duration,
                 'orderIndex', v.order_index,
                 'completed', p.completed,
                 'lastPosition', p.last_position
               ) ORDER BY v.order_index
             ) FILTER (WHERE v.id IS NOT NULL) as videos
      FROM modules m
      LEFT JOIN videos v ON m.id = v.module_id
      LEFT JOIN progress p ON v.id = p.video_id AND p.student_id = $2
      WHERE m.course_id = $1
      GROUP BY m.id
      ORDER BY m.order_index
    `, [id, userId]);

    res.json({
      course: {
        id: course.id,
        title: course.title,
        description: course.description,
        thumbnailUrl: course.thumbnail_url,
        isPublished: course.is_published,
        professorId: course.professor_id,
        professorName: `${course.professor_first_name} ${course.professor_last_name}`,
        professorEmail: course.professor_email,
        createdAt: course.created_at,
        modules: modulesResult.rows.map(module => ({
          id: module.id,
          title: module.title,
          description: module.description,
          orderIndex: module.order_index,
          videos: module.videos || [],
        })),
      },
    });
  } catch (error) {
    console.error('Get course error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * POST /api/courses
 * Create new course (Professor and Admin)
 */
router.post('/', authenticate, isProfessorOrAdmin, async (req, res) => {
  try {
    const { title, description, thumbnailUrl } = req.body;
    const professorId = req.user.role === 'admin' && req.body.professorId 
      ? req.body.professorId 
      : req.user.id;

    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const result = await query(
      `INSERT INTO courses (title, description, professor_id, thumbnail_url) 
       VALUES ($1, $2, $3, $4) 
       RETURNING *`,
      [title, description, professorId, thumbnailUrl]
    );

    const course = result.rows[0];

    // Log activity
    await query(
      'INSERT INTO activity_logs (user_id, action, entity_type, entity_id) VALUES ($1, $2, $3, $4)',
      [req.user.id, 'COURSE_CREATED', 'course', course.id]
    );

    res.status(201).json({
      message: 'Course created successfully',
      course: {
        id: course.id,
        title: course.title,
        description: course.description,
        thumbnailUrl: course.thumbnail_url,
        professorId: course.professor_id,
        isPublished: course.is_published,
      },
    });
  } catch (error) {
    console.error('Create course error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * PUT /api/courses/:id
 * Update course
 */
router.put('/:id', authenticate, isProfessorOrAdmin, verifyCourseOwnership, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, thumbnailUrl, isPublished } = req.body;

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
    if (thumbnailUrl !== undefined) {
      updates.push(`thumbnail_url = $${paramCount}`);
      params.push(thumbnailUrl);
      paramCount++;
    }
    if (isPublished !== undefined) {
      updates.push(`is_published = $${paramCount}`);
      params.push(isPublished);
      paramCount++;
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    params.push(id);
    const result = await query(
      `UPDATE courses SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`,
      params
    );

    const course = result.rows[0];

    // Log activity
    await query(
      'INSERT INTO activity_logs (user_id, action, entity_type, entity_id) VALUES ($1, $2, $3, $4)',
      [req.user.id, 'COURSE_UPDATED', 'course', id]
    );

    res.json({
      message: 'Course updated successfully',
      course: {
        id: course.id,
        title: course.title,
        description: course.description,
        thumbnailUrl: course.thumbnail_url,
        isPublished: course.is_published,
      },
    });
  } catch (error) {
    console.error('Update course error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * DELETE /api/courses/:id
 * Delete course
 */
router.delete('/:id', authenticate, isProfessorOrAdmin, verifyCourseOwnership, async (req, res) => {
  try {
    const { id } = req.params;

    // Delete course (cascades to modules, videos, enrollments, progress)
    await query('DELETE FROM courses WHERE id = $1', [id]);

    // Log activity
    await query(
      'INSERT INTO activity_logs (user_id, action, entity_type, entity_id) VALUES ($1, $2, $3, $4)',
      [req.user.id, 'COURSE_DELETED', 'course', id]
    );

    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    console.error('Delete course error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * POST /api/courses/:id/enroll
 * Enroll student in course (Admin only)
 */
router.post('/:id/enroll', authenticate, isAdmin, async (req, res) => {
  try {
    const { id: courseId } = req.params;
    const { studentId } = req.body;

    if (!studentId) {
      return res.status(400).json({ error: 'Student ID is required' });
    }

    // Check if course exists
    const courseCheck = await query('SELECT id FROM courses WHERE id = $1', [courseId]);
    if (courseCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Course not found' });
    }

    // Check if student exists
    const studentCheck = await query('SELECT id, role FROM users WHERE id = $1', [studentId]);
    if (studentCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }
    if (studentCheck.rows[0].role !== 'student') {
      return res.status(400).json({ error: 'User is not a student' });
    }

    // Check if already enrolled
    const enrollmentCheck = await query(
      'SELECT id FROM enrollments WHERE student_id = $1 AND course_id = $2',
      [studentId, courseId]
    );
    if (enrollmentCheck.rows.length > 0) {
      return res.status(409).json({ error: 'Student is already enrolled' });
    }

    // Enroll student
    await query(
      'INSERT INTO enrollments (student_id, course_id) VALUES ($1, $2)',
      [studentId, courseId]
    );

    // Log activity
    await query(
      'INSERT INTO activity_logs (user_id, action, entity_type, entity_id, details) VALUES ($1, $2, $3, $4, $5)',
      [req.user.id, 'STUDENT_ENROLLED', 'enrollment', courseId, JSON.stringify({ studentId, courseId })]
    );

    res.json({ message: 'Student enrolled successfully' });
  } catch (error) {
    console.error('Enroll student error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * DELETE /api/courses/:id/enroll/:studentId
 * Unenroll student from course (Admin only)
 */
router.delete('/:id/enroll/:studentId', authenticate, isAdmin, async (req, res) => {
  try {
    const { id: courseId, studentId } = req.params;

    const result = await query(
      'DELETE FROM enrollments WHERE student_id = $1 AND course_id = $2 RETURNING id',
      [studentId, courseId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Enrollment not found' });
    }

    // Log activity
    await query(
      'INSERT INTO activity_logs (user_id, action, entity_type, entity_id, details) VALUES ($1, $2, $3, $4, $5)',
      [req.user.id, 'STUDENT_UNENROLLED', 'enrollment', courseId, JSON.stringify({ studentId, courseId })]
    );

    res.json({ message: 'Student unenrolled successfully' });
  } catch (error) {
    console.error('Unenroll student error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * POST /api/courses/:id/modules
 * Create new module in course
 */
router.post('/:id/modules', authenticate, isProfessorOrAdmin, verifyCourseOwnership, async (req, res) => {
  try {
    const { id: courseId } = req.params;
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

export default router;
