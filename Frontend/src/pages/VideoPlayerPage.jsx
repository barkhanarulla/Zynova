import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import courseService from '../services/courseService';
import progressService from '../services/progressService';
import useAuth from '../hooks/useAuth';
import Spinner from '../components/common/Spinner';

/* ═══════════════════════════════════════════════════════
   VIDEO PLAYER
═══════════════════════════════════════════════════════ */
const VideoPlayer = ({ videoUrl, courseId, videoId, onComplete }) => {
  const videoRef = useRef(null);
  const [progress, setProgress]     = useState(0);
  const [duration, setDuration]     = useState(0);
  const [current, setCurrent]       = useState(0);
  const [isPlaying, setIsPlaying]   = useState(false);
  const [isMuted, setIsMuted]       = useState(false);
  const [volume, setVolume]         = useState(1);
  const [isFullscreen, setFs]       = useState(false);
  const [showControls, setShowCtrl] = useState(true);
  const hideTimer = useRef(null);
  const reportedMilestones = useRef(new Set());

  const fmt = (s) => {
    if (!s || isNaN(s)) return '0:00';
    const m = Math.floor(s / 60), sec = Math.floor(s % 60);
    return `${m}:${sec < 10 ? '0' : ''}${sec}`;
  };

  const showCtrlBriefly = () => {
    setShowCtrl(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => { if (isPlaying) setShowCtrl(false); }, 2500);
  };

  const handleTimeUpdate = useCallback(async () => {
    const v = videoRef.current; if (!v) return;
    const pct = (v.currentTime / v.duration) * 100;
    setProgress(pct); setCurrent(v.currentTime);

    // Report every 10% milestone once
    const milestone = Math.floor(pct / 10) * 10;
    if (milestone > 0 && !reportedMilestones.current.has(milestone)) {
      reportedMilestones.current.add(milestone);
      try { await progressService.markLectureComplete(courseId, videoId); } catch {}
    }
  }, [courseId, videoId]);

  const handleEnded = async () => {
    setIsPlaying(false); setShowCtrl(true);
    try { await progressService.markLectureComplete(courseId, videoId); } catch {}
    if (onComplete) onComplete();
  };

  const togglePlay = () => {
    const v = videoRef.current; if (!v) return;
    isPlaying ? v.pause() : v.play();
  };

  const seek = (e) => {
    const v = videoRef.current; if (!v) return;
    const rect = e.currentTarget.getBoundingClientRect();
    v.currentTime = ((e.clientX - rect.left) / rect.width) * v.duration;
  };

  const toggleMute = () => {
    const v = videoRef.current; if (!v) return;
    v.muted = !v.muted; setIsMuted(v.muted);
  };

  const changeVolume = (e) => {
    const v = videoRef.current; if (!v) return;
    const val = Number(e.target.value);
    v.volume = val; setVolume(val);
    setIsMuted(val === 0);
  };

  const toggleFs = () => {
    const el = videoRef.current?.parentElement?.parentElement;
    if (!document.fullscreenElement) { el?.requestFullscreen(); setFs(true); }
    else { document.exitFullscreen(); setFs(false); }
  };

  const skip = (sec) => { const v = videoRef.current; if (v) v.currentTime += sec; };

  return (
    <div
      onMouseMove={showCtrlBriefly}
      onMouseLeave={() => { if (isPlaying) setShowCtrl(false); }}
      style={{ position: 'relative', background: '#000', borderRadius: 16, overflow: 'hidden', aspectRatio: '16/9', cursor: showControls ? 'default' : 'none' }}
    >
      <video
        ref={videoRef}
        src={videoUrl}
        style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
        onPlay={() => { setIsPlaying(true); }}
        onPause={() => { setIsPlaying(false); setShowCtrl(true); }}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={e => setDuration(e.target.duration)}
        onEnded={handleEnded}
        onClick={togglePlay}
      />

      {/* Big play icon on pause */}
      {!isPlaying && (
        <div onClick={togglePlay} style={{
          position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer',
        }}>
          <div style={{
            width: 72, height: 72, borderRadius: '50%',
            background: 'rgba(6,182,212,0.85)', backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 40px rgba(6,182,212,0.5)',
          }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="white">
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
          </div>
        </div>
      )}

      {/* Controls overlay */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        background: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, transparent 100%)',
        padding: '40px 16px 16px',
        opacity: showControls ? 1 : 0, transition: 'opacity 0.3s',
        pointerEvents: showControls ? 'auto' : 'none',
      }}>
        {/* Progress bar */}
        <div onClick={seek} style={{
          height: 4, background: 'rgba(255,255,255,0.25)', borderRadius: 99,
          cursor: 'pointer', marginBottom: 12, position: 'relative',
        }}
          onMouseEnter={e => e.currentTarget.style.height = '6px'}
          onMouseLeave={e => e.currentTarget.style.height = '4px'}
        >
          <div style={{ width: `${progress}%`, height: '100%', background: 'var(--accent)', borderRadius: 99, transition: 'width 0.1s' }} />
          <div style={{
            position: 'absolute', top: '50%', left: `${progress}%`, transform: 'translate(-50%,-50%)',
            width: 14, height: 14, borderRadius: '50%', background: 'var(--accent)',
            boxShadow: '0 0 8px rgba(6,182,212,0.8)',
          }} />
        </div>

        {/* Button row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {/* Play/Pause */}
          <button onClick={togglePlay} style={btnStyle}>
            {isPlaying
              ? <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
              : <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><polygon points="5 3 19 12 5 21 5 3"/></svg>
            }
          </button>

          {/* Skip back/forward */}
          <button onClick={() => skip(-10)} style={btnStyle}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.5"/></svg>
          </button>
          <button onClick={() => skip(10)} style={btnStyle}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-.49-3.5"/></svg>
          </button>

          {/* Volume */}
          <button onClick={toggleMute} style={btnStyle}>
            {isMuted || volume === 0
              ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>
              : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>
            }
          </button>
          <input type="range" min="0" max="1" step="0.05" value={isMuted ? 0 : volume} onChange={changeVolume}
            style={{ width: 70, accentColor: 'var(--accent)', cursor: 'pointer' }} />

          {/* Time */}
          <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.78rem', fontFamily: 'Sora,sans-serif', marginLeft: 4 }}>
            {fmt(current)} / {fmt(duration)}
          </span>

          <div style={{ flex: 1 }} />

          {/* Fullscreen */}
          <button onClick={toggleFs} style={btnStyle}>
            {isFullscreen
              ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/></svg>
              : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>
            }
          </button>
        </div>
      </div>
    </div>
  );
};
const btnStyle = {
  background: 'none', border: 'none', cursor: 'pointer',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  padding: 6, borderRadius: 6, opacity: 0.9,
  transition: 'opacity 0.15s',
};

/* ═══════════════════════════════════════════════════════
   COURSE CONTENT SIDEBAR
═══════════════════════════════════════════════════════ */
const CourseContentSidebar = ({ course, currentVideoId, completedVideos }) => {
  const sections = course?.courseContent || course?.sections || [];
  const [expanded, setExpanded] = useState(() => {
    // Auto-expand the section that contains the current video
    const idx = sections.findIndex(s =>
      (s.subSection || s.subSections || []).some(v => v._id === currentVideoId)
    );
    return idx >= 0 ? idx : 0;
  });

  const totalVideos = sections.reduce((s, sec) => s + (sec.subSection || sec.subSections || []).length, 0);
  const doneCount   = completedVideos.length;

  return (
    <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 16, overflow: 'hidden', height: 'fit-content', maxHeight: '80vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--border)' }}>
        <h2 style={{ fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)', marginBottom: 8 }}>
          Course Content
        </h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <div style={{ flex: 1, height: 5, background: 'var(--bg-raised)', borderRadius: 99, overflow: 'hidden' }}>
            <div style={{ width: `${totalVideos ? (doneCount / totalVideos) * 100 : 0}%`, height: '100%', background: 'var(--accent)', borderRadius: 99, transition: 'width 0.5s' }} />
          </div>
          <span style={{ fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '0.72rem', color: 'var(--accent)', flexShrink: 0 }}>
            {doneCount}/{totalVideos}
          </span>
        </div>
        <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'Nunito,sans-serif' }}>
          {sections.length} section{sections.length !== 1 ? 's' : ''} · {totalVideos} lecture{totalVideos !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Sections */}
      <div style={{ overflowY: 'auto', flex: 1 }}>
        {sections.map((section, i) => {
          const vids = section.subSection || section.subSections || [];
          const isOpen = expanded === i;
          return (
            <div key={section._id || i} style={{ borderBottom: '1px solid var(--border)' }}>
              {/* Section header */}
              <button onClick={() => setExpanded(isOpen ? -1 : i)} style={{
                width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '14px 18px', gap: 10,
                background: isOpen ? 'rgba(6,182,212,0.05)' : 'transparent',
                border: 'none', cursor: 'pointer', textAlign: 'left',
              }}>
                <div style={{ flex: 1 }}>
                  <p style={{ fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '0.82rem', color: 'var(--text-primary)', marginBottom: 2 }}>
                    {section.sectionName || section.title}
                  </p>
                  <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'Nunito,sans-serif' }}>
                    {vids.filter(v => completedVideos.some(id => id.toString() === v._id)).length}/{vids.length} done
                  </p>
                </div>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2.5"
                  style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s', flexShrink: 0 }}>
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {/* Videos */}
              {isOpen && vids.map((vid) => {
                const isActive = vid._id === currentVideoId;
                const isDone   = completedVideos.some(id => id.toString() === vid._id);
                const dur      = vid.timeDuration ? `${Math.round(Number(vid.timeDuration) / 60)}m` : '';
                return (
                  <Link key={vid._id} to={`/course/${course._id}/video/${vid._id}`} style={{
                    display: 'flex', alignItems: 'flex-start', gap: 12, padding: '11px 18px',
                    textDecoration: 'none',
                    background: isActive ? 'rgba(6,182,212,0.1)' : 'transparent',
                    borderLeft: isActive ? '3px solid var(--accent)' : '3px solid transparent',
                    transition: 'background 0.15s',
                  }}>
                    <div style={{
                      width: 22, height: 22, borderRadius: '50%', flexShrink: 0, marginTop: 1,
                      background: isDone ? '#10b981' : isActive ? 'var(--accent)' : 'var(--bg-raised)',
                      border: `1.5px solid ${isDone ? '#10b981' : isActive ? 'var(--accent)' : 'var(--border)'}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      {isDone
                        ? <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
                        : <svg width="8" height="8" viewBox="0 0 24 24" fill={isActive ? 'white' : 'var(--text-muted)'}><polygon points="5 3 19 12 5 21 5 3"/></svg>
                      }
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{
                        fontFamily: 'Nunito,sans-serif', fontWeight: isActive ? 700 : 500,
                        fontSize: '0.8rem', color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                        lineHeight: 1.35, marginBottom: dur ? 2 : 0,
                        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                      }}>
                        {vid.title}
                      </p>
                      {dur && <p style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontFamily: 'Sora,sans-serif' }}>{dur}</p>}
                    </div>
                  </Link>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════
   VIDEO PLAYER PAGE
═══════════════════════════════════════════════════════ */
const VideoPlayerPage = () => {
  const { courseId, videoId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse]             = useState(null);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState('');
  const [completedVideos, setCompleted] = useState([]);
  const [isComplete, setIsComplete]     = useState(false);
  const [marking, setMarking]           = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [cData, pData] = await Promise.allSettled([
          courseService.getFullCourseDetails(courseId),
          progressService.getCourseProgress(courseId),
        ]);
        if (cData.status === 'fulfilled') setCourse(cData.value.course || cData.value);
        else setError('Failed to load course. Make sure you are enrolled.');
        if (pData.status === 'fulfilled') {
          const done = pData.value.completedVideos || pData.value.data?.completedVideos || [];
          setCompleted(done);
          setIsComplete(done.some(id => id.toString() === videoId));
        }
      } catch { setError('Unexpected error.'); }
      finally { setLoading(false); }
    };
    load();
  }, [courseId, videoId]);

  const handleMarkComplete = async () => {
    setMarking(true);
    try {
      const data = await progressService.markLectureComplete(courseId, videoId);
      const done = data.completedVideos || data.data?.completedVideos || [...completedVideos, videoId];
      setCompleted(done);
      setIsComplete(true);
    } catch {}
    finally { setMarking(false); }
  };

  // Navigate to next video
  const goNext = () => {
    const sections = course?.courseContent || course?.sections || [];
    const allVids = sections.flatMap(s => s.subSection || s.subSections || []);
    const idx = allVids.findIndex(v => v._id === videoId);
    if (idx < allVids.length - 1) navigate(`/course/${courseId}/video/${allVids[idx + 1]._id}`);
  };
  const goPrev = () => {
    const sections = course?.courseContent || course?.sections || [];
    const allVids = sections.flatMap(s => s.subSection || s.subSections || []);
    const idx = allVids.findIndex(v => v._id === videoId);
    if (idx > 0) navigate(`/course/${courseId}/video/${allVids[idx - 1]._id}`);
  };

  if (loading) return <Spinner />;

  if (error) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)' }}>
      <div className="card" style={{ padding: 48, textAlign: 'center', maxWidth: 400 }}>
        <p style={{ fontSize: '2rem', marginBottom: 12 }}>🔒</p>
        <h2 style={{ fontFamily: 'Sora,sans-serif', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>Access Denied</h2>
        <p style={{ color: 'var(--text-muted)', fontFamily: 'Nunito,sans-serif', marginBottom: 24 }}>{error}</p>
        <button onClick={() => navigate('/dashboard')} className="btn-accent" style={{ padding: '10px 24px', border: 'none', cursor: 'pointer' }}>
          Back to Dashboard
        </button>
      </div>
    </div>
  );

  const sections = course?.courseContent || course?.sections || [];
  const allVids  = sections.flatMap(s => s.subSection || s.subSections || []);
  const currentVideo = allVids.find(v => v._id === videoId);
  const currentIdx   = allVids.findIndex(v => v._id === videoId);

  if (!currentVideo) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)' }}>
      <div style={{ textAlign: 'center' }}>
        <p style={{ color: 'var(--text-muted)', fontFamily: 'Nunito,sans-serif', marginBottom: 16 }}>Video not found in this course.</p>
        <button onClick={() => navigate('/dashboard')} className="btn-accent" style={{ padding: '10px 24px', border: 'none', cursor: 'pointer' }}>Dashboard</button>
      </div>
    </div>
  );

  return (
    <div style={{ background: 'var(--bg-base)', minHeight: 'calc(100vh - 64px)' }}>

      {/* Top bar */}
      <div style={{
        background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)',
        padding: '12px 24px', display: 'flex', alignItems: 'center', gap: 16,
      }}>
        <Link to="/dashboard/my-courses" style={{ color: 'var(--text-muted)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'Sora,sans-serif', fontWeight: 600, fontSize: '0.8rem' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
          My Courses
        </Link>
        <span style={{ color: 'var(--border)' }}>›</span>
        <p style={{ fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-primary)', flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {course?.courseName || course?.title}
        </p>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'Sora,sans-serif', flexShrink: 0 }}>
          {currentIdx + 1} / {allVids.length}
        </span>
      </div>

      {/* Main layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 0, height: 'calc(100vh - 64px - 57px)', overflow: 'hidden' }}>

        {/* Left: video + info */}
        <div style={{ overflowY: 'auto', padding: '24px 28px' }}>
          <VideoPlayer
            videoUrl={currentVideo.videoUrl}
            courseId={courseId}
            videoId={videoId}
            onComplete={() => { setIsComplete(true); setCompleted(p => [...p, videoId]); }}
          />

          {/* Video info */}
          <div style={{ marginTop: 20 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: 14 }}>
              <div>
                <h1 style={{ fontFamily: 'Sora,sans-serif', fontWeight: 800, fontSize: '1.3rem', color: 'var(--text-primary)', marginBottom: 6, letterSpacing: '-0.02em' }}>
                  {currentVideo.title}
                </h1>
                {currentVideo.timeDuration && (
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'Nunito,sans-serif' }}>
                    {Math.round(Number(currentVideo.timeDuration) / 60)} min
                  </p>
                )}
              </div>
              <button onClick={handleMarkComplete} disabled={isComplete || marking} style={{
                padding: '10px 20px', borderRadius: 10, border: 'none', cursor: isComplete ? 'default' : 'pointer', flexShrink: 0,
                background: isComplete ? 'rgba(16,185,129,0.12)' : 'var(--accent)',
                color: isComplete ? '#10b981' : 'white',
                fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '0.82rem',
                display: 'flex', alignItems: 'center', gap: 8,
                opacity: marking ? 0.7 : 1, transition: 'all 0.2s',
              }}>
                {isComplete
                  ? <><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg> Completed</>
                  : marking ? 'Saving…' : 'Mark Complete'
                }
              </button>
            </div>

            {currentVideo.description && (
              <div className="card" style={{ padding: '18px 20px' }}>
                <h3 style={{ fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-primary)', marginBottom: 10 }}>About this lecture</h3>
                <p style={{ fontFamily: 'Nunito,sans-serif', fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                  {currentVideo.description}
                </p>
              </div>
            )}

            {/* Prev / Next */}
            <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
              <button onClick={goPrev} disabled={currentIdx === 0} style={{
                flex: 1, padding: '11px', borderRadius: 10, border: '1px solid var(--border)',
                background: 'var(--bg-raised)', color: currentIdx === 0 ? 'var(--text-muted)' : 'var(--text-secondary)',
                cursor: currentIdx === 0 ? 'not-allowed' : 'pointer',
                fontFamily: 'Sora,sans-serif', fontWeight: 600, fontSize: '0.85rem',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
                Previous
              </button>
              <button onClick={goNext} disabled={currentIdx === allVids.length - 1} style={{
                flex: 1, padding: '11px', borderRadius: 10, border: 'none',
                background: currentIdx === allVids.length - 1 ? 'var(--bg-raised)' : 'var(--accent)',
                color: currentIdx === allVids.length - 1 ? 'var(--text-muted)' : 'white',
                cursor: currentIdx === allVids.length - 1 ? 'not-allowed' : 'pointer',
                fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: '0.85rem',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              }}>
                Next
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"/></svg>
              </button>
            </div>
          </div>
        </div>

        {/* Right: course content sidebar */}
        <div style={{ borderLeft: '1px solid var(--border)', overflowY: 'auto', padding: 16, background: 'var(--bg-base)' }}>
          <CourseContentSidebar
            course={course}
            currentVideoId={videoId}
            completedVideos={completedVideos}
          />
        </div>
      </div>
    </div>
  );
};

export default VideoPlayerPage;
