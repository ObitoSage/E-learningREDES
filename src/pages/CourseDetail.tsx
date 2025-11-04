import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { courseService } from '../services/courseService';
import { moduleService } from '../services/moduleService';
import { useAuth } from '../context/AuthContext';
import type { Course } from '../types';
import Navbar from '../components/Navbar';
import CourseContentManager from '../components/CourseContentManager';
import VideoPlayer from '../components/VideoPlayer';
import '../styles/CourseDetail.css';

export default function CourseDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedVideo, setSelectedVideo] = useState<{ id: string; title: string } | null>(null);

  const loadCourse = async () => {
    if (!id) return;
    
    setLoading(true);
    setError('');
    try {
      const data = await courseService.getCourseById(id);
      setCourse(data);
    } catch (err) {
      const error = err as { response?: { data?: { error?: string }; status?: number } };
      if (error.response?.status === 403) {
        setError('No tienes acceso a este curso');
      } else {
        setError(error.response?.data?.error || 'Error al cargar el curso');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      loadCourse();
    }
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const isProfessor = user?.role === 'professor' || user?.role === 'admin';
  const isStudent = user?.role === 'student';

  const handleVideoProgress = async (videoId: string, completed: boolean, lastPosition: number) => {
    try {
      await moduleService.updateVideoProgress(videoId, { completed, lastPosition });
      // Reload course to update completion status
      loadCourse();
    } catch (err) {
      console.error('Error updating progress:', err);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="course-detail-container">
          <div style={{ textAlign: 'center', padding: '4rem', fontSize: '1.25rem', color: '#667eea' }}>
            Cargando curso...
          </div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Navbar />
        <div className="course-detail-container">
          <div className="error-card">
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>⚠️</div>
            <h2>{error}</h2>
            <button className="btn btn-primary" onClick={() => navigate(-1)}>
              ← Volver
            </button>
          </div>
        </div>
      </>
    );
  }

  if (!course) {
    return (
      <>
        <Navbar />
        <div className="course-detail-container">
          <div className="error-card">
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📚</div>
            <h2>Curso no encontrado</h2>
            <button className="btn btn-primary" onClick={() => navigate(-1)}>
              ← Volver
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="course-detail-container">
        {/* Course Header */}
        <div className="course-header-detail">
          <button className="back-button" onClick={() => navigate(-1)}>
            ← Volver
          </button>
          
          <div className="course-header-content">
            <div className="course-info-main">
              <h1>{course.title}</h1>
              {course.description && <p className="course-description">{course.description}</p>}
              
              <div className="course-meta-detail">
                <span className="meta-item">
                  👨‍🏫 {course.professorName || 'Profesor'}
                </span>
                {isProfessor && (
                  <span className="meta-item">
                    👥 {course.studentCount || 0} estudiantes
                  </span>
                )}
                <span className="meta-item">
                  📚 {course.modules?.length || 0} módulos
                </span>
                <span className="meta-item">
                  🎥 {course.modules?.reduce((sum, m) => sum + (m.videos?.length || 0), 0) || 0} videos
                </span>
              </div>
            </div>

            {course.thumbnailUrl && (
              <div className="course-thumbnail-large">
                <img src={course.thumbnailUrl} alt={course.title} />
              </div>
            )}
          </div>
        </div>

        {/* Content Section */}
        {isProfessor && (
          <CourseContentManager
            courseId={course.id}
            modules={course.modules || []}
            onUpdate={loadCourse}
          />
        )}

        {isStudent && (
          <div className="student-course-content">
            <h2>📚 Contenido del Curso</h2>
            
            {(!course.modules || course.modules.length === 0) ? (
              <div className="empty-state">
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📦</div>
                <h3>El curso aún no tiene contenido</h3>
                <p>El profesor está preparando los módulos y videos</p>
              </div>
            ) : (
              <div className="modules-list-student">
                {course.modules.map((module, index) => (
                  <div key={module.id} className="module-card-student">
                    <div className="module-header-student">
                      <h3>
                        <span className="module-number">Módulo {index + 1}</span>
                        {module.title}
                      </h3>
                      {module.description && (
                        <p className="module-description">{module.description}</p>
                      )}
                    </div>

                    <div className="videos-list-student">
                      {(!module.videos || module.videos.length === 0) ? (
                        <p className="no-videos">No hay videos en este módulo</p>
                      ) : (
                        module.videos.map((video, videoIndex) => (
                          <div
                            key={video.id}
                            className={`video-item-student ${video.completed ? 'completed' : ''}`}
                            onClick={() => setSelectedVideo({ id: video.id, title: video.title })}
                          >
                            <div className="video-info-student">
                              <span className="video-number">{videoIndex + 1}.</span>
                              <div className="video-details">
                                <strong>{video.title}</strong>
                                {video.description && <p>{video.description}</p>}
                                {video.duration && (
                                  <small>⏱️ {Math.floor(video.duration / 60)} min</small>
                                )}
                              </div>
                            </div>
                            {video.completed && (
                              <span className="completed-badge">✅</span>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Video Player Modal */}
        {selectedVideo && (
          <VideoPlayer
            videoId={selectedVideo.id}
            videoTitle={selectedVideo.title}
            onClose={() => setSelectedVideo(null)}
            onProgress={(completed, lastPosition) => 
              handleVideoProgress(selectedVideo.id, completed, lastPosition)
            }
          />
        )}
      </div>
    </>
  );
}
