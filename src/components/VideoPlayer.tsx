import React, { useRef, useEffect, useState } from 'react';
import { Play, Square, Volume2, ShieldAlert, FileVideo, Cpu, Scissors, RefreshCw, Zap, Smartphone, Tv } from 'lucide-react';
import { BlurConfig, TextOverlayConfig, LogoConfig, BurnSubtitleConfig, SubtitleSegment } from '../types';
import { parseTimeToSeconds } from '../utils/helpers';

interface VideoPlayerProps {
  videoUrl: string | null;
  videoTitle: string;
  duration: number;
  currentTime: number;
  isPlaying: boolean;
  volume: number;
  subtitles: SubtitleSegment[];
  activeSubtitleId: string | null;
  
  // Effects configurations
  blurConfig: BlurConfig;
  textOverlayConfig: TextOverlayConfig;
  logoConfig: LogoConfig;
  burnSubtitleConfig: BurnSubtitleConfig;

  // Sidebar Tool Handlers & Checkbox States
  onPlayToggle: () => void;
  onStop: () => void;
  onSeek: (time: number) => void;
  onVolumeChange: (vol: number) => void;
  onVideoLoad: (url: string, title: string, duration: number) => void;

  autoSyncSpeed: boolean;
  setAutoSyncSpeed: (v: boolean) => void;
  lockSpeed: boolean;
  setLockSpeed: (v: boolean) => void;
  autoDetectGender: boolean;
  setAutoDetectGender: (v: boolean) => void;
  autoRemoveVocal: boolean;
  setAutoRemoveVocal: (v: boolean) => void;

  onAutoSync: () => void;
  onAutoSpeed: () => void;
  onVideoSync: () => void;
  onCutter: () => void;
}

export default function VideoPlayer({
  videoUrl,
  videoTitle,
  duration,
  currentTime,
  isPlaying,
  volume,
  subtitles,
  activeSubtitleId,
  
  blurConfig,
  textOverlayConfig,
  logoConfig,
  burnSubtitleConfig,

  onPlayToggle,
  onStop,
  onSeek,
  onVolumeChange,
  onVideoLoad,

  autoSyncSpeed,
  setAutoSyncSpeed,
  lockSpeed,
  setLockSpeed,
  autoDetectGender,
  setAutoDetectGender,
  autoRemoveVocal,
  setAutoRemoveVocal,

  onAutoSync,
  onAutoSpeed,
  onVideoSync,
  onCutter
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [internalCurrentTime, setInternalCurrentTime] = useState(0);

  // Layout View Mode (Portrait 9:16 Mockup matches the uploaded image perfectly)
  const [viewMode, setViewMode] = useState<'portrait' | 'landscape'>('portrait');
  const [objectFitMode, setObjectFitMode] = useState<'cover' | 'contain'>('contain');

  // Sync state with HTML5 Video
  useEffect(() => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.play().catch(() => {});
      } else {
        videoRef.current.pause();
      }
    }
  }, [isPlaying]);

  useEffect(() => {
    if (videoRef.current && Math.abs(videoRef.current.currentTime - currentTime) > 0.5) {
      videoRef.current.currentTime = currentTime;
    }
  }, [currentTime]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = volume;
    }
  }, [volume]);

  // Handle local time ticking
  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setInternalCurrentTime(videoRef.current.currentTime);
      onSeek(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      onVideoLoad(
        videoRef.current.src,
        videoTitle || 'Uploaded Video',
        videoRef.current.duration || 10
      );
    }
  };

  // Find currently active subtitle based on time (fallback to activeSubtitleId if set)
  const activeSubText = (() => {
    const timeToUse = videoRef.current ? videoRef.current.currentTime : currentTime;
    const matchingSub = subtitles.find(sub => {
      const start = parseTimeToSeconds(sub.start);
      const end = parseTimeToSeconds(sub.end);
      return timeToUse >= start && timeToUse <= end;
    });
    return matchingSub ? matchingSub.text : null;
  })();

  // Handle Drag & Drop File Loading
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('video/')) {
        const url = URL.createObjectURL(file);
        onVideoLoad(url, file.name, 10); // temporary duration, update on loaded metadata
      }
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const url = URL.createObjectURL(file);
      onVideoLoad(url, file.name, 10);
    }
  };

  // Format Helper
  const formatSeconds = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = Math.floor(totalSecs % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col gap-3 h-full">
      
      {/* 1. Header label with Toggle Mode */}
      <div className="flex items-center justify-between px-3 py-2 bg-[#1e222b] border border-gray-700 text-xs font-bold text-gray-200 rounded-t uppercase font-display tracking-tight select-none">
        <div className="flex items-center gap-1.5">
          <FileVideo className="w-4 h-4 text-blue-500" />
          <span>Preview</span>
          {videoUrl && (
            <span className="text-gray-400 font-mono text-[10px] truncate max-w-[100px] hidden sm:inline">
              ({videoTitle})
            </span>
          )}
        </div>

        {/* Dynamic Aspect Switcher */}
        <div className="flex items-center bg-gray-950 border border-gray-800 rounded p-0.5 gap-1">
          <button
            type="button"
            onClick={() => setViewMode('landscape')}
            className={`px-2 py-0.5 rounded text-[9px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
              viewMode === 'landscape'
                ? 'bg-blue-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-gray-800'
            }`}
            title="Widescreen Mode (16:9)"
          >
            <Tv className="w-3 h-3" />
            16:9
          </button>
          <button
            type="button"
            onClick={() => setViewMode('portrait')}
            className={`px-2 py-0.5 rounded text-[9px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
              viewMode === 'portrait'
                ? 'bg-blue-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-gray-800'
            }`}
            title="Vertical Mobile Mockup (9:16)"
          >
            <Smartphone className="w-3 h-3" />
            9:16
          </button>
        </div>
      </div>

      {/* 2. Video Screen Area (Conditional layout based on ViewMode) */}
      <div
        id="video-screen-container"
        ref={containerRef}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        className="w-full transition-all duration-300 select-none"
      >
        {viewMode === 'portrait' ? (
          /* PORTRAIT VIEW */
          <div 
            id="portrait-video-frame"
            className={`relative mx-auto w-full max-w-[320px] aspect-[9/16] bg-black border border-gray-700 rounded shadow-[0_15px_40px_rgba(0,0,0,0.6)] flex flex-col justify-between overflow-hidden group transition-all duration-300 ${
              dragActive ? 'border-dashed border-blue-500 bg-blue-500/10' : ''
            }`}
          >
            {/* Main view area */}
            <div className="flex-1 w-full relative overflow-hidden flex items-center justify-center bg-black">
              {videoUrl ? (
                <div className="relative w-full h-full">
                  <video
                    id="main-video-player"
                    ref={videoRef}
                    src={videoUrl}
                    className={`w-full h-full ${objectFitMode === 'cover' ? 'object-cover' : 'object-contain'}`}
                    onTimeUpdate={handleTimeUpdate}
                    onLoadedMetadata={handleLoadedMetadata}
                    onClick={onPlayToggle}
                    loop
                  />

                  {/* Crop Aspect Ratio Toggle Pill */}
                  <div className="absolute top-4 right-4 z-40 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <button
                      type="button"
                      onClick={() => setObjectFitMode(prev => prev === 'cover' ? 'contain' : 'cover')}
                      className="bg-black/70 hover:bg-black/90 border border-gray-700/60 text-[9px] font-bold text-gray-300 hover:text-white px-2 py-1 rounded-full flex items-center gap-1 transition-all cursor-pointer"
                    >
                      {objectFitMode === 'cover' ? 'Contain' : 'Stretch Fill'}
                    </button>
                  </div>

                  {/* --- EFFECT OVERLAY: BLUR --- */}
                  {blurConfig.enabled && (
                    <div 
                      id="blur-overlay-area"
                      className="absolute border border-red-500/50 pointer-events-none backdrop-blur-md z-10"
                      style={{
                        left: `${blurConfig.x}%`,
                        top: `${blurConfig.y}%`,
                        width: `${blurConfig.w}%`,
                        height: `${blurConfig.h}%`,
                        filter: `blur(${blurConfig.intensity}px)`
                      }}
                    />
                  )}

                  {/* --- EFFECT OVERLAY: LOGO --- */}
                  {logoConfig.enabled && (
                    <div 
                      id="logo-overlay-area"
                      className="absolute pointer-events-none z-20"
                      style={{
                        left: `${logoConfig.x}%`,
                        top: `${logoConfig.y}%`,
                        opacity: logoConfig.opacity / 100,
                        transform: `scale(${logoConfig.scale / 100})`,
                      }}
                    >
                      <div className="bg-purple-900/80 text-white font-mono font-bold text-xs px-2 py-1 rounded shadow flex items-center gap-1">
                        <span className="text-[9px] bg-yellow-500 text-black px-1 rounded">Logo</span>
                        {logoConfig.imageName || 'Mean_logo.png'}
                      </div>
                    </div>
                  )}

                  {/* --- EFFECT OVERLAY: TEXT OVERLAYS --- */}
                  {textOverlayConfig.enabled && textOverlayConfig.text && (
                    <div 
                      id="text-overlay-area"
                      className={`absolute pointer-events-none z-30 transition-all duration-500`}
                      style={{
                        top: '20%',
                        left: '10%',
                        right: '10%',
                        textAlign: 'center',
                      }}
                    >
                      <span
                        style={{
                          fontFamily: textOverlayConfig.font || 'sans-serif',
                          fontSize: `${textOverlayConfig.size || 24}px`,
                          color: textOverlayConfig.color || '#FFFFFF',
                          backgroundColor: textOverlayConfig.bg !== 'BG OFF' ? textOverlayConfig.bg : 'transparent',
                          padding: textOverlayConfig.bg !== 'BG OFF' ? '4px 12px' : '0',
                          borderRadius: '4px',
                          textShadow: textOverlayConfig.shadow ? '2px 2px 4px rgba(0,0,0,0.8)' : 'none',
                        }}
                        className="inline-block whitespace-pre-wrap font-bold max-w-full"
                      >
                        {textOverlayConfig.text}
                      </span>
                    </div>
                  )}

                  {/* --- EFFECT OVERLAY: BURN SUBTITLES --- */}
                  {burnSubtitleConfig.enabled && activeSubText && (
                    <div 
                      id="burn-subtitles-area"
                      className="absolute bottom-12 left-4 right-4 text-center z-40 pointer-events-none"
                    >
                      <span
                        style={{
                          fontFamily: burnSubtitleConfig.font || 'Noto Sans Khmer',
                          fontSize: `${burnSubtitleConfig.size || 14}px`,
                          color: burnSubtitleConfig.color || '#FFFFFF',
                          backgroundColor: `rgba(0, 0, 0, ${burnSubtitleConfig.bgPercent / 100})`,
                          padding: '3px 8px',
                          borderRadius: '3px',
                          opacity: burnSubtitleConfig.textOpacity / 100,
                          textShadow: burnSubtitleConfig.shadow ? '1px 1px 3px rgba(0,0,0,0.9)' : 'none'
                        }}
                        className="inline-block max-w-[90%] font-medium"
                      >
                        {activeSubText}
                      </span>
                    </div>
                  )}

                  {/* Default active subtitle display (even if burn subtitle config isn't customized) */}
                  {!burnSubtitleConfig.enabled && activeSubText && (
                    <div 
                      id="default-subtitles-area"
                      className="absolute bottom-10 left-4 right-4 text-center z-40 pointer-events-none"
                    >
                      <span className="bg-black/80 text-yellow-300 font-sans text-xs px-2.5 py-1 rounded shadow-lg border border-yellow-500/20 max-w-[85%] inline-block">
                        {activeSubText}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                /* Empty Droppable Screen Inside portrait frame */
                <div className="flex flex-col items-center gap-3 text-center px-4">
                  <div className="w-12 h-12 rounded-full bg-gray-800 flex items-center justify-center text-gray-500 group-hover:text-blue-500 transition-colors">
                    <FileVideo className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-200">No Video Loaded</p>
                    <p className="text-[10px] text-gray-500 mt-1 max-w-[180px]">
                      Drag and drop an MP4 here, or choose file below.
                    </p>
                  </div>
                  <label className="mt-2 px-2.5 py-1 bg-gray-850 hover:bg-gray-800 active:scale-95 text-[10px] font-semibold text-gray-300 rounded cursor-pointer transition-all border border-gray-700">
                    Choose File
                    <input 
                      id="video-file-picker"
                      type="file" 
                      accept="video/*" 
                      className="hidden" 
                      onChange={handleFileInputChange} 
                    />
                  </label>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* LANDSCAPE 16:9 VIEW */
          <div
            id="landscape-video-frame"
            className={`relative aspect-video w-full rounded bg-black border flex flex-col items-center justify-center overflow-hidden group select-none transition-all duration-300 ${
              dragActive ? 'border-dashed border-blue-500 bg-blue-500/10' : 'border-gray-700 hover:border-gray-600'
            }`}
          >
            {videoUrl ? (
              <div className="relative w-full h-full">
                <video
                  id="main-video-player"
                  ref={videoRef}
                  src={videoUrl}
                  className="w-full h-full object-contain"
                  onTimeUpdate={handleTimeUpdate}
                  onLoadedMetadata={handleLoadedMetadata}
                  onClick={onPlayToggle}
                  loop
                />

                {/* --- EFFECT OVERLAY: BLUR --- */}
                {blurConfig.enabled && (
                  <div 
                    id="blur-overlay-area"
                    className="absolute border border-red-500/50 pointer-events-none backdrop-blur-md z-10"
                    style={{
                      left: `${blurConfig.x}%`,
                      top: `${blurConfig.y}%`,
                      width: `${blurConfig.w}%`,
                      height: `${blurConfig.h}%`,
                      filter: `blur(${blurConfig.intensity}px)`
                    }}
                  />
                )}

                {/* --- EFFECT OVERLAY: LOGO --- */}
                {logoConfig.enabled && (
                  <div 
                    id="logo-overlay-area"
                    className="absolute pointer-events-none z-20"
                    style={{
                      left: `${logoConfig.x}%`,
                      top: `${logoConfig.y}%`,
                      opacity: logoConfig.opacity / 100,
                      transform: `scale(${logoConfig.scale / 100})`,
                    }}
                  >
                    <div className="bg-purple-900/80 text-white font-mono font-bold text-xs px-2 py-1 rounded shadow flex items-center gap-1">
                      <span className="text-[9px] bg-yellow-500 text-black px-1 rounded">Logo</span>
                      {logoConfig.imageName || 'Mean_logo.png'}
                    </div>
                  </div>
                )}

                {/* --- EFFECT OVERLAY: TEXT OVERLAYS --- */}
                {textOverlayConfig.enabled && textOverlayConfig.text && (
                  <div 
                    id="text-overlay-area"
                    className={`absolute pointer-events-none z-30 transition-all duration-500`}
                    style={{
                      top: '20%',
                      left: '10%',
                      right: '10%',
                      textAlign: 'center',
                    }}
                  >
                    <span
                      style={{
                        fontFamily: textOverlayConfig.font || 'sans-serif',
                        fontSize: `${textOverlayConfig.size || 24}px`,
                        color: textOverlayConfig.color || '#FFFFFF',
                        backgroundColor: textOverlayConfig.bg !== 'BG OFF' ? textOverlayConfig.bg : 'transparent',
                        padding: textOverlayConfig.bg !== 'BG OFF' ? '4px 12px' : '0',
                        borderRadius: '4px',
                        textShadow: textOverlayConfig.shadow ? '2px 2px 4px rgba(0,0,0,0.8)' : 'none',
                      }}
                      className="inline-block whitespace-pre-wrap font-bold max-w-full"
                    >
                      {textOverlayConfig.text}
                    </span>
                  </div>
                )}

                {/* --- EFFECT OVERLAY: BURN SUBTITLES --- */}
                {burnSubtitleConfig.enabled && activeSubText && (
                  <div 
                    id="burn-subtitles-area"
                    className="absolute bottom-6 left-4 right-4 text-center z-40 pointer-events-none"
                  >
                    <span
                      style={{
                        fontFamily: burnSubtitleConfig.font || 'Noto Sans Khmer',
                        fontSize: `${burnSubtitleConfig.size || 14}px`,
                        color: burnSubtitleConfig.color || '#FFFFFF',
                        backgroundColor: `rgba(0, 0, 0, ${burnSubtitleConfig.bgPercent / 100})`,
                        padding: '3px 8px',
                        borderRadius: '3px',
                        opacity: burnSubtitleConfig.textOpacity / 100,
                        textShadow: burnSubtitleConfig.shadow ? '1px 1px 3px rgba(0,0,0,0.9)' : 'none'
                      }}
                      className="inline-block max-w-[90%] font-medium"
                    >
                      {activeSubText}
                    </span>
                  </div>
                )}

                {/* Default active subtitle display (even if burn subtitle config isn't customized) */}
                {!burnSubtitleConfig.enabled && activeSubText && (
                  <div 
                    id="default-subtitles-area"
                    className="absolute bottom-4 left-4 right-4 text-center z-40 pointer-events-none"
                  >
                    <span className="bg-black/80 text-yellow-300 font-sans text-xs px-2.5 py-1 rounded shadow-lg border border-yellow-500/20 max-w-[85%] inline-block">
                      {activeSubText}
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 text-center px-4">
                <div className="w-12 h-12 rounded-full bg-gray-800 flex items-center justify-center text-gray-500 group-hover:text-blue-500 transition-colors">
                  <FileVideo className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-200">No Video Loaded</p>
                  <p className="text-[10px] text-gray-500 mt-1 max-w-[180px]">
                    Drag and drop an MP4 file here, or click to load a sample.
                  </p>
                </div>
                <label className="mt-2 px-2.5 py-1 bg-gray-800 hover:bg-gray-700 active:scale-95 text-[10px] font-semibold text-gray-300 rounded cursor-pointer transition-all">
                  Choose File
                  <input 
                    id="video-file-picker"
                    type="file" 
                    accept="video/*" 
                    className="hidden" 
                    onChange={handleFileInputChange} 
                  />
                </label>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 3. Controls Bar */}
      <div className="bg-[#1e222b] border border-gray-700 p-2.5 rounded flex items-center gap-2 select-none">
        {/* Play Button (Green) */}
        <button
          id="btn-player-play"
          onClick={onPlayToggle}
          className="flex items-center gap-1 px-3 py-1.5 bg-[#10b981] hover:bg-[#059669] text-white text-[11px] font-bold rounded cursor-pointer transition-colors"
        >
          <Play className="w-3 h-3 fill-current" />
          Play
        </button>

        {/* Stop Button (Red) */}
        <button
          id="btn-player-stop"
          onClick={onStop}
          className="flex items-center gap-1 px-3 py-1.5 bg-[#ef4444] hover:bg-[#dc2626] text-white text-[11px] font-bold rounded cursor-pointer transition-colors"
        >
          <Square className="w-3 h-3 fill-current" />
          Stop
        </button>

        {/* Time code display (00:00 / 00:00) */}
        <div id="player-time-display" className="text-[10px] font-mono text-gray-300 px-2 bg-[#14171d] rounded h-7 flex items-center border border-gray-700">
          {formatSeconds(currentTime)} / {formatSeconds(duration)}
        </div>

        {/* Volume Slider */}
        <div id="player-volume-container" className="flex items-center gap-1.5 ml-auto">
          <Volume2 className="w-3.5 h-3.5 text-gray-400" />
          <input
            id="player-volume-slider"
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={volume}
            onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
            className="w-16 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
        </div>
      </div>

      {/* 4. "Tools" Sidebar Panel */}
      <div className="bg-[#1e222b] border border-gray-700 p-3 rounded flex flex-col gap-2.5 select-none">
        <div className="flex items-center gap-1.5 text-gray-300 font-bold text-[10px] tracking-wider uppercase border-b border-gray-700 pb-1.5">
          <Cpu className="w-3.5 h-3.5 text-purple-400" />
          Tools Panel
        </div>

        {/* Grid of four specific tools */}
        <div className="grid grid-cols-2 gap-2">
          {/* Auto-Sync (Red) */}
          <button
            id="btn-tool-autosync"
            onClick={onAutoSync}
            className="flex items-center justify-center gap-1 px-2 py-1.5 bg-[#ef4444] hover:bg-[#dc2626] active:scale-95 transition-all text-white text-[10px] font-bold rounded cursor-pointer"
          >
            <RefreshCw className="w-3 h-3 animate-spin" style={{ animationDuration: '4s' }} />
            Auto-Sync
          </button>

          {/* Auto-Speed (Orange) */}
          <button
            id="btn-tool-autospeed"
            onClick={onAutoSpeed}
            className="flex items-center justify-center gap-1 px-2 py-1.5 bg-[#f97316] hover:bg-[#ea580c] active:scale-95 transition-all text-white text-[10px] font-bold rounded cursor-pointer"
          >
            <Zap className="w-3 h-3" />
            Auto-Speed
          </button>

          {/* Video Sync (Purple) */}
          <button
            id="btn-tool-videosync"
            onClick={onVideoSync}
            className="flex items-center justify-center gap-1 px-2 py-1.5 bg-[#a855f7] hover:bg-[#9333ea] active:scale-95 transition-all text-white text-[10px] font-bold rounded cursor-pointer"
          >
            <Cpu className="w-3 h-3" />
            Video Sync
          </button>

          {/* Cutter (Purple) */}
          <button
            id="btn-tool-cutter"
            onClick={onCutter}
            className="flex items-center justify-center gap-1 px-2 py-1.5 bg-[#a855f7] hover:bg-[#9333ea] active:scale-95 transition-all text-white text-[10px] font-bold rounded cursor-pointer"
          >
            <Scissors className="w-3 h-3" />
            Cutter
          </button>
        </div>

        {/* License: Lifetime watermark */}
        <div className="flex items-center justify-between text-[10px] font-mono text-gray-500 mt-1">
          <span>Software Key</span>
          <span className="text-[#00c9a7] font-semibold underline decoration-[#00c9a7]/30">
            ∞ License: Lifetime
          </span>
        </div>

        {/* Sidebar Checkbox options */}
        <div className="flex flex-col gap-2 mt-2 border-t border-gray-800 pt-2.5">
          {/* Option 1: Auto Sync Video Speed */}
          <label className="flex items-center gap-2 cursor-pointer group text-[10.5px]">
            <input
              id="chk-auto-sync-speed"
              type="checkbox"
              checked={autoSyncSpeed}
              onChange={(e) => setAutoSyncSpeed(e.target.checked)}
              className="w-3.5 h-3.5 border border-gray-600 bg-gray-900 rounded checked:bg-blue-500 focus:ring-0 cursor-pointer accent-blue-500"
            />
            <span className="text-orange-400 font-bold group-hover:text-orange-300">
              Auto Sync Video Speed
            </span>
          </label>

          {/* Option 2: Lock Speed (+25%) */}
          <label className="flex items-center gap-2 cursor-pointer group text-[10.5px]">
            <input
              id="chk-lock-speed"
              type="checkbox"
              checked={lockSpeed}
              onChange={(e) => setLockSpeed(e.target.checked)}
              className="w-3.5 h-3.5 border border-gray-600 bg-gray-900 rounded checked:bg-blue-500 focus:ring-0 cursor-pointer accent-blue-500"
            />
            <span className="text-blue-400 font-bold group-hover:text-blue-300">
              Lock Speed (+25%)
            </span>
          </label>

          {/* Option 3: Auto detect Gender */}
          <label className="flex items-center gap-2 cursor-pointer group text-[10.5px]">
            <input
              id="chk-auto-detect-gender"
              type="checkbox"
              checked={autoDetectGender}
              onChange={(e) => setAutoDetectGender(e.target.checked)}
              className="w-3.5 h-3.5 border border-gray-600 bg-gray-900 rounded checked:bg-blue-500 focus:ring-0 cursor-pointer accent-blue-500"
            />
            <span className="text-purple-400 font-semibold group-hover:text-purple-300">
              Auto detect Gender
            </span>
          </label>

          {/* Option 4: Auto remove Vocal */}
          <label className="flex items-center gap-2 cursor-pointer group text-[10.5px]">
            <input
              id="chk-auto-remove-vocal"
              type="checkbox"
              checked={autoRemoveVocal}
              onChange={(e) => setAutoRemoveVocal(e.target.checked)}
              className="w-3.5 h-3.5 border border-gray-600 bg-gray-900 rounded checked:bg-blue-500 focus:ring-0 cursor-pointer accent-blue-500"
            />
            <span className="text-blue-400 font-semibold group-hover:text-blue-300">
              Auto remove Vocal
            </span>
          </label>
        </div>
      </div>
    </div>
  );
}
