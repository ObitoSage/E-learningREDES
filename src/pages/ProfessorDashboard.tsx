import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { courseService } from '../services/courseService';
import type { Course } from '../types';
import Navbar from '../components/Navbar';
import CourseCard from '../components/CourseCard';
import CreateCourseModal, { type CourseFormData } from '../components/CreateCourseModal';
import '../styles/Dashboard.css';

export default function ProfessorDashboard() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    loadMyCourses();
  }, []);

  const loadMyCourses = async () => {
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

  const handleCreateCourse = async (formData: CourseFormData) => {
    await courseService.createCourse(formData);
    await loadMyCourses();
  };

  return (
    <>
      <Navbar />
      <div className="dashboard">
        <header className="dashboard-header">
          <h1>👨‍🏫 Panel de Profesor</h1>
          <button 
            className="btn btn-primary" 
            onClick={() => setIsModalOpen(true)}
            style={{
              padding: '0.75rem 1.5rem',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '50px',
              fontWeight: '600',
              cursor: 'pointer',
              boxShadow: '0 4px 6px rgba(102, 126, 234, 0.3)',
              transition: 'all 0.3s'
            }}
          >
            + Crear Nuevo Curso
          </button>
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
              <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📚</div>
              <h3 style={{ color: '#111827', marginBottom: '0.5rem' }}>No tienes cursos creados</h3>
              <p style={{ color: '#6b7280', marginBottom: '1.5rem' }}>
                Crea tu primer curso para comenzar a enseñar
              </p>
              <button 
                className="btn btn-primary" 
                onClick={() => setIsModalOpen(true)}
                style={{
                  padding: '0.75rem 2rem',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '50px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  fontSize: '1rem'
                }}
              >
                Crear Mi Primer Curso
              </button>
            </div>
          ) : (
            <div className="dashboard-grid">
              {courses.map((course) => (
                <CourseCard 
                  key={course.id} 
                  course={course}
                  onClick={() => navigate(`/courses/${course.id}`)}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      <CreateCourseModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateCourse}
      />
    </>
  );
}
