import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { courseService } from '../services/courseService';
import type { Course } from '../types';
import Navbar from '../components/Navbar';
import CourseCard from '../components/CourseCard';
import '../styles/Dashboard.css';
import '../styles/StudentDashboard.css';

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEnrolledCourses();
  }, []);

  const loadEnrolledCourses = async () => {
    setLoading(true);
    try {
      const data = await courseService.getCourses();
      setCourses(data);
    } catch (error) {
      console.error('Error loading courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateProgress = (course: Course) => {
    if (!course.videoCount || course.videoCount === 0) return 0;
    return Math.round(((course.completedVideos || 0) / course.videoCount) * 100);
  };

  return (
    <>
      <Navbar />
      <div className="dashboard">
        <header className="dashboard-header">
          <h1>👨‍🎓 Mis Cursos</h1>
          <div className="stats-summary">
            <div className="stat-badge">
              <span className="stat-number">{courses.length}</span>
              <span className="stat-label">Cursos</span>
            </div>
          </div>
        </header>

        <main className="dashboard-main">
          {loading ? (
            <div style={{ 
              textAlign: 'center', 
              padding: '4rem',
              fontSize: '1.25rem',
              color: '#667eea'
            }}>
              Cargando cursos...
            </div>
          ) : courses.length === 0 ? (
            <div style={{ 
              textAlign: 'center', 
              padding: '4rem',
              background: 'white',
              borderRadius: '16px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
            }}>
              <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🎓</div>
              <h3 style={{ color: '#111827', marginBottom: '0.5rem' }}>No estás inscrito en ningún curso</h3>
              <p style={{ color: '#6b7280', marginBottom: '1.5rem' }}>
                Contacta al administrador para inscribirte en un curso
              </p>
            </div>
          ) : (
            <>
              <div className="dashboard-grid">
                {courses.map((course) => {
                  const progress = calculateProgress(course);
                  return (
                    <div key={course.id} className="student-course-card">
                      <CourseCard 
                        course={course}
                        onClick={() => navigate(`/courses/${course.id}`)}
                      />
                      
                      {/* Progress Overlay */}
                      <div className="course-progress-overlay">
                        <div className="progress-header">
                          <span className="progress-label">Tu progreso</span>
                          <span className="progress-percentage">{progress}%</span>
                        </div>
                        <div className="progress-bar-modern">
                          <div 
                            className="progress-fill-modern" 
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                        <div className="progress-stats">
                          <span className="stat-item">
                            🎥 {course.completedVideos || 0}/{course.videoCount || 0} videos
                          </span>
                        </div>
                        <button 
                          className="continue-button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/courses/${course.id}`);
                          }}
                        >
                          {progress > 0 ? (
                            <>▶️ Continuar Aprendiendo</>
                          ) : (
                            <>🚀 Comenzar Curso</>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Progress Summary Table */}
              <div className="progress-summary-section">
                <h2 className="section-title">📊 Resumen de Progreso</h2>
                <div className="summary-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Curso</th>
                        <th>Profesor</th>
                        <th>Videos</th>
                        <th>Progreso</th>
                        <th>Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {courses.map((course) => {
                        const progress = calculateProgress(course);
                        const completed = progress === 100;
                        const inProgress = progress > 0 && progress < 100;
                        
                        return (
                          <tr key={course.id}>
                            <td>
                              <strong>{course.title}</strong>
                            </td>
                            <td>{course.professorName || 'Profesor'}</td>
                            <td>
                              {course.completedVideos || 0} / {course.videoCount || 0}
                            </td>
                            <td>
                              <div className="progress-cell">
                                <div className="mini-progress-bar">
                                  <div 
                                    className="mini-progress-fill" 
                                    style={{ width: `${progress}%` }}
                                  />
                                </div>
                                <span className="progress-text">{progress}%</span>
                              </div>
                            </td>
                            <td>
                              {completed ? (
                                <span className="status-badge status-completed">
                                  ✅ Completado
                                </span>
                              ) : inProgress ? (
                                <span className="status-badge status-progress">
                                  ⏳ En progreso
                                </span>
                              ) : (
                                <span className="status-badge status-new">
                                  🆕 Sin comenzar
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </>
  );
}
