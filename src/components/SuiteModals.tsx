import React, { useState } from 'react';
import { 
  X, 
  Settings2, 
  Download, 
  Layers, 
  Chrome, 
  Globe, 
  Check, 
  Plus, 
  Trash2, 
  Sparkles, 
  Play, 
  Cpu, 
  FileVideo,
  Info
} from 'lucide-react';
import { SAMPLE_VIDEOS, SampleVideo } from '../data/samples';

interface SuiteModalsProps {
  activeModal: 'load-preset' | 'batch-load' | 'downloader' | 'chrome' | 'settings' | 'translation-report' | null;
  onClose: () => void;
  onSelectVideo: (video: SampleVideo) => void;
  onDownloadSubmit: (url: string, title: string) => void;
  onAddSubtitles: (newSubs: any[]) => void;
  selectedModel: string;
}

export default function SuiteModals({
  activeModal,
  onClose,
  onSelectVideo,
  onDownloadSubmit,
  onAddSubtitles,
  selectedModel
}: SuiteModalsProps) {
  if (!activeModal) return null;

  // State for Video Downloader
  const [downloadUrl, setDownloadUrl] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState('');

  // State for Batch Load Queue
  const [batchFiles, setBatchFiles] = useState<Array<{ name: string; size: string; status: 'pending' | 'success' }>>([
    { name: 'vlog_draft_01.mp4', size: '14.2 MB', status: 'pending' },
    { name: 'cooking_interview.mp4', size: '48.9 MB', status: 'pending' },
    { name: 'tech_unboxing_review.mov', size: '124.5 MB', status: 'pending' }
  ]);
  const [isProcessingBatch, setIsProcessingBatch] = useState(false);

  // State for Chrome Manager
  const [chromeProfiles, setChromeProfiles] = useState([
    { id: 'p-1', name: 'Scraper Profile A (Chromium)', port: '9222', active: true },
    { id: 'p-2', name: 'Automation Profile B (Firefox)', port: '9223', active: false }
  ]);

  // State for Settings
  const [apiKey, setApiKey] = useState('********************************');
  const [sampleRate, setSampleRate] = useState('48000 Hz');
  const [autoSave, setAutoSave] = useState(true);

  // Downloader Handler
  const handleDownloaderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!downloadUrl) return;
    setDownloading(true);
    setDownloadStatus('Fetching video source stream metadata...');
    setTimeout(() => {
      setDownloadStatus('Downloading container segments (720p H.264)...');
      setTimeout(() => {
        setDownloading(false);
        const derivedTitle = downloadUrl.split('/').pop()?.split('?')[0] || 'Downloaded_Source.mp4';
        onDownloadSubmit('https://assets.mixkit.co/videos/preview/mixkit-stars-in-space-background-1611-large.mp4', derivedTitle);
        onClose();
        setDownloadUrl('');
      }, 1500);
    }, 1000);
  };

  // Batch Processor
  const startBatchProcess = () => {
    setIsProcessingBatch(true);
    let index = 0;
    const interval = setInterval(() => {
      if (index < batchFiles.length) {
        setBatchFiles(prev => {
          const next = [...prev];
          next[index].status = 'success';
          return next;
        });
        index++;
      } else {
        clearInterval(interval);
        setIsProcessingBatch(false);
        alert('All batch video tracks analyzed & loaded into system buffer!');
        onClose();
      }
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 select-none font-sans">
      <div className="relative w-full max-w-lg bg-[#1b1e25] border border-[#2e3440] rounded-lg shadow-2xl overflow-hidden text-gray-200">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#151921] border-b border-[#2e3440]">
          <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider text-gray-300">
            {activeModal === 'load-preset' && <FileVideo className="w-4 h-4 text-blue-500" />}
            {activeModal === 'batch-load' && <Layers className="w-4 h-4 text-purple-500" />}
            {activeModal === 'downloader' && <Download className="w-4 h-4 text-green-500" />}
            {activeModal === 'chrome' && <Chrome className="w-4 h-4 text-gray-400" />}
            {activeModal === 'settings' && <Settings2 className="w-4 h-4 text-yellow-500" />}
            <span>
              {activeModal === 'load-preset' && 'Load High-Quality Sample Video'}
              {activeModal === 'batch-load' && 'Batch Load Subtitle Queues'}
              {activeModal === 'downloader' && 'AI Video Downloader'}
              {activeModal === 'chrome' && 'Headless Chrome Profiles Manager'}
              {activeModal === 'settings' && 'Global Dubbing Suite Settings'}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 text-xs">
          
          {/* ================= LOAD PRESET VIDEO ================= */}
          {activeModal === 'load-preset' && (
            <div className="flex flex-col gap-3">
              <p className="text-gray-400 mb-1 leading-relaxed">
                Select a high-fidelity video preset or upload a local file from your device. Each video initializes the horizontal timeline workspace.
              </p>

              {/* Local File Upload Picker Area */}
              <div className="border border-dashed border-gray-700 hover:border-blue-500 rounded-lg p-5 bg-gray-900/40 flex flex-col items-center justify-center text-center gap-2 group transition-colors relative">
                <FileVideo className="w-9 h-9 text-blue-500 group-hover:scale-110 transition-transform duration-300" />
                <div className="flex flex-col">
                  <span className="font-bold text-gray-200 text-xs">Load Local Video File</span>
                  <span className="text-[10px] text-gray-500 mt-0.5">MP4, WebM, or MOV files from your computer</span>
                </div>
                <label className="mt-1 px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded text-[10px] cursor-pointer transition-colors inline-flex items-center gap-1">
                  <Plus className="w-3.5 h-3.5" />
                  Browse Files
                  <input
                    type="file"
                    accept="video/*"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        const file = e.target.files[0];
                        const url = URL.createObjectURL(file);
                        onSelectVideo({
                          id: `local-${Date.now()}`,
                          title: file.name,
                          url: url,
                          duration: 15, // fallback duration, will update when video loads metadata
                          description: 'Local video file loaded from device'
                        });
                        onClose();
                      }
                    }}
                  />
                </label>
              </div>

              <div className="flex items-center gap-2 my-1 text-gray-600">
                <div className="h-[1px] flex-1 bg-gray-800"></div>
                <span className="text-[9px] uppercase font-bold tracking-wider font-mono">Or Choose From High-Quality Presets</span>
                <div className="h-[1px] flex-1 bg-gray-800"></div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[200px] overflow-y-auto pr-1">
                {SAMPLE_VIDEOS.map((vid) => (
                  <button
                    key={vid.id}
                    onClick={() => {
                      onSelectVideo(vid);
                      onClose();
                    }}
                    className="flex flex-col items-start text-left p-3 rounded bg-gray-800/40 hover:bg-blue-950/20 hover:border-blue-500 border border-transparent transition-all cursor-pointer"
                  >
                    <span className="font-bold text-gray-200 text-xs flex items-center gap-1">
                      📹 {vid.title}
                    </span>
                    <span className="text-[10px] text-gray-500 mt-1 font-mono">
                      Duration: {vid.duration}s
                    </span>
                    <p className="text-[10px] text-gray-400 mt-1.5 leading-snug">
                      {vid.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ================= BATCH LOAD QUEUE ================= */}
          {activeModal === 'batch-load' && (
            <div className="flex flex-col gap-3">
              <p className="text-gray-400">
                Process multiple video or subtitle timelines concurrently. Subtitles are parsed by our AI translation scheduler.
              </p>
              
              <div className="bg-[#12141a] rounded border border-gray-800 divide-y divide-gray-800 p-1">
                {batchFiles.map((file, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2">
                    <div className="flex flex-col">
                      <span className="font-semibold text-gray-300">{file.name}</span>
                      <span className="text-[9px] text-gray-500 font-mono">{file.size}</span>
                    </div>
                    <div>
                      {file.status === 'success' ? (
                        <span className="text-[9px] bg-green-950/40 border border-green-800/30 text-green-400 px-2 py-0.5 rounded font-mono">
                          ● Dubbed
                        </span>
                      ) : (
                        <span className="text-[9px] bg-yellow-950/40 border border-yellow-800/30 text-yellow-500 px-2 py-0.5 rounded font-mono">
                          ● Queued
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center mt-2 pt-2 border-t border-gray-800">
                <button
                  onClick={() => {
                    setBatchFiles([...batchFiles, {
                      name: `custom_track_${batchFiles.length + 1}.mp4`,
                      size: '22.4 MB',
                      status: 'pending'
                    }]);
                  }}
                  className="px-2 py-1 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded cursor-pointer transition-all"
                >
                  + Add File to Queue
                </button>
                <button
                  onClick={startBatchProcess}
                  disabled={isProcessingBatch}
                  className="px-3 py-1 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded cursor-pointer transition-all flex items-center gap-1.5"
                >
                  {isProcessingBatch ? 'Processing Dubs...' : 'Start Batch Dubbing'}
                </button>
              </div>
            </div>
          )}

          {/* ================= VIDEO DOWNLOADER ================= */}
          {activeModal === 'downloader' && (
            <form onSubmit={handleDownloaderSubmit} className="flex flex-col gap-3">
              <p className="text-gray-400">
                Directly scrape and import video frames and audio streams from media urls (YouTube, Vimeo, or Facebook).
              </p>
              
              <div className="flex flex-col gap-1.5 mt-1">
                <label className="text-[10px] text-gray-500 font-mono">Video Link / URL</label>
                <input
                  type="text"
                  required
                  value={downloadUrl}
                  onChange={(e) => setDownloadUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full bg-[#12141a] border border-gray-700 rounded px-2.5 py-1.5 text-gray-200 font-mono placeholder-gray-700 focus:outline-none focus:border-green-500"
                />
              </div>

              {downloading ? (
                <div className="my-2 p-2.5 bg-green-950/20 border border-green-800/20 text-green-400 rounded flex items-center gap-2 font-mono">
                  <span className="w-2.5 h-2.5 rounded-full bg-green-400 animate-ping" />
                  <span>{downloadStatus}</span>
                </div>
              ) : (
                <button
                  type="submit"
                  className="w-full py-2 bg-green-600 hover:bg-green-500 text-white font-bold rounded cursor-pointer transition-all flex items-center justify-center gap-1.5 mt-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  Fetch & Load Video
                </button>
              )}
            </form>
          )}

          {/* ================= CHROME MANAGER ================= */}
          {activeModal === 'chrome' && (
            <div className="flex flex-col gap-3">
              <p className="text-gray-400 leading-relaxed">
                Configure headless Chrome container profile routes for automating translation streams and scraping media sources.
              </p>
              
              <div className="flex flex-col gap-2 mt-1">
                {chromeProfiles.map((p) => (
                  <div key={p.id} className="flex items-center justify-between p-2 bg-[#12141a] border border-gray-800 rounded">
                    <div className="flex flex-col">
                      <span className="font-bold text-gray-300">{p.name}</span>
                      <span className="text-[9px] text-gray-500 font-mono">Debugging Port: {p.port}</span>
                    </div>
                    <button
                      onClick={() => {
                        setChromeProfiles(chromeProfiles.map(item => ({
                          ...item,
                          active: item.id === p.id
                        })));
                      }}
                      className={`px-2.5 py-1 text-[10px] font-bold rounded cursor-pointer transition-colors ${
                        p.active 
                          ? 'bg-blue-500 text-white' 
                          : 'bg-gray-800 hover:bg-gray-700 text-gray-400'
                      }`}
                    >
                      {p.active ? '● Active' : 'Select'}
                    </button>
                  </div>
                ))}
              </div>

              <div className="p-2 bg-yellow-500/10 border border-yellow-500/10 rounded text-[10px] text-yellow-500 flex gap-1.5 items-start">
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
                <span>Profiles are pre-bound on Docker localhost instance port mappings. Ensure chrome-driver package is compiled correctly.</span>
              </div>
            </div>
          )}

          {/* ================= SUITE SETTINGS ================= */}
          {activeModal === 'settings' && (
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] text-gray-500 font-mono">Gemini AI Project API Key</label>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="w-full bg-[#12141a] border border-gray-700 rounded px-2 py-1 text-gray-200 font-mono focus:outline-none focus:border-yellow-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-gray-500 font-mono">Default Audio Sample Rate</label>
                  <select
                    value={sampleRate}
                    onChange={(e) => setSampleRate(e.target.value)}
                    className="bg-[#12141a] text-gray-200 border border-gray-700 text-xs py-1 px-1.5 rounded focus:outline-none focus:border-yellow-500 cursor-pointer"
                  >
                    <option value="44100 Hz">44100 Hz (CD Quality)</option>
                    <option value="48000 Hz">48000 Hz (Studio Dub)</option>
                    <option value="96000 Hz">96000 Hz (Pro Mastering)</option>
                  </select>
                </div>

                <div className="flex items-center gap-2 pt-4">
                  <input
                    type="checkbox"
                    checked={autoSave}
                    onChange={(e) => setAutoSave(e.target.checked)}
                    className="w-3.5 h-3.5 border border-gray-600 bg-gray-900 rounded checked:bg-yellow-500 accent-yellow-500"
                  />
                  <span className="text-gray-400 font-medium">Enable Auto-save draft</span>
                </div>
              </div>

              <div className="flex justify-end pt-2 border-t border-gray-800 mt-2">
                <button
                  onClick={onClose}
                  className="px-4 py-1.5 bg-[#ffc107] hover:bg-[#e0aa00] text-gray-950 font-bold rounded cursor-pointer transition-all"
                >
                  Save Settings Configuration
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
