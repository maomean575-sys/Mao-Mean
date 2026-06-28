import React, { useState } from 'react';
import { 
  FolderOpen, 
  Layers, 
  Cpu, 
  Mic, 
  Music, 
  Users, 
  Languages, 
  Download, 
  Chrome, 
  Settings2,
  AlertCircle
} from 'lucide-react';

interface ToolbarProps {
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

export default function Toolbar({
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
}: ToolbarProps) {
  return (
    <div className="w-full bg-[#1e222b] border-b border-gray-700 px-4 py-2.5 flex flex-col md:flex-row md:items-center justify-between gap-3 text-white">
      {/* Top Header Row / Window Info */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-500 inline-block"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-green-500 inline-block"></span>
          </div>
          <span className="text-xs text-white font-bold tracking-tight uppercase font-display ml-1">
            AI Video Dubber - Ultimate Edition <span className="text-[10px] bg-red-600 px-1 rounded ml-1 font-sans">PRO</span>
          </span>
        </div>
        <div className="h-4 w-[1px] bg-gray-700 hidden md:block"></div>
        <div className="flex items-center gap-1.5">
          <span className="text-xs bg-yellow-500/10 text-yellow-500 px-1.5 py-0.5 rounded font-mono font-medium text-[10px]">
            បង្កើតដោយ លោកគ្រូ ម៉ៅ មន
          </span>
        </div>
      </div>

      {/* Connection and Telemetry Indicators */}
      <div className="flex items-center gap-4 text-[10px] font-mono text-gray-400">
        <div className="flex items-center gap-3 bg-[#14171d] px-2.5 py-1 rounded border border-gray-700">
          <span>CPU: <span className="text-green-400 font-bold">12%</span></span>
          <span className="text-gray-700">|</span>
          <span>GPU: <span className="text-purple-400 font-bold">45%</span></span>
          <span className="text-gray-700">|</span>
          <span>RAM: <span className="text-blue-400 font-bold">3.2GB / 16GB</span></span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
          <span className="text-[10px] text-green-400 font-bold">READY</span>
        </div>
      </div>
    </div>
  );
}
