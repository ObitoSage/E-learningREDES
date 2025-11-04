import { useState, useEffect } from 'react';
import { courseService } from '../services/courseService';
import { userService } from '../services/userService';
import type { Course, User, StudentWithCourses } from '../types';
import Navbar from '../components/Navbar';
import EnrollStudentModal from '../components/EnrollStudentModal';
import '../styles/Dashboard.css';

export default function AdminDashboard() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [students, setStudents] = useState<StudentWithCourses[]>([]);
  const [activeView, setActiveView] = useState<'courses' | 'users' | 'enrollments'>('courses');
  const [loading, setLoading] = useState(true);
  const [isEnrollModalOpen, setIsEnrollModalOpen] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      if (activeView === 'courses') {
        const data = await courseService.getCourses();
        setCourses(data);
      } else if (activeView === 'users') {
        const data = await userService.getUsers();
        setUsers(data);
      } else if (activeView === 'enrollments') {
        const data = await courseService.getStudentsWithEnrollments();
        setStudents(data);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeView]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleEnrollStudent = async (studentId: string, courseId: string) => {
    await courseService.enrollStudent(courseId, studentId);
    // Reload data after enrollment
    await loadData();
  };

  return (
    <>
      <Navbar />
      <div className="dashboard">
        <header className="dashboard-header">
          <h1>👨‍💼 Panel de Administrador</h1>
          <button 
            className="btn btn-primary"
            onClick={() => setIsEnrollModalOpen(true)}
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
            + Inscribir Estudiante
          </button>
        </header>

        <main className="dashboard-main">
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
          <button 
            className={`btn ${activeView === 'courses' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveView('courses')}
          >
            Cursos
          </button>
          <button 
            className={`btn ${activeView === 'users' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveView('users')}
          >
            Usuarios
          </button>
          <button 
            className={`btn ${activeView === 'enrollments' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveView('enrollments')}
          >
            Inscripciones
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}>Cargando...</div>
        ) : (
          <>
            {activeView === 'courses' && (
              <div className="dashboard-grid">
                {courses.map((course) => (
                  <div key={course.id} className="course-card">
                    <div className="course-thumbnail" />
                    <div className="course-content">
                      <h3 className="course-title">{course.title}</h3>
                      <p className="course-description">{course.description}</p>
                      <div className="course-meta">
                        <span>👨‍🏫 {course.professorName}</span>
                        <span>👥 {course.studentCount} alumnos</span>
                      </div>
                      <div className="course-meta">
                        <span>📚 {course.moduleCount} módulos</span>
                        <span>🎥 {course.videoCount || 0} videos</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeView === 'users' && (
              <div className="table-container">
                <h2>Usuarios del Sistema</h2>
                <table>
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Email</th>
                      <th>Rol</th>
                      <th>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td>{u.firstName} {u.lastName}</td>
                        <td>{u.email}</td>
                        <td>
                          <span className={`user-badge ${u.role}`}>
                            {u.role === 'admin' ? '🔑 Admin' : 
                             u.role === 'professor' ? '👨‍🏫 Profesor' : 
                             '👨‍🎓 Alumno'}
                          </span>
                        </td>
                        <td>{u.isActive ? '✅ Activo' : '❌ Inactivo'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeView === 'enrollments' && (
              <div className="table-container">
                <h2>Listado de Alumnos con Suscripciones</h2>
                {students.map((student) => (
                  <div key={student.id} style={{ marginBottom: '2rem', padding: '1rem', background: '#f9f9f9', borderRadius: '8px' }}>
                    <h3>👤 {student.firstName} {student.lastName}</h3>
                    <p style={{ color: '#666', marginBottom: '1rem' }}>{student.email}</p>
                    {student.courses.length > 0 ? (
                      <div>
                        <strong>Inscrito en:</strong>
                        <ul style={{ marginTop: '0.5rem', paddingLeft: '2rem' }}>
                          {student.courses.map((course, idx) => (
                            <li key={idx}>
                              {course.courseTitle} <span style={{ color: '#999' }}>({new Date(course.enrolledAt).toLocaleDateString()})</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : (
                      <p style={{ color: '#999', fontStyle: 'italic' }}>No inscrito en ningún curso</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>

      <EnrollStudentModal
        isOpen={isEnrollModalOpen}
        onClose={() => setIsEnrollModalOpen(false)}
        onSubmit={handleEnrollStudent}
        courses={courses.map(c => ({ id: c.id, title: c.title }))}
      />
    </>
  );
}
