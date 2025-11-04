import { useState, useEffect, useRef } from 'react';
import { moduleService } from '../services/moduleService';
import '../styles/VideoPlayer.css';

interface VideoPlayerProps {
  videoId: string;
  videoTitle: string;
  onClose: () => void;
  onProgress?: (completed: boolean, lastPosition: number) => void;
}

export default function VideoPlayer({ videoId, videoTitle, onClose, onProgress }: VideoPlayerProps) {
  const [streamUrl, setStreamUrl] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    loadVideo();
  }, [videoId]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadVideo = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await moduleService.getVideoStreamUrl(videoId);
      setStreamUrl(data.streamUrl);
    } catch (err) {
      const error = err as { response?: { data?: { error?: string } } };
      setError(error.response?.data?.error || 'Error al cargar el video');
    } finally {
      setLoading(false);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current && onProgress) {
      const currentTime = videoRef.current.currentTime;
      const duration = videoRef.current.duration;
      const completed = duration > 0 && currentTime / duration > 0.9; // 90% watched = completed
      
      onProgress(completed, Math.floor(currentTime));
    }
  };

  const handleEnded = () => {
    if (onProgress) {
      onProgress(true, 0);
    }
  };

  return (
    <div className="video-player-overlay" onClick={onClose}>
      <div className="video-player-modal" onClick={(e) => e.stopPropagation()}>
        <div className="video-player-header">
          <h2>{videoTitle}</h2>
          <button className="close-button" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="video-player-content">
          {loading && (
            <div className="video-loading">
              <div className="spinner"></div>
              <p>Cargando video...</p>
            </div>
          )}

          {error && (
            <div className="video-error">
              <p>❌ {error}</p>
              <button onClick={loadVideo}>Reintentar</button>
            </div>
          )}

          {!loading && !error && streamUrl && (
            <video
              ref={videoRef}
              controls
              autoPlay
              onTimeUpdate={handleTimeUpdate}
              onEnded={handleEnded}
              className="video-element"
            >
              <source src={streamUrl} type="video/mp4" />
              Tu navegador no soporta la reproducción de videos.
            </video>
          )}
        </div>
      </div>
    </div>
  );
}
