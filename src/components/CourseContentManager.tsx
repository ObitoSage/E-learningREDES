import { useState } from 'react';
import { moduleService } from '../services/moduleService';
import type { Module, Video } from '../types';
import '../styles/CourseContentManager.css';

interface CourseContentManagerProps {
  courseId: string;
  modules: Module[];
  onUpdate: () => void;
}

export default function CourseContentManager({ courseId, modules, onUpdate }: CourseContentManagerProps) {
  const [showModuleForm, setShowModuleForm] = useState(false);
  const [showVideoForm, setShowVideoForm] = useState<string | null>(null);
  const [moduleTitle, setModuleTitle] = useState('');
  const [moduleDescription, setModuleDescription] = useState('');
  const [videoTitle, setVideoTitle] = useState('');
  const [videoDescription, setVideoDescription] = useState('');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');

  const handleCreateModule = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!moduleTitle.trim()) {
      setError('El título del módulo es obligatorio');
      return;
    }

    try {
      await moduleService.createModule(courseId, {
        title: moduleTitle,
        description: moduleDescription,
      });
      
      setModuleTitle('');
      setModuleDescription('');
      setShowModuleForm(false);
      onUpdate();
    } catch (err) {
      const error = err as { response?: { data?: { error?: string } } };
      setError(error.response?.data?.error || 'Error al crear módulo');
    }
  };

  const handleUploadVideo = async (e: React.FormEvent, moduleId: string) => {
    e.preventDefault();
    setError('');

    if (!videoFile) {
      setError('Debes seleccionar un archivo de video');
      return;
    }

    if (!videoTitle.trim()) {
      setError('El título del video es obligatorio');
      return;
    }

    // Validate video file
    const allowedTypes = ['video/mp4', 'video/avi', 'video/mov', 'video/wmv', 'video/flv', 'video/x-matroska'];
    if (!allowedTypes.includes(videoFile.type)) {
      setError('Tipo de archivo no permitido. Usa MP4, AVI, MOV, WMV, FLV o MKV');
      return;
    }

    // Check file size (500MB max)
    if (videoFile.size > 500 * 1024 * 1024) {
      setError('El archivo es muy grande. Máximo 500MB');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 500);

      await moduleService.uploadVideo(
        moduleId,
        videoFile,
        videoTitle,
        videoDescription
      );

      clearInterval(progressInterval);
      setUploadProgress(100);

      // Reset form
      setVideoTitle('');
      setVideoDescription('');
      setVideoFile(null);
      setShowVideoForm(null);
      
      setTimeout(() => {
        setUploadProgress(0);
        onUpdate();
      }, 1000);
    } catch (err) {
      const error = err as { response?: { data?: { error?: string } } };
      setError(error.response?.data?.error || 'Error al subir video');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteModule = async (moduleId: string) => {
    if (!confirm('¿Estás seguro de eliminar este módulo y todos sus videos?')) {
      return;
    }

    try {
      await moduleService.deleteModule(moduleId);
      onUpdate();
    } catch (err) {
      const error = err as { response?: { data?: { error?: string } } };
      alert(error.response?.data?.error || 'Error al eliminar módulo');
    }
  };

  const handleDeleteVideo = async (videoId: string) => {
    if (!confirm('¿Estás seguro de eliminar este video?')) {
      return;
    }

    try {
      await moduleService.deleteVideo(videoId);
      onUpdate();
    } catch (err) {
      const error = err as { response?: { data?: { error?: string } } };
      alert(error.response?.data?.error || 'Error al eliminar video');
    }
  };

  return (
    <div className="course-content-manager">
      <div className="content-header">
        <h2>📚 Contenido del Curso</h2>
        <button
          className="btn btn-primary"
          onClick={() => setShowModuleForm(!showModuleForm)}
        >
          + Nuevo Módulo
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Create Module Form */}
      {showModuleForm && (
        <div className="module-form-card">
          <h3>Crear Nuevo Módulo</h3>
          <form onSubmit={handleCreateModule}>
            <div className="form-group">
              <label>Título del Módulo *</label>
              <input
                type="text"
                value={moduleTitle}
                onChange={(e) => setModuleTitle(e.target.value)}
                placeholder="Ej: Introducción a React Hooks"
                required
              />
            </div>
            <div className="form-group">
              <label>Descripción</label>
              <textarea
                value={moduleDescription}
                onChange={(e) => setModuleDescription(e.target.value)}
                placeholder="Describe de qué trata este módulo..."
                rows={3}
              />
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setShowModuleForm(false)}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary">
                Crear Módulo
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modules List */}
      <div className="modules-list">
        {modules.length === 0 ? (
          <div className="empty-state">
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📦</div>
            <h3>No hay módulos todavía</h3>
            <p>Crea tu primer módulo para organizar los videos del curso</p>
          </div>
        ) : (
          modules.map((module, index) => (
            <div key={module.id} className="module-card">
              <div className="module-header">
                <div>
                  <h3>
                    <span className="module-number">Módulo {index + 1}</span>
                    {module.title}
                  </h3>
                  {module.description && <p className="module-description">{module.description}</p>}
                </div>
                <div className="module-actions">
                  <button
                    className="btn-icon"
                    onClick={() => setShowVideoForm(showVideoForm === module.id ? null : module.id)}
                    title="Agregar video"
                  >
                    🎥
                  </button>
                  <button
                    className="btn-icon btn-danger"
                    onClick={() => handleDeleteModule(module.id)}
                    title="Eliminar módulo"
                  >
                    🗑️
                  </button>
                </div>
              </div>

              {/* Upload Video Form */}
              {showVideoForm === module.id && (
                <div className="video-form">
                  <h4>📹 Subir Video</h4>
                  <form onSubmit={(e) => handleUploadVideo(e, module.id)}>
                    <div className="form-group">
                      <label>Archivo de Video *</label>
                      <input
                        type="file"
                        accept="video/mp4,video/avi,video/mov,video/wmv,video/flv,video/x-matroska"
                        onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                        disabled={uploading}
                        required
                      />
                      <small>Formatos: MP4, AVI, MOV, WMV, FLV, MKV (máx. 500MB)</small>
                      {videoFile && (
                        <div className="file-info">
                          📄 {videoFile.name} ({(videoFile.size / (1024 * 1024)).toFixed(2)} MB)
                        </div>
                      )}
                    </div>
                    <div className="form-group">
                      <label>Título del Video *</label>
                      <input
                        type="text"
                        value={videoTitle}
                        onChange={(e) => setVideoTitle(e.target.value)}
                        placeholder="Ej: Introducción a useState"
                        disabled={uploading}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Descripción</label>
                      <textarea
                        value={videoDescription}
                        onChange={(e) => setVideoDescription(e.target.value)}
                        placeholder="Describe el contenido del video..."
                        rows={2}
                        disabled={uploading}
                      />
                    </div>

                    {uploading && (
                      <div className="upload-progress">
                        <div className="progress-bar">
                          <div className="progress-fill" style={{ width: `${uploadProgress}%` }} />
                        </div>
                        <span className="progress-text">{uploadProgress}% - Subiendo video...</span>
                      </div>
                    )}

                    <div className="form-actions">
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => setShowVideoForm(null)}
                        disabled={uploading}
                      >
                        Cancelar
                      </button>
                      <button type="submit" className="btn btn-primary" disabled={uploading}>
                        {uploading ? 'Subiendo...' : '⬆️ Subir Video'}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Videos List */}
              <div className="videos-list">
                {(!module.videos || module.videos.length === 0) ? (
                  <p className="no-videos">No hay videos en este módulo</p>
                ) : (
                  module.videos.map((video: Video, videoIndex: number) => (
                    <div key={video.id} className="video-item">
                      <div className="video-info">
                        <span className="video-number">{videoIndex + 1}.</span>
                        <div>
                          <strong>{video.title}</strong>
                          {video.description && <p>{video.description}</p>}
                          {video.fileSize && (
                            <small>Tamaño: {(video.fileSize / (1024 * 1024)).toFixed(2)} MB</small>
                          )}
                        </div>
                      </div>
                      <button
                        className="btn-icon btn-danger"
                        onClick={() => handleDeleteVideo(video.id)}
                        title="Eliminar video"
                      >
                        🗑️
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
