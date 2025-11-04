import { useState, useEffect } from 'react';
import { userService } from '../services/userService';
import type { User } from '../types';
import '../styles/Modal.css';

interface EnrollStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (studentId: string, courseId: string) => Promise<void>;
  courses: Array<{ id: string; title: string }>;
}

export default function EnrollStudentModal({ isOpen, onClose, onSubmit, courses }: EnrollStudentModalProps) {
  const [students, setStudents] = useState<User[]>([]);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (isOpen) {
      loadStudents();
    }
  }, [isOpen]);

  const loadStudents = async () => {
    setLoadingStudents(true);
    try {
      const data = await userService.getUsers('student');
      setStudents(data);
    } catch (err) {
      console.error('Error loading students:', err);
      setError('Error al cargar estudiantes');
    } finally {
      setLoadingStudents(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!selectedStudent) {
      setError('Selecciona un estudiante');
      return;
    }

    if (!selectedCourse) {
      setError('Selecciona un curso');
      return;
    }

    setLoading(true);
    try {
      await onSubmit(selectedStudent, selectedCourse);
      // Reset form
      setSelectedStudent('');
      setSelectedCourse('');
      setSearchTerm('');
      onClose();
    } catch (err) {
      const error = err as { response?: { data?: { error?: string } } };
      const errorMsg = error.response?.data?.error || 'Error al inscribir estudiante';
      if (errorMsg.includes('already enrolled')) {
        setError('El estudiante ya está inscrito en este curso');
      } else {
        setError(errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      setSelectedStudent('');
      setSelectedCourse('');
      setSearchTerm('');
      setError('');
      onClose();
    }
  };

  const filteredStudents = students.filter(student => {
    const fullName = `${student.firstName} ${student.lastName}`.toLowerCase();
    const email = student.email.toLowerCase();
    const search = searchTerm.toLowerCase();
    return fullName.includes(search) || email.includes(search);
  });

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>👨‍🎓 Inscribir Estudiante</h2>
          <button className="modal-close" onClick={handleClose} disabled={loading}>
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            <div className="form-group">
              <label htmlFor="course">Curso *</label>
              <select
                id="course"
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                disabled={loading}
                required
              >
                <option value="">Selecciona un curso</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="search">Buscar Estudiante</label>
              <input
                type="text"
                id="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar por nombre o email..."
                disabled={loading || loadingStudents}
              />
            </div>

            <div className="form-group">
              <label htmlFor="student">Estudiante *</label>
              {loadingStudents ? (
                <div style={{ textAlign: 'center', padding: '1rem', color: '#667eea' }}>
                  Cargando estudiantes...
                </div>
              ) : (
                <select
                  id="student"
                  value={selectedStudent}
                  onChange={(e) => setSelectedStudent(e.target.value)}
                  disabled={loading}
                  required
                  size={8}
                  style={{ height: 'auto', minHeight: '200px' }}
                >
                  <option value="">Selecciona un estudiante</option>
                  {filteredStudents.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.firstName} {student.lastName} ({student.email})
                    </option>
                  ))}
                </select>
              )}
              <small>{filteredStudents.length} estudiante(s) encontrado(s)</small>
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleClose}
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading || loadingStudents}
            >
              {loading ? 'Inscribiendo...' : 'Inscribir'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
