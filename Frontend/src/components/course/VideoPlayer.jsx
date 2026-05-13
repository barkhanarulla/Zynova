import React, { useState, useEffect } from 'react';
import progressService from '../../services/progressService';

const VideoPlayer = ({ courseId, videoId, videoUrl, onComplete }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  const handleTimeUpdate = async (e) => {
    const currentTime = e.target.currentTime;
    const videoDuration = e.target.duration;
    const newProgress = (currentTime / videoDuration) * 100;
    setProgress(newProgress);

    // Update progress to backend
    if (newProgress % 10 === 0) { // Update every 10%
      try {
        await progressService.updateVideoProgress(courseId, videoId, newProgress);
      } catch (error) {
        console.error('Failed to update progress:', error);
      }
    }
  };

  const handleEnded = async () => {
    try {
      await progressService.markVideoWatched(courseId, videoId);
      if (onComplete) onComplete();
    } catch (error) {
      console.error('Failed to mark video as watched:', error);
    }
  };

  const handleLoadedMetadata = (e) => {
    setDuration(e.target.duration);
  };

  const formatTime = (time) => {
    if (isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  return (
    <div className="bg-black rounded-lg overflow-hidden">
      <div className="relative bg-black aspect-video">
        <video
          src={videoUrl}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onTimeUpdate={handleTimeUpdate}
          onEnded={handleEnded}
          onLoadedMetadata={handleLoadedMetadata}
          controls
          className="w-full h-full"
        >
          Your browser does not support the video tag.
        </video>
      </div>

      {/* Progress Bar */}
      <div className="bg-gray-900 p-4">
        <div className="flex items-center justify-between text-white text-sm mb-2">
          <span>Progress</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="w-full bg-gray-700 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;