import type { Course } from '../types';
import '../styles/CourseCard.css';

interface CourseCardProps {
  course: Course;
  onClick?: () => void;
}

export default function CourseCard({ course, onClick }: CourseCardProps) {
  const getDifficultyColor = (level?: string) => {
    const colors: Record<string, string> = {
      beginner: '#10b981',
      intermediate: '#f59e0b',
      advanced: '#ef4444'
    };
    return colors[level?.toLowerCase() || 'beginner'] || '#6b7280';
  };

  const getDifficultyLabel = (level?: string) => {
    const labels: Record<string, string> = {
      beginner: 'Principiante',
      intermediate: 'Intermedio',
      advanced: 'Avanzado'
    };
    return labels[level?.toLowerCase() || 'beginner'] || 'Principiante';
  };

  return (
    <div className="course-card" onClick={onClick}>
      {/* Thumbnail */}
      <div className="course-thumbnail">
        {course.thumbnailUrl ? (
          <img src={course.thumbnailUrl} alt={course.title} className="course-image" />
        ) : (
          <div className="course-placeholder">
            <span className="placeholder-icon">📚</span>
          </div>
        )}
        {course.isPublished && (
          <div 
            className="course-badge"
            style={{ backgroundColor: getDifficultyColor(course.difficulty) }}
          >
            {getDifficultyLabel(course.difficulty)}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="course-content">
        {/* Category */}
        <p className="course-category">
          {course.category || 'General'}
        </p>

        {/* Title */}
        <h3 className="course-title">
          {course.title}
        </h3>

        {/* Description */}
        <p className="course-description">
          {course.description || 'Aprende con este curso completo y práctico.'}
        </p>

        {/* Instructor */}
        <div className="course-instructor">
          <div className="instructor-avatar">
            {course.professorName?.charAt(0).toUpperCase() || 'P'}
          </div>
          <span className="instructor-name">
            {course.professorName || 'Profesor'}
          </span>
        </div>

        {/* Footer */}
        <div className="course-footer">
          <div className="course-stats">
            {course.studentsEnrolled !== undefined && (
              <div className="stat-item">
                <svg className="stat-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
                {course.studentsEnrolled} estudiantes
              </div>
            )}
            {course.moduleCount !== undefined && (
              <div className="stat-item">
                <svg className="stat-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                {course.moduleCount} módulos
              </div>
            )}
          </div>
          
          {course.isPublished ? (
            <div className="course-status course-status-published">
              <svg className="status-icon" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              Publicado
            </div>
          ) : (
            <div className="course-status course-status-draft">
              <svg className="status-icon" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              Borrador
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
