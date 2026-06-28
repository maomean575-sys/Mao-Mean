import React from 'react';
import { 
  FolderOpen, 
  Layers, 
  Globe, 
  Activity, 
  Music, 
  Sparkles, 
  Languages, 
  Download, 
  Chrome, 
  Settings,
  Flame,
  Loader2,
  Users
} from 'lucide-react';

interface ToolbarButtonsProps {
  onLoadVideoClick: () => void;
  onBatchLoadClick: () => void;
  selectedModel: string;
  onModelChange: (model: string) => void;
  onTranscribe: () => void;
  onVidToMp3: () => void;
  onDetectGender: () => void;
  onTranslate: () => void;
  onVideoDownloaderClick: () => void;
  onChromeManagerClick: () => void;
  onSettingsClick: () => void;
  
  isTranscribing: boolean;
  isTranslating: boolean;
  isExtractingMp3: boolean;
  isDetectingGender: boolean;
}

export default function ToolbarButtons({
  onLoadVideoClick,
  onBatchLoadClick,
  selectedModel,
  onModelChange,
  onTranscribe,
  onVidToMp3,
  onDetectGender,
  onTranslate,
  onVideoDownloaderClick,
  onChromeManagerClick,
  onSettingsClick,
  isTranscribing,
  isTranslating,
  isExtractingMp3,
  isDetectingGender
}: ToolbarButtonsProps) {
  return (
    <div className="w-full bg-[#1e222b] border-b border-gray-700 px-4 py-2.5 flex flex-wrap items-center gap-2 text-xs select-none">
      
      {/* 1. Load Video (Blue) */}
      <button
        id="btn-load-video"
        onClick={onLoadVideoClick}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-[#3b82f6] hover:bg-[#2563eb] active:scale-95 transition-all text-white font-semibold rounded"
      >
        <FolderOpen className="w-3.5 h-3.5" />
        Load Video
      </button>

      {/* 2. Batch Load (Purple) */}
      <button
        id="btn-batch-load"
        onClick={onBatchLoadClick}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-[#a855f7] hover:bg-[#9333ea] active:scale-95 transition-all text-white font-semibold rounded"
      >
        <Layers className="w-3.5 h-3.5" />
        Batch Load
      </button>

      {/* 3. Model Selector Dropdown */}
      <div id="model-selector-container" className="flex items-center bg-[#2a2f3a] text-white rounded border border-gray-600 px-2 py-0.5">
        <Globe className="w-3.5 h-3.5 text-blue-400 mr-1.5 animate-spin" style={{ animationDuration: '6s' }} />
        <select
          id="select-model"
          value={selectedModel}
          onChange={(e) => onModelChange(e.target.value)}
          className="bg-transparent text-[11px] font-bold text-white focus:outline-none py-1 cursor-pointer [&>option]:bg-[#1e222b] [&>option]:text-white"
        >
          <option value="Gemini 2.5 Flash">Gemini 2.5 Flash</option>
          <option value="Gemini 2.5 Pro">Gemini 2.5 Pro</option>
          <option value="Gemini 2.0 Flash-Lite">Gemini 2.0 Flash-Lite</option>
          <option value="Gemini 1.5 Pro">Gemini 1.5 Pro</option>
        </select>
      </div>

      {/* 4. Transcribe (Yellow) */}
      <button
        id="btn-transcribe"
        onClick={onTranscribe}
        disabled={isTranscribing}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-[#ffc107] hover:bg-[#e0aa00] disabled:bg-[#ffc107]/50 disabled:cursor-not-allowed active:scale-95 transition-all text-gray-950 font-bold rounded shadow-sm"
      >
        {isTranscribing ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Flame className="w-3.5 h-3.5 text-red-700" />
        )}
        Transcribe
      </button>

      {/* 5. Vid to MP3 (Purple) */}
      <button
        id="btn-vid-to-mp3"
        onClick={onVidToMp3}
        disabled={isExtractingMp3}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-[#a855f7] hover:bg-[#9333ea] active:scale-95 transition-all text-white font-semibold rounded shadow-sm"
      >
        {isExtractingMp3 ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Music className="w-3.5 h-3.5" />
        )}
        Vid to MP3
      </button>

      {/* 6. Detect Gender (Orange) */}
      <button
        id="btn-detect-gender"
        onClick={onDetectGender}
        disabled={isDetectingGender}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-[#f97316] hover:bg-[#ea580c] active:scale-95 transition-all text-white font-semibold rounded shadow-sm"
      >
        {isDetectingGender ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Users className="w-3.5 h-3.5" />
        )}
        Detect Gender
      </button>

      {/* 7. Translate (Blue) */}
      <button
        id="btn-translate"
        onClick={onTranslate}
        disabled={isTranslating}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-[#3b82f6] hover:bg-[#2563eb] active:scale-95 transition-all text-white font-semibold rounded shadow-sm"
      >
        {isTranslating ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Languages className="w-3.5 h-3.5" />
        )}
        Translate
      </button>

      {/* 8. Video Downloader (Green) */}
      <button
        id="btn-video-downloader"
        onClick={onVideoDownloaderClick}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-[#10b981] hover:bg-[#059669] active:scale-95 transition-all text-white font-semibold rounded shadow-sm"
      >
        <Download className="w-3.5 h-3.5" />
        Video Downloader
      </button>

      {/* 9. Chrome manager (Gray) */}
      <button
        id="btn-chrome-manager"
        onClick={onChromeManagerClick}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-[#4b5563] hover:bg-[#374151] active:scale-95 transition-all text-white font-semibold rounded shadow-sm"
      >
        <Chrome className="w-3.5 h-3.5" />
        Chrome manager
      </button>

      {/* 10. Settings (Gray) */}
      <button
        id="btn-settings"
        onClick={onSettingsClick}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-[#4b5563] hover:bg-[#374151] active:scale-95 transition-all text-white font-semibold rounded shadow-sm"
      >
        <Settings className="w-3.5 h-3.5" />
        Settings
      </button>
    </div>
  );
}
