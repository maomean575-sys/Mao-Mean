import React, { useRef, useState } from 'react';
import { FileUp, FileDown, Film, Radio, Ban, Scissors, ExternalLink, Loader2 } from 'lucide-react';
import { burnSubtitlesInBrowser } from '../data/ffmpegUtils';
import { exportToSRT } from '../utils/helpers';

interface FooterActionsProps {
  onImportSRT: (content: string) => void;
  onExportSRT: () => void;
  onExportMP3: () => void;
  onExportVideo: () => void;
  onCancelExport: () => void;
  onCapCutLaunch: () => void;
  isExporting: boolean;
  exportProgress: number;
  videoUrl?: string;
  subtitles?: any[];
  burnSubtitleConfig?: any;
}

export default function FooterActions({
  onImportSRT,
  onExportSRT,
  onExportMP3,
  onExportVideo,
  onCancelExport,
  onCapCutLaunch,
  isExporting,
  exportProgress,
  videoUrl,
  subtitles,
  burnSubtitleConfig
}: FooterActionsProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Local compilation/wasm states
  const [isCompiling, setIsCompiling] = useState(false);
  const [compileProgress, setCompileProgress] = useState(0);
  const [compileStatus, setCompileStatus] = useState("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          onImportSRT(event.target.result as string);
        }
      };
      reader.readAsText(file);
    }
  };

  const triggerFilePicker = () => {
    fileInputRef.current?.click();
  };

  // Local client-side WebAssembly video compiler
  const handleExportVideoClick = async () => {
    if (!videoUrl) {
      alert("Please load or select a video first!");
      return;
    }
    if (!subtitles || subtitles.length === 0) {
      alert("No subtitles available to burn! Please write or import some segments first.");
      return;
    }

    try {
      setIsCompiling(true);
      setCompileProgress(10);
      setCompileStatus("Initializing FFmpeg WebAssembly...");

      // 1. Convert current subtitle track to SRT
      const srtText = exportToSRT(subtitles);

      // 2. Resolve the video file by fetching its URL (works seamlessly for local blobs and presets)
      setCompileStatus("Preparing local video file...");
      setCompileProgress(25);
      const response = await fetch(videoUrl);
      const blob = await response.blob();
      const videoFile = new File([blob], "input_video.mp4", { type: blob.type || "video/mp4" });

      setCompileStatus("Loading WASM libraries (may take a moment on first run)...");
      setCompileProgress(40);

      // 3. Perform in-browser ffmpeg subtitle burning
      const selectedFont = burnSubtitleConfig?.font || "Kantumruy Pro";
      const outputBlob = await burnSubtitlesInBrowser(
        videoFile,
        srtText,
        selectedFont,
        (progress) => {
          setCompileProgress(Math.min(95, 40 + Math.round(progress * 0.55)));
          setCompileStatus(`Burning Khmer subtitles locally: ${progress}%`);
        }
      );

      setCompileProgress(100);
      setCompileStatus("Render complete! Initializing download stream...");

      // 4. Download output file directly from local browser memory
      const downloadUrl = URL.createObjectURL(outputBlob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `burned_${Date.now()}.mp4`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(downloadUrl);

    } catch (err: any) {
      console.error("Local compile failed, falling back to server compile:", err);
      // Fallback gracefully to default cloud multiplexer workflow if browser WASM fails
      onExportVideo();
    } finally {
      setTimeout(() => {
        setIsCompiling(false);
        setCompileProgress(0);
        setCompileStatus("");
      }, 2000);
    }
  };

  return (
    <div className="w-full bg-[#1e222b] border-t border-gray-700 px-4 py-3 flex flex-col md:flex-row items-center justify-between gap-3 text-white select-none rounded-b shadow-md">
      
      {/* Hidden file input for SRT import */}
      <input
        ref={fileInputRef}
        id="srt-file-picker"
        type="file"
        accept=".srt"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* LEFT-ALIGNED ACTIONS: Import SRT (Purple), Export SRT (Green) */}
      <div className="flex items-center gap-2">
        <button
          id="btn-import-srt"
          onClick={triggerFilePicker}
          disabled={isCompiling || isExporting}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#9333ea] hover:bg-[#7e22ce] active:scale-95 transition-all text-xs text-white font-bold rounded shadow cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          title="Upload or import an .srt subtitle file"
        >
          <FileUp className="w-4 h-4" />
          Import SRT
        </button>

        <button
          id="btn-export-srt"
          onClick={onExportSRT}
          disabled={isCompiling || isExporting}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#10b981] hover:bg-[#059669] active:scale-95 transition-all text-xs text-white font-bold rounded shadow cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          title="Download current timing segments as standard .srt"
        >
          <FileDown className="w-4 h-4" />
          Export SRT
        </button>
      </div>

      {/* MIDDLE CONTAINER FOR COMPILING PROGRESS */}
      {(isCompiling || isExporting) && (
        <div id="export-progress-banner" className="flex-1 max-w-sm px-3 py-1.5 bg-gray-950 rounded border border-gray-800 flex flex-col gap-1 mx-4">
          <div className="flex justify-between text-[9px] font-mono text-gray-400">
            <span className="flex items-center gap-1">
              <Loader2 className="w-3 h-3 animate-spin text-green-400" />
              {isCompiling ? compileStatus : "Encoding Multiplexer"}
            </span>
            <span className="text-green-400 font-bold">{isCompiling ? compileProgress : exportProgress}%</span>
          </div>
          <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-gradient-to-r from-green-500 to-emerald-400 h-full rounded-full transition-all duration-300"
              style={{ width: `${isCompiling ? compileProgress : exportProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* RIGHT-ALIGNED ACTIONS: Export MP3, Export Video, Cancel Export, CapCut */}
      <div className="flex flex-wrap items-center gap-2">
        
        {/* Export MP3 (Orange) */}
        <button
          id="btn-export-mp3"
          onClick={onExportMP3}
          disabled={isExporting || isCompiling}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#f97316] hover:bg-[#ea580c] disabled:opacity-40 active:scale-95 transition-all text-xs text-white font-bold rounded shadow cursor-pointer disabled:cursor-not-allowed"
          title="Render synthesized timeline voices to single MP3 track"
        >
          <Radio className="w-4 h-4" />
          Export MP3
        </button>

        {/* Export Video (Green) - Connected to burnSubtitlesInBrowser */}
        <button
          id="btn-export-video"
          onClick={handleExportVideoClick}
          disabled={isExporting || isCompiling}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#10b981] hover:bg-[#059669] disabled:opacity-40 active:scale-95 transition-all text-xs text-white font-bold rounded shadow cursor-pointer disabled:cursor-not-allowed"
          title="Burn subtitles and compile video directly in your browser using local WebAssembly"
        >
          <Film className="w-4 h-4" />
          Export Video
        </button>

        {/* Cancel Export (Red) */}
        <button
          id="btn-cancel-export"
          onClick={onCancelExport}
          disabled={!isExporting && !isCompiling}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#ef4444] hover:bg-[#dc2626] disabled:opacity-30 disabled:cursor-not-allowed active:scale-95 transition-all text-xs text-white font-bold rounded shadow cursor-pointer"
          title="Abort active encoding process"
        >
          <Ban className="w-4 h-4" />
          Cancel Export
        </button>

        {/* CapCut (Purple) */}
        <button
          id="btn-launch-capcut"
          onClick={onCapCutLaunch}
          disabled={isCompiling || isExporting}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#a855f7] hover:bg-[#9333ea] active:scale-95 transition-all text-xs text-white font-bold rounded shadow cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          title="Send draft timeline directly to CapCut Suite"
        >
          <ExternalLink className="w-4 h-4" />
          CapCut
        </button>

      </div>
    </div>
  );
}
