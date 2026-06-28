import React, { useRef, useEffect } from 'react';
import { AlignLeft, Check, Sparkles, Sliders, Play, Volume2, MoveHorizontal } from 'lucide-react';
import { SubtitleSegment, VoiceOption } from '../types';
import { VOICE_OPTIONS } from '../data/samples';
import { parseTimeToSeconds, formatTime } from '../utils/helpers';

interface TimelineProps {
  subtitles: SubtitleSegment[];
  currentTime: number;
  duration: number;
  activeSubtitleId: string | null;
  onSubtitleSelect: (id: string) => void;
  onSeek: (seconds: number) => void;
  onSubtitleChange: (id: string, updatedFields: Partial<SubtitleSegment>) => void;

  // Timeline-specific controls
  zoom: number;
  setZoom: (z: number) => void;
  selectedVoiceBulk: string;
  setSelectedVoiceBulk: (v: string) => void;
  echoIntensityBulk: number;
  setEchoIntensityBulk: (i: number) => void;

  onAlignToPlayhead: () => void;
  onApplyVoiceToAll: () => void;
  onEchoAllRows: () => void;
}

export default function Timeline({
  subtitles,
  currentTime,
  duration,
  activeSubtitleId,
  onSubtitleSelect,
  onSeek,
  onSubtitleChange,
  zoom,
  setZoom,
  selectedVoiceBulk,
  setSelectedVoiceBulk,
  echoIntensityBulk,
  setEchoIntensityBulk,
  onAlignToPlayhead,
  onApplyVoiceToAll,
  onEchoAllRows
}: TimelineProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Calculate widths based on zoom factor. Let's say zoom ranges from 1 to 10.
  // Base width for 1 second is e.g. 50px at zoom=1.
  const pixelsPerSecond = 20 * zoom;
  const timelineWidth = Math.max(pixelsPerSecond * (duration || 15), 600);

  // Seek on timeline container click
  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const scrollLeft = containerRef.current.scrollLeft;
    const clickX = e.clientX - rect.left + scrollLeft;
    const calculatedSecs = clickX / pixelsPerSecond;
    onSeek(Math.min(Math.max(0, calculatedSecs), duration));
  };

  // Convert timeline seconds to a position in pixels
  const getXPosition = (seconds: number) => {
    return seconds * pixelsPerSecond;
  };

  // Calculate playhead position
  const playheadX = getXPosition(currentTime);

  return (
    <div className="w-full bg-[#1e222b] border border-gray-700 rounded p-3 flex flex-col gap-3 text-white select-none">
      
      {/* 1. TIMELINE CONTROLS BAR */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#2a2f3a] px-3 py-2 rounded border border-gray-700 text-xs">
        
        {/* Left Section: Header & Zoom */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-bold text-gray-300">
            <span>⏱️ Timeline Editor (អូឌីយ៉ូ Timing)</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-gray-500 text-[10px]">Zoom:</span>
            <input
              id="timeline-zoom-slider"
              type="range"
              min="1"
              max="15"
              step="0.5"
              value={zoom}
              onChange={(e) => setZoom(parseFloat(e.target.value))}
              className="w-20 h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>
        </div>

        {/* Middle Section: Align & Voices Bulk */}
        <div className="flex flex-wrap items-center gap-2">
          {/* [Align to Playhead] (Green) */}
          <button
            id="btn-align-playhead"
            onClick={onAlignToPlayhead}
            className="flex items-center gap-1 px-3 py-1.5 bg-[#10b981] hover:bg-[#059669] active:scale-95 transition-all text-white font-bold rounded"
          >
            <AlignLeft className="w-3.5 h-3.5" />
            Align to Playhead
          </button>

          {/* Voice Dropdown */}
          <div className="flex items-center gap-1.5 pl-1">
            <span className="text-gray-400 text-[11px]">🎤 Voice:</span>
            <select
              id="select-voice-bulk"
              value={selectedVoiceBulk}
              onChange={(e) => setSelectedVoiceBulk(e.target.value)}
              className="bg-[#12141c] text-gray-200 border border-gray-700 text-[11px] py-1 px-1.5 rounded focus:outline-none focus:border-blue-500 cursor-pointer"
            >
              {VOICE_OPTIONS.map(v => (
                <option key={v.id} value={v.id}>
                  {v.flag} {v.name}
                </option>
              ))}
            </select>
          </div>

          {/* [Apply to All] (Purple) */}
          <button
            id="btn-apply-all-voices"
            onClick={onApplyVoiceToAll}
            className="flex items-center gap-1 px-3 py-1.5 bg-[#a855f7] hover:bg-[#9333ea] active:scale-95 transition-all text-white font-bold rounded"
          >
            <Check className="w-3.5 h-3.5" />
            Apply to All
          </button>
        </div>

        {/* Right Section: Echo */}
        <div className="flex items-center gap-2">
          <span className="text-gray-400 text-[11px]">🎵 Echo Intensity:</span>
          <input
            id="input-echo-intensity"
            type="number"
            min="0"
            max="100"
            value={echoIntensityBulk}
            onChange={(e) => setEchoIntensityBulk(Math.min(100, Math.max(0, parseInt(e.target.value, 10) || 0)))}
            className="w-12 bg-[#12141c] border border-gray-700 rounded text-center py-1 text-[11px] font-mono text-yellow-400 font-bold focus:outline-none"
          />
          <span className="text-gray-500 text-[10px] -ml-1">%</span>

          {/* [Echo All Rows] (Purple/Magenta) */}
          <button
            id="btn-echo-all-rows"
            onClick={onEchoAllRows}
            className="flex items-center gap-1 px-3 py-1.5 bg-[#9333ea] hover:bg-[#7e22ce] active:scale-95 transition-all text-white font-bold rounded shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Echo All Rows
          </button>
        </div>

      </div>

      {/* 2. CHANNELS / TIME-RULER WORKSPACE CONTAINER */}
      <div 
        id="timeline-scroller"
        ref={containerRef}
        className="w-full bg-[#14171d] rounded border border-gray-700 h-[190px] overflow-x-auto overflow-y-hidden relative custom-scrollbar select-none"
      >
        <div 
          className="relative h-full"
          style={{ width: `${timelineWidth}px` }}
          onClick={handleTimelineClick}
        >
          {/* TIME RULE / MARKERS */}
          <div className="absolute top-0 left-0 right-0 h-6 bg-[#1e222b] border-b border-gray-700 flex items-center z-10 pointer-events-none font-mono text-[9px] text-gray-400">
            {Array.from({ length: Math.ceil(duration || 15) + 1 }).map((_, i) => {
              const leftPos = getXPosition(i);
              return (
                <div 
                  key={i} 
                  className="absolute border-l border-gray-700 h-full flex flex-col justify-end pb-0.5"
                  style={{ left: `${leftPos}px` }}
                >
                  <span className="pl-1 text-gray-400 font-bold">
                    {i}s
                  </span>
                </div>
              );
            })}
          </div>

          {/* CHANNELS TRACKS SECTION */}
          <div className="absolute top-6 bottom-0 left-0 right-0 bg-[#14171d] flex flex-col justify-around py-2">
            
            {/* Ambient waveform grid lines */}
            <div className="absolute inset-0 grid grid-rows-4 pointer-events-none opacity-5">
              <div className="border-b border-white" />
              <div className="border-b border-white" />
              <div className="border-b border-white" />
              <div className="border-b border-white" />
            </div>

            {/* Subtitles Tracks Layout */}
            <div className="relative w-full h-full flex flex-col justify-center gap-2 px-1">
              {subtitles.map((sub, index) => {
                const sSec = parseTimeToSeconds(sub.start);
                const eSec = parseTimeToSeconds(sub.end);
                
                // Keep timestamps in bounds of duration
                const startX = getXPosition(sSec);
                const endX = getXPosition(eSec);
                const blockWidth = Math.max(endX - startX, 20); // minimum 20px
                
                const isSelected = sub.id === activeSubtitleId;
                const voiceObj = VOICE_OPTIONS.find(v => v.id === sub.voice);
                
                return (
                  <div
                    key={sub.id}
                    id={`timeline-block-${sub.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSubtitleSelect(sub.id);
                    }}
                    className={`absolute h-10 rounded border text-[10px] font-sans flex flex-col justify-between p-1.5 cursor-pointer transition-all ${
                      isSelected 
                        ? 'bg-blue-600/30 border-blue-400 text-blue-100 shadow-lg ring-1 ring-blue-500/20' 
                        : 'bg-gray-800/60 hover:bg-gray-800/80 border-gray-700 text-gray-300'
                    }`}
                    style={{
                      left: `${startX}px`,
                      width: `${blockWidth}px`,
                      top: `${index * 44 + 4}px`
                    }}
                    title={`${sub.text} (${sub.start} - ${sub.end})`}
                  >
                    {/* Subtitle label info */}
                    <div className="flex items-center justify-between w-full font-mono text-[9px] gap-1 overflow-hidden">
                      <span className="font-bold truncate max-w-[65%] text-gray-200">
                        {sub.text}
                      </span>
                      <span className="text-[8px] bg-black/40 px-1 py-0.2 rounded text-orange-400 shrink-0 font-bold">
                        {voiceObj?.flag} {sub.voice}
                      </span>
                    </div>

                    {/* Styled Audio Waveform Simulator */}
                    <div className="flex items-center gap-0.5 h-3 overflow-hidden pointer-events-none opacity-60">
                      {Array.from({ length: Math.max(5, Math.floor(blockWidth / 5)) }).map((_, waveIdx) => {
                        // Generate a pseudo-random bar height for realistic waveform look
                        const heightPercent = Math.sin((waveIdx + index) * 0.9) * 40 + 60;
                        const barColor = isSelected ? 'bg-cyan-400' : sub.eco ? 'bg-yellow-400' : 'bg-[#00c9a7]';
                        return (
                          <div
                            key={waveIdx}
                            className={`w-0.5 rounded-full ${barColor}`}
                            style={{ height: `${heightPercent}%` }}
                          />
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

          </div>

          {/* ACTIVE PLAYHEAD VERTICAL LINE */}
          <div 
            id="timeline-playhead"
            className="absolute top-0 bottom-0 w-[2px] bg-red-500 z-20 pointer-events-none"
            style={{ left: `${playheadX}px` }}
          >
            {/* Playhead Flag Handle */}
            <div className="absolute top-0 -left-1.5 w-4 h-4 bg-red-500 rounded-b-sm border border-red-400 flex items-center justify-center shadow">
              <span className="text-[7px] font-bold text-white leading-none">▼</span>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
