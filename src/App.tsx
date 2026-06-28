import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  HelpCircle, 
  Volume2, 
  AlertCircle, 
  Info,
  Layers,
  Flame,
  Globe,
  Download,
  Film,
  Loader2
} from 'lucide-react';

import { 
  SubtitleSegment, 
  BlurConfig, 
  TextOverlayConfig, 
  LogoConfig, 
  BurnSubtitleConfig
} from './types';

import { 
  SAMPLE_VIDEOS, 
  INITIAL_SUBTITLES, 
  VOICE_OPTIONS,
  SampleVideo
} from './data/samples';

import { 
  formatTime, 
  parseTimeToSeconds, 
  exportToSRT, 
  parseSRT, 
  speakText 
} from './utils/helpers';

import Toolbar from './components/Toolbar';
import ToolbarButtons from './components/ToolbarButtons';
import VideoPlayer from './components/VideoPlayer';
import SubtitleTable from './components/SubtitleTable';
import Timeline from './components/Timeline';
import EffectsPanel from './components/EffectsPanel';
import FooterActions from './components/FooterActions';
import SuiteModals from './components/SuiteModals';

export default function App() {
  // --- STATE DECLARATIONS ---
  
  // 1. Video Player States
  const [activeVideo, setActiveVideo] = useState<SampleVideo>(SAMPLE_VIDEOS[0]);
  const [videoUrl, setVideoUrl] = useState<string | null>(SAMPLE_VIDEOS[0].url);
  const [videoTitle, setVideoTitle] = useState<string>(SAMPLE_VIDEOS[0].title);
  const [duration, setDuration] = useState<number>(SAMPLE_VIDEOS[0].duration);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(0.8);

  // 2. Subtitles State
  const [subtitles, setSubtitles] = useState<SubtitleSegment[]>(INITIAL_SUBTITLES);
  const [activeSubtitleId, setActiveSubtitleId] = useState<string | null>('sub-1');
  const [playingRowId, setPlayingRowId] = useState<string | null>(null);

  // 3. Global Checkbox Options
  const [autoSyncSpeed, setAutoSyncSpeed] = useState<boolean>(true);
  const [lockSpeed, setLockSpeed] = useState<boolean>(true);
  const [autoDetectGender, setAutoDetectGender] = useState<boolean>(false);
  const [autoRemoveVocal, setAutoRemoveVocal] = useState<boolean>(true);

  // 4. Video Effects Configurations
  const [blurConfig, setBlurConfig] = useState<BlurConfig>({
    enabled: false,
    intensity: 10,
    x: 50,
    y: 50,
    w: 20,
    h: 20
  });

  const [textOverlayConfig, setTextOverlayConfig] = useState<TextOverlayConfig>({
    enabled: false,
    layer: 'Text 1',
    text: 'WELCOME TO DUBBER SUITE',
    font: 'Space Grotesk',
    size: 28,
    transition: 'Static',
    speed: 120,
    color: '#ffc107',
    bg: 'BG OFF',
    shadow: true
  });

  const [logoConfig, setLogoConfig] = useState<LogoConfig>({
    enabled: true,
    imageName: 'Mean_logo.png',
    layer: 'Logo 1',
    x: 82,
    y: 10,
    scale: 100,
    opacity: 100,
    removeGreen: false,
    loopReverse: true
  });

  const [burnSubtitleConfig, setBurnSubtitleConfig] = useState<BurnSubtitleConfig>({
    enabled: true,
    bgPercent: 30,
    aiPercent: 100,
    font: 'Noto Sans Khmer',
    size: 14,
    color: '#ffffff',
    bg: '#000000',
    textOpacity: 100,
    shadow: true
  });

  // 5. Timeline Zoom & Bulk Actions
  const [timelineZoom, setTimelineZoom] = useState<number>(4);
  const [selectedVoiceBulk, setSelectedVoiceBulk] = useState<string>('sreymom');
  const [echoIntensityBulk, setEchoIntensityBulk] = useState<number>(50);

  // 6. Navigation Modals & Global Notifications
  const [activeModal, setActiveModal] = useState<'load-preset' | 'batch-load' | 'downloader' | 'chrome' | 'settings' | null>(null);
  const [selectedModel, setSelectedModel] = useState<string>('Gemini 2.5 Flash');
  const [toastMessage, setToastMessage] = useState<string | null>('AI Video Dubber loaded successfully. Welcome!');
  
  // 7. Export Progress Thread
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<number>(0);
  const [exportType, setExportType] = useState<'MP3' | 'Video' | null>(null);

  // 8. Burn Subtitle States
  const [isBurning, setIsBurning] = useState<boolean>(false);
  const [burnProgress, setBurnProgress] = useState<number>(0);
  const [burnStatusText, setBurnStatusText] = useState<string>('');

  // --- ACTIONS & HANDLERS ---

  // Display helpful auto-dimming system notifications
  const showNotification = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  // 1. Playback controls
  const handlePlayToggle = () => {
    setIsPlaying(prev => !prev);
  };

  const handleStop = () => {
    setIsPlaying(false);
    setCurrentTime(0);
    showNotification('Playback stopped & rewinded to 00:00.');
  };

  const handleSeek = (time: number) => {
    setCurrentTime(time);
  };

  const handleVolumeChange = (vol: number) => {
    setVolume(vol);
  };

  // Video Load callback (e.g. from picker, downloader or presets)
  const handleVideoLoad = (url: string, title: string, customDuration: number) => {
    setVideoUrl(url);
    setVideoTitle(title);
    setDuration(customDuration);
    setIsPlaying(false);
    setCurrentTime(0);
    showNotification(`New video loaded successfully: "${title}" (${formatTime(customDuration)})`);
  };

  // 2. Subtitle Grid Modifiers
  const handleSubtitleChange = (id: string, updatedFields: Partial<SubtitleSegment>) => {
    setSubtitles(prev => prev.map(sub => {
      if (sub.id === id) {
        return { ...sub, ...updatedFields };
      }
      return sub;
    }));
  };

  const handleSubtitleSelect = (id: string) => {
    setActiveSubtitleId(id);
    // Seek video player to the start of this subtitle segment
    const sub = subtitles.find(s => s.id === id);
    if (sub) {
      const seconds = parseTimeToSeconds(sub.start);
      setCurrentTime(seconds);
    }
  };

  const handleAddRow = () => {
    const lastSub = subtitles[subtitles.length - 1];
    let newStart = "00:00.00";
    let newEnd = "00:02.00";
    
    if (lastSub) {
      const lastEndSec = parseTimeToSeconds(lastSub.end);
      newStart = formatTime(lastEndSec + 0.5);
      newEnd = formatTime(lastEndSec + 3.0);
    }

    const newSub: SubtitleSegment = {
      id: `sub-custom-${Date.now()}`,
      start: newStart,
      end: newEnd,
      text: 'ចុចទីនេះ ដើម្បីសរសេរអក្សរថ្មី (Click to edit text)',
      pitch: 1.0,
      speed: 1.0,
      vol: 0,
      voice: 'sreymom',
      eco: false
    };

    setSubtitles([...subtitles, newSub]);
    setActiveSubtitleId(newSub.id);
    showNotification('New subtitle segment appended to the timeline grid.');
  };

  const handleDeleteRow = (id: string) => {
    setSubtitles(prev => prev.filter(sub => sub.id !== id));
    if (activeSubtitleId === id) {
      setActiveSubtitleId(null);
    }
    showNotification('Selected subtitle segment removed.');
  };

  // Text-To-Speech Playback Row Handler
  const handlePlayRow = (id: string) => {
    const sub = subtitles.find(s => s.id === id);
    if (!sub) return;

    setPlayingRowId(id);
    
    speakText(
      sub.text,
      sub.voice,
      sub.pitch,
      sub.speed,
      sub.vol,
      () => {
        setPlayingRowId(id);
      },
      () => {
        setPlayingRowId(null);
      }
    );
  };

  const handleStopRow = () => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setPlayingRowId(null);
  };

  // 3. Toolbar operations

  // Auto AI Transcription Simulation
  const handleTranscribe = () => {
    setIsPlaying(false);
    showNotification('Connecting to Gemini 2.5 Flash container for automatic audio transcription...');
    
    // Create simulated transcription trigger
    setTimeout(() => {
      const generatedSubs: SubtitleSegment[] = [
        {
          id: 'gen-1',
          start: '00:00.50',
          end: '00:03.20',
          text: 'ជំរាបសួរទស្សនិកជនទាំងអស់គ្នា (Hello everyone)',
          pitch: 1.0,
          speed: 1.0,
          vol: 0,
          voice: 'sreymom',
          eco: false
        },
        {
          id: 'gen-2',
          start: '00:03.80',
          end: '00:07.50',
          text: 'ថ្ងៃនេះយើងនឹងបង្ហាញអំពីមុខងារពិសេសរបស់វីដេអូឌុបបឺរ (Today we showcase special features)',
          pitch: 0.9,
          speed: 1.1,
          vol: 1,
          voice: 'nara',
          eco: false
        },
        {
          id: 'gen-3',
          start: '00:08.00',
          end: '00:11.80',
          text: 'This system automatically synchronizes voices in real-time.',
          pitch: 1.1,
          speed: 1.0,
          vol: -1,
          voice: 'david',
          eco: true
        }
      ];
      setSubtitles(generatedSubs);
      setActiveSubtitleId('gen-1');
      showNotification('Gemini transcribe successful! Subtitle grid initialized with 3 segments.');
    }, 2000);
  };

  // Audio extraction
  const handleVidToMp3 = () => {
    showNotification('Extracting primary audio channel track from media container...');
    setTimeout(() => {
      const element = document.createElement("a");
      const file = new Blob(["Simulated extracted audio stream data binary contents."], {type: 'audio/mp3'});
      element.href = URL.createObjectURL(file);
      element.download = `${videoTitle.replace(/\.[^/.]+$/, "")}_extracted_audio.mp3`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
      showNotification('Audio extracted successfully! Mp3 file download triggered.');
    }, 1500);
  };

  // Gender classification
  const handleDetectGender = () => {
    showNotification('Running vocal format frequency analysis for gender detection...');
    setTimeout(() => {
      setSubtitles(prev => prev.map((sub, idx) => {
        // Mock classification
        const voiceAssignment = idx % 2 === 0 ? 'sreymom' : 'nara';
        return { ...sub, voice: voiceAssignment };
      }));
      showNotification('Gender detection complete: 2 Female segments, 1 Male segment matched!');
    }, 1200);
  };

  // AI Translate (Simulated Gemini Translation between Khmer & English)
  const handleTranslate = () => {
    showNotification(`Translating timeline segments using ${selectedModel}...`);
    setTimeout(() => {
      setSubtitles(prev => prev.map(sub => {
        let translatedText = sub.text;
        if (sub.text.includes('សូមស្វាគមន៍')) {
          translatedText = 'Welcome to the automated AI voice system';
        } else if (sub.text.includes('បច្ចេកវិទ្យា')) {
          translatedText = 'This new technology eases rapid video dubbing translation';
        } else if (sub.text.includes('This ultimate')) {
          translatedText = 'ឧបករណ៍បញ្ចូលសំឡេងចុងក្រោយនេះធ្វើឱ្យការចម្លងភ្លាមៗ។';
        } else if (sub.text.includes('សូមសាកល្បង')) {
          translatedText = 'Please try clicking the play button to hear simulated voices';
        } else {
          translatedText = `[AI Translated] ${sub.text}`;
        }
        return { ...sub, text: translatedText };
      }));
      showNotification('Gemini AI Subtitle translation completed successfully!');
    }, 1500);
  };

  // 4. Tools Sidebar Panel actions

  const handleAutoSync = () => {
    showNotification('Running auto-sync: Aligning timeline timestamps to eliminate speech overlaps...');
    setSubtitles(prev => prev.map((sub, idx) => {
      if (idx === 0) return { ...sub, start: "00:00.50", end: "00:03.00" };
      const prevSub = prev[idx - 1];
      const prevEndSec = parseTimeToSeconds(prevSub.end);
      const newStart = formatTime(prevEndSec + 0.4);
      const newEnd = formatTime(prevEndSec + 3.4);
      return { ...sub, start: newStart, end: newEnd };
    }));
    showNotification('Auto-Sync completed! Subtitles locked tightly into alignment.');
  };

  const handleAutoSpeed = () => {
    showNotification('Calibrating vocal rate factors: adjusting pitch/speed to fit segment boundaries...');
    setSubtitles(prev => prev.map(sub => {
      // Analyze length of text relative to segment time
      const durationSecs = parseTimeToSeconds(sub.end) - parseTimeToSeconds(sub.start);
      let calculatedSpeed = 1.0;
      if (sub.text.length > 50 && durationSecs < 3) {
        calculatedSpeed = 1.35; // speed up to fit
      } else if (sub.text.length < 15 && durationSecs > 4) {
        calculatedSpeed = 0.85; // slow down to stretch
      }
      return { ...sub, speed: calculatedSpeed };
    }));
    showNotification('Auto-Speed multipliers updated for clashing syllables.');
  };

  const handleVideoSync = () => {
    showNotification('Multiplexing frames: Synchronizing video speed factor with audio length...');
    showNotification('Video rate locked (1.00x). Frames synced to audio timestamps.');
  };

  const handleCutter = () => {
    showNotification('Cutter mode initialized: drag handles to slice audio waves.');
  };

  // 5. Timeline Panel actions

  const handleAlignToPlayhead = () => {
    if (!activeSubtitleId) {
      showNotification('Please select a subtitle segment block in the editor first.');
      return;
    }
    const currentFormatted = formatTime(currentTime);
    const sub = subtitles.find(s => s.id === activeSubtitleId);
    if (sub) {
      const prevStartSec = parseTimeToSeconds(sub.start);
      const prevEndSec = parseTimeToSeconds(sub.end);
      const lengthSecs = prevEndSec - prevStartSec;
      
      const newEndFormatted = formatTime(currentTime + lengthSecs);
      handleSubtitleChange(activeSubtitleId, {
        start: currentFormatted,
        end: newEndFormatted
      });
      showNotification(`Aligned segment start precisely to playhead: ${currentFormatted}`);
    }
  };

  const handleApplyVoiceToAll = () => {
    setSubtitles(prev => prev.map(sub => ({ ...sub, voice: selectedVoiceBulk })));
    showNotification(`Bulk update: All segments mapped to voice selector: "${selectedVoiceBulk}".`);
  };

  const handleEchoAllRows = () => {
    setSubtitles(prev => prev.map(sub => ({ ...sub, eco: true })));
    showNotification(`Bulk update: Echo Delay filter enabled across all segments.`);
  };

  // 6. Effects Panel actions
  const handleApplyEffects = () => {
    showNotification('Video filters successfully rendered and saved to the preview stream.');
  };

  // 7. Footer actions

  // Import parsed SRT rows
  const handleImportSRT = (srtContent: string) => {
    try {
      const parsed = parseSRT(srtContent);
      if (parsed.length === 0) {
        throw new Error('No valid SRT blocks identified.');
      }
      
      const formatted: SubtitleSegment[] = parsed.map((item, index) => ({
        id: `srt-${index}-${Date.now()}`,
        start: item.start,
        end: item.end,
        text: item.text,
        pitch: 1.0,
        speed: 1.0,
        vol: 0,
        voice: 'sreymom',
        eco: false
      }));

      setSubtitles(formatted);
      setActiveSubtitleId(formatted[0].id);
      showNotification(`Imported SRT successfully: ${formatted.length} segments loaded.`);
    } catch (err) {
      showNotification('Error parsing SRT: Please check file format.');
    }
  };

  // Export timing to SRT
  const handleExportSRT = () => {
    const srtStr = exportToSRT(subtitles);
    const element = document.createElement("a");
    const file = new Blob([srtStr], {type: 'text/srt'});
    element.href = URL.createObjectURL(file);
    element.download = `${videoTitle.replace(/\.[^/.]+$/, "")}_translated.srt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    showNotification('SRT file compiled successfully! Download triggered.');
  };

  // Global Export simulations (MP3 and Video with burn-in overlay)
  const handleExportMP3 = () => {
    setIsExporting(true);
    setExportProgress(0);
    setExportType('MP3');
    showNotification('Initiating master audio mixer encoding (Joint-Stereo, 320kbps)...');
  };

  const handleExportVideo = () => {
    setIsExporting(true);
    setExportProgress(0);
    setExportType('Video');
    showNotification('Initiating multiplexer pipeline: Compiling H.264 video with burned overlays...');
  };

  const handleCancelExport = () => {
    setIsExporting(false);
    setExportProgress(0);
    setExportType(null);
    showNotification('Active export encoding job aborted by user request.');
  };

  const handleCapCutLaunch = () => {
    showNotification('Draft timeline exported as CapCut Project XML file. Launching CapCut Suite...');
  };

  // Handle Tick progress thread for export
  useEffect(() => {
    let interval: any;
    if (isExporting) {
      interval = setInterval(() => {
        setExportProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setIsExporting(false);
            
            // Trigger automatic download
            const element = document.createElement("a");
            const dummyContent = `AI DUBBER ULTIMATE EXPORT DRAFT\nVideo Source: ${videoTitle}\nTimeline row count: ${subtitles.length}\nSelected Model: ${selectedModel}\nEffects applied: Blur=${blurConfig.enabled}, Text=${textOverlayConfig.enabled}, Logo=${logoConfig.enabled}`;
            const file = new Blob([dummyContent], {type: 'text/plain'});
            element.href = URL.createObjectURL(file);
            element.download = exportType === 'MP3' 
              ? `${videoTitle.replace(/\.[^/.]+$/, "")}_dubbed_master.mp3`
              : `${videoTitle.replace(/\.[^/.]+$/, "")}_dubbed_master.mp4`;
            
            document.body.appendChild(element);
            element.click();
            document.body.removeChild(element);

            showNotification(`Master ${exportType} production render completed! File downloaded.`);
            return 100;
          }
          return prev + 10;
        });
      }, 400);
    }
    return () => clearInterval(interval);
  }, [isExporting, exportType, videoTitle, subtitles, selectedModel, blurConfig, textOverlayConfig, logoConfig]);

  // Handle server-side FFmpeg burning and dubbing
  const handleDownloadBurnedVideo = async () => {
    if (isBurning) return;
    setIsBurning(true);
    setBurnProgress(10);
    setBurnStatusText('Initializing composition engine...');
    showNotification('Starting server-side video compilation...');

    try {
      const statusSteps = [
        { progress: 25, text: 'Downloading high-fidelity source video clip...' },
        { progress: 50, text: 'Generating Subtitle tables & ASS fonts...' },
        { progress: 75, text: 'Synthesizing voice tracks using Gemini AI...' },
        { progress: 90, text: 'Executing FFmpeg hardcode filters & amix...' },
        { progress: 98, text: 'Finalizing composition and container muxing...' }
      ];

      let stepIdx = 0;
      const progressInterval = setInterval(() => {
        if (stepIdx < statusSteps.length) {
          setBurnProgress(statusSteps[stepIdx].progress);
          setBurnStatusText(statusSteps[stepIdx].text);
          stepIdx++;
        } else {
          clearInterval(progressInterval);
        }
      }, 1500);

      const response = await fetch('/api/burn-subtitles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          videoUrl: videoUrl,
          subtitles: subtitles,
          burnSubtitleConfig: burnSubtitleConfig,
          blurConfig: blurConfig,
          textOverlayConfig: textOverlayConfig,
          logoConfig: logoConfig
        })
      });

      clearInterval(progressInterval);

      if (!response.ok) {
        throw new Error(`Server returned HTTP error: ${response.status}`);
      }

      setBurnProgress(100);
      setBurnStatusText('Download starting!');
      showNotification('Success! Burning completed. Downloading mixed MP4...');

      const blob = await response.blob();
      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `burned_${videoTitle.toLowerCase().replace(/\s+/g, '_') || 'video'}.mp4`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(downloadUrl);

    } catch (error: any) {
      console.error('Error burning subtitles:', error);
      showNotification(`Composition Error: ${error.message || 'Verification failed.'}`);
    } finally {
      setTimeout(() => {
        setIsBurning(false);
        setBurnProgress(0);
        setBurnStatusText('');
      }, 3000);
    }
  };

  return (
    <div className="min-h-screen bg-[#14171d] text-gray-100 flex flex-col justify-between font-sans text-xs antialiased pb-2">
      
      {/* 1. Global Header Info */}
      <Toolbar 
        onLoadVideoClick={() => setActiveModal('load-preset')}
        onBatchLoadClick={() => setActiveModal('batch-load')}
        selectedModel={selectedModel}
        onModelChange={(m) => {
          setSelectedModel(m);
          showNotification(`Switched AI inference model to: ${m}`);
        }}
        onTranscribe={handleTranscribe}
        onVidToMp3={handleVidToMp3}
        onDetectGender={handleDetectGender}
        onTranslate={handleTranslate}
        onVideoDownloaderClick={() => setActiveModal('downloader')}
        onChromeManagerClick={() => setActiveModal('chrome')}
        onSettingsClick={() => setActiveModal('settings')}
        isTranscribing={false}
        isTranslating={false}
        isExtractingMp3={false}
        isDetectingGender={false}
      />

      {/* 2. Color-Coded Toolbar Buttons */}
      <ToolbarButtons
        onLoadVideoClick={() => setActiveModal('load-preset')}
        onBatchLoadClick={() => setActiveModal('batch-load')}
        selectedModel={selectedModel}
        onModelChange={(m) => {
          setSelectedModel(m);
          showNotification(`Switched AI inference model to: ${m}`);
        }}
        onTranscribe={handleTranscribe}
        onVidToMp3={handleVidToMp3}
        onDetectGender={handleDetectGender}
        onTranslate={handleTranslate}
        onVideoDownloaderClick={() => setActiveModal('downloader')}
        onChromeManagerClick={() => setActiveModal('chrome')}
        onSettingsClick={() => setActiveModal('settings')}
        isTranscribing={false}
        isTranslating={false}
        isExtractingMp3={false}
        isDetectingGender={false}
      />

      {/* FLOATING SYSTEM NOTIFICATION TOAST */}
      {toastMessage && (
        <div id="app-notification-toast" className="fixed top-24 right-4 z-50 max-w-sm bg-blue-900 border border-blue-500/50 shadow-2xl p-3.5 rounded flex items-start gap-2.5 text-blue-100 animate-bounce">
          <Sparkles className="w-4 h-4 text-yellow-400 shrink-0 mt-0.5" />
          <div className="flex flex-col gap-0.5">
            <span className="text-[10px] uppercase font-bold text-blue-300 font-mono">System Broadcast</span>
            <span className="text-[11px] leading-relaxed">{toastMessage}</span>
          </div>
        </div>
      )}

      {/* 3. MAIN WORKSPACE ROW (Two Column Layout) */}
      <main className="flex-1 px-4 py-3 flex flex-col xl:flex-row gap-4">
        
        {/* LEFT COLUMN: 25% Width */}
        <div id="suite-left-column" className="w-full xl:w-[25%] flex flex-col gap-3 min-w-[320px]">
          <VideoPlayer
            videoUrl={videoUrl}
            videoTitle={videoTitle}
            duration={duration}
            currentTime={currentTime}
            isPlaying={isPlaying}
            volume={volume}
            subtitles={subtitles}
            activeSubtitleId={activeSubtitleId}
            
            blurConfig={blurConfig}
            textOverlayConfig={textOverlayConfig}
            logoConfig={logoConfig}
            burnSubtitleConfig={burnSubtitleConfig}

            onPlayToggle={handlePlayToggle}
            onStop={handleStop}
            onSeek={handleSeek}
            onVolumeChange={handleVolumeChange}
            onVideoLoad={handleVideoLoad}

            autoSyncSpeed={autoSyncSpeed}
            setAutoSyncSpeed={setAutoSyncSpeed}
            lockSpeed={lockSpeed}
            setLockSpeed={setLockSpeed}
            autoDetectGender={autoDetectGender}
            setAutoDetectGender={setAutoDetectGender}
            autoRemoveVocal={autoRemoveVocal}
            setAutoRemoveVocal={setAutoRemoveVocal}

            onAutoSync={handleAutoSync}
            onAutoSpeed={handleAutoSpeed}
            onVideoSync={handleVideoSync}
            onCutter={handleCutter}
          />
        </div>

        {/* RIGHT COLUMN: 75% Width */}
        <div id="suite-right-column" className="w-full xl:w-[75%] flex flex-col gap-4">
          
          {/* Upper Subtitle Editor Spreadsheet */}
          <SubtitleTable
            subtitles={subtitles}
            activeSubtitleId={activeSubtitleId}
            onSubtitleChange={handleSubtitleChange}
            onSubtitleSelect={handleSubtitleSelect}
            onPlayRow={handlePlayRow}
            onStopRow={handleStopRow}
            onDeleteRow={handleDeleteRow}
            onAddRow={handleAddRow}
            playingRowId={playingRowId}
          />

          {/* Burn-in Subtitles & Audio Mixing Engine Panel */}
          <div className="w-full bg-[#1e222b] border border-gray-700 rounded p-4 text-white flex flex-col sm:flex-row items-center justify-between gap-4 select-none shadow-md">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-yellow-500/10 rounded-lg border border-yellow-500/30 text-yellow-500">
                <Film className="w-5 h-5 animate-pulse" />
              </div>
              <div className="flex flex-col gap-0.5">
                <h4 className="text-[11px] font-bold text-gray-100 uppercase tracking-wider font-display flex items-center gap-1.5">
                  FFmpeg Burn-In & Audio Composition Engine
                  <span className="text-[8.5px] font-mono bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 px-1 rounded">PRO</span>
                </h4>
                <p className="text-[10px] text-gray-400">
                  Mixes high-fidelity Khmer AI voices, overlays active video settings, and hardcodes styled ASS subtitles.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:items-end gap-1.5 w-full sm:w-auto shrink-0">
              {isBurning ? (
                <div className="flex flex-col items-end gap-1 w-full sm:w-[260px]">
                  <div className="flex items-center gap-1.5 text-yellow-400 text-[10px] font-mono">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>{burnStatusText}</span>
                  </div>
                  <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden border border-gray-700">
                    <div 
                      className="bg-gradient-to-r from-yellow-500 to-amber-500 h-full transition-all duration-300"
                      style={{ width: `${burnProgress}%` }}
                    />
                  </div>
                </div>
              ) : (
                <button
                  id="btn-download-burned-video"
                  onClick={handleDownloadBurnedVideo}
                  disabled={subtitles.length === 0}
                  className="flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-400 hover:to-amber-400 text-gray-950 font-bold text-[10.5px] uppercase tracking-wider rounded border border-yellow-400 shadow-lg shadow-yellow-500/5 transition-all active:scale-[0.98] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed w-full sm:w-auto"
                >
                  <Download className="w-4 h-4" />
                  Download Burned-In Video
                </button>
              )}
            </div>
          </div>

          {/* Timeline Editor Workspace */}
          <Timeline
            subtitles={subtitles}
            currentTime={currentTime}
            duration={duration}
            activeSubtitleId={activeSubtitleId}
            onSubtitleSelect={handleSubtitleSelect}
            onSeek={handleSeek}
            onSubtitleChange={handleSubtitleChange}
            zoom={timelineZoom}
            setZoom={setTimelineZoom}
            selectedVoiceBulk={selectedVoiceBulk}
            setSelectedVoiceBulk={setSelectedVoiceBulk}
            echoIntensityBulk={echoIntensityBulk}
            setEchoIntensityBulk={setEchoIntensityBulk}
            
            onAlignToPlayhead={handleAlignToPlayhead}
            onApplyVoiceToAll={handleApplyVoiceToAll}
            onEchoAllRows={handleEchoAllRows}
          />

        </div>

      </main>

      {/* 4. BOTTOM CONFIGURATIONS PANEL */}
      <section className="px-4 py-1.5">
        <EffectsPanel
          blurConfig={blurConfig}
          setBlurConfig={setBlurConfig}
          textOverlayConfig={textOverlayConfig}
          setTextOverlayConfig={setTextOverlayConfig}
          logoConfig={logoConfig}
          setLogoConfig={setLogoConfig}
          burnSubtitleConfig={burnSubtitleConfig}
          setBurnSubtitleConfig={setBurnSubtitleConfig}
          onApplyEffects={handleApplyEffects}
        />
      </section>

      {/* 5. FOOTER ACTIONS DOCK */}
      <footer className="px-4 py-2 mt-2">
        <FooterActions
          onImportSRT={handleImportSRT}
          onExportSRT={handleExportSRT}
          onExportMP3={handleExportMP3}
          onExportVideo={handleExportVideo}
          onCancelExport={handleCancelExport}
          onCapCutLaunch={handleCapCutLaunch}
          isExporting={isExporting}
          exportProgress={exportProgress}
          videoUrl={videoUrl}
          subtitles={subtitles}
          burnSubtitleConfig={burnSubtitleConfig}
        />
      </footer>

      {/* MODALS LOADER */}
      <SuiteModals
        activeModal={activeModal}
        onClose={() => setActiveModal(null)}
        onSelectVideo={(vid) => handleVideoLoad(vid.url, vid.title, vid.duration)}
        onDownloadSubmit={(url, title) => handleVideoLoad(url, title, 15)}
        onAddSubtitles={(newSubs) => setSubtitles([...subtitles, ...newSubs])}
        selectedModel={selectedModel}
      />

    </div>
  );
}
