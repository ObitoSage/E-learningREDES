import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

/**
 * Authentication middleware
 * Verifies JWT token in Authorization header
 */
export const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    // Attach user info to request
    req.user = decoded;
    next();
  } catch (error) {
    console.error('Authentication error:', error);
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};

/**
 * Authorization middleware factory
 * Checks if user has required role(s)
 */
export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ 
        error: 'Insufficient permissions',
        required: allowedRoles,
        current: req.user.role
      });
    }

    next();
  };
};

/**
 * Check if user is admin
 */
export const isAdmin = authorize('admin');

/**
 * Check if user is professor
 */
export const isProfessor = authorize('professor');

/**
 * Check if user is student
 */
export const isStudent = authorize('student');

/**
 * Check if user is professor or admin
 */
export const isProfessorOrAdmin = authorize('professor', 'admin');

/**
 * Verify course ownership (for professors)
 */
export const verifyCourseOwnership = async (req, res, next) => {
  try {
    const courseId = req.params.courseId || req.params.id;
    const userId = req.user.id;
    const userRole = req.user.role;

    // Admins can access any course
    if (userRole === 'admin') {
      return next();
    }

    // Verify professor owns the course
    const { query } = await import('./db.js');
    const result = await query(
      'SELECT id FROM courses WHERE id = $1 AND professor_id = $2',
      [courseId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(403).json({ error: 'You do not have permission to access this course' });
    }

    next();
  } catch (error) {
    console.error('Course ownership verification error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * Verify enrollment (for students)
 */
export const verifyEnrollment = async (req, res, next) => {
  try {
    const courseId = req.params.courseId || req.params.id;
    const userId = req.user.id;
    const userRole = req.user.role;

    // Admins and professors can access any course
    if (userRole === 'admin' || userRole === 'professor') {
      return next();
    }

    // Verify student is enrolled
    const { query } = await import('./db.js');
    const result = await query(
      'SELECT id FROM enrollments WHERE student_id = $1 AND course_id = $2',
      [userId, courseId]
    );

    if (result.rows.length === 0) {
      return res.status(403).json({ error: 'You are not enrolled in this course' });
    }

    next();
  } catch (error) {
    console.error('Enrollment verification error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * Rate limiting middleware (basic implementation)
 */
const requestCounts = new Map();

export const rateLimit = (maxRequests = 100, windowMs = 15 * 60 * 1000) => {
  return (req, res, next) => {
    const identifier = req.ip || req.connection.remoteAddress;
    const now = Date.now();
    
    if (!requestCounts.has(identifier)) {
      requestCounts.set(identifier, []);
    }

    const requests = requestCounts.get(identifier).filter(time => now - time < windowMs);
    
    if (requests.length >= maxRequests) {
      return res.status(429).json({ error: 'Too many requests, please try again later' });
    }

    requests.push(now);
    requestCounts.set(identifier, requests);
    
    next();
  };
};

export default {
  authenticate,
  authorize,
  isAdmin,
  isProfessor,
  isStudent,
  isProfessorOrAdmin,
  verifyCourseOwnership,
  verifyEnrollment,
  rateLimit,
};
