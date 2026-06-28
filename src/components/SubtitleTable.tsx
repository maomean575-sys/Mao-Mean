import React from 'react';
import { Play, Square, Download, Sparkles, Plus, Trash2, VolumeX, Volume2 } from 'lucide-react';
import { SubtitleSegment, VoiceOption } from '../types';
import { VOICE_OPTIONS } from '../data/samples';

interface SubtitleTableProps {
  subtitles: SubtitleSegment[];
  activeSubtitleId: string | null;
  onSubtitleChange: (id: string, updatedFields: Partial<SubtitleSegment>) => void;
  onSubtitleSelect: (id: string) => void;
  onPlayRow: (id: string) => void;
  onStopRow: () => void;
  onDeleteRow: (id: string) => void;
  onAddRow: () => void;
  playingRowId: string | null;
}

export default function SubtitleTable({
  subtitles,
  activeSubtitleId,
  onSubtitleChange,
  onSubtitleSelect,
  onPlayRow,
  onStopRow,
  onDeleteRow,
  onAddRow,
  playingRowId
}: SubtitleTableProps) {
  
  return (
    <div className="w-full bg-[#1e222b] border border-gray-700 rounded flex flex-col h-[280px]">
      
      {/* Table Header Controls */}
      <div className="flex items-center justify-between px-3 py-2 bg-[#2a2f3a] border-b border-gray-700">
        <span className="text-[10.5px] font-bold text-white uppercase tracking-wider font-display">
          Subtitle Editor Grid ({subtitles.length} segments)
        </span>
        <div className="flex items-center gap-1.5">
          <button
            id="btn-grid-add-row"
            onClick={onAddRow}
            className="flex items-center gap-1 px-2.5 py-1 bg-[#10b981] hover:bg-[#059669] text-white text-[10px] font-bold rounded cursor-pointer transition-all active:scale-95"
          >
            <Plus className="w-3 h-3" />
            Add Row
          </button>
        </div>
      </div>

      {/* Overflow Table Container */}
      <div className="flex-1 overflow-y-auto overflow-x-auto min-w-full custom-scrollbar">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-[#1e222b] border-b border-gray-700 text-gray-300 text-[10px] uppercase font-bold sticky top-0 z-10 select-none">
              <th className="px-2 py-2 w-[85px] border-r border-gray-700">Start</th>
              <th className="px-2 py-2 w-[85px] border-r border-gray-700">End</th>
              <th className="px-3 py-2 min-w-[280px] border-r border-gray-700">Text (Editable)</th>
              <th className="px-2 py-2 w-[70px] border-r border-gray-700 text-center">Pitch</th>
              <th className="px-2 py-2 w-[70px] border-r border-gray-700 text-center">Speed</th>
              <th className="px-2 py-2 w-[75px] border-r border-gray-700 text-center">Vol(dB)</th>
              <th className="px-2 py-2 w-[160px] border-r border-gray-700">Voice</th>
              <th className="px-2 py-2 w-[75px] border-r border-gray-700 text-center">Play/Stop</th>
              <th className="px-2 py-2 w-[65px] border-r border-gray-700 text-center">Audio</th>
              <th className="px-2 py-2 w-[75px] border-r border-gray-700 text-center">Download</th>
              <th className="px-2 py-2 w-[60px] text-center">ECO</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700 font-sans">
            {subtitles.map((sub) => {
              const isActive = sub.id === activeSubtitleId;
              const isCurrentlyPlaying = sub.id === playingRowId;
              
              return (
                <tr
                  key={sub.id}
                  onClick={() => onSubtitleSelect(sub.id)}
                  className={`transition-colors cursor-pointer group text-gray-300 ${
                    isActive ? 'bg-blue-500/10 hover:bg-blue-500/15' : 'hover:bg-gray-800/40'
                  }`}
                >
                  {/* Start Time */}
                  <td className="px-1.5 py-1.5 border-r border-gray-700">
                    <input
                      id={`input-start-${sub.id}`}
                      type="text"
                      value={sub.start}
                      onChange={(e) => onSubtitleChange(sub.id, { start: e.target.value })}
                      className="w-full bg-[#111318] text-gray-100 font-mono text-[11px] px-1 py-0.5 border border-transparent focus:border-blue-500 focus:outline-none rounded"
                    />
                  </td>

                  {/* End Time */}
                  <td className="px-1.5 py-1.5 border-r border-gray-700">
                    <input
                      id={`input-end-${sub.id}`}
                      type="text"
                      value={sub.end}
                      onChange={(e) => onSubtitleChange(sub.id, { end: e.target.value })}
                      className="w-full bg-[#111318] text-gray-100 font-mono text-[11px] px-1 py-0.5 border border-transparent focus:border-blue-500 focus:outline-none rounded"
                    />
                  </td>

                  {/* Text (Editable) */}
                  <td className="px-2 py-1.5 border-r border-gray-700 relative">
                    <input
                      id={`input-text-${sub.id}`}
                      type="text"
                      value={sub.text}
                      onChange={(e) => onSubtitleChange(sub.id, { text: e.target.value })}
                      className="w-full bg-transparent text-gray-200 font-sans text-xs px-1 py-0.5 hover:bg-gray-900/50 focus:bg-[#0c0e12] border border-transparent focus:border-blue-500 focus:outline-none rounded truncate"
                      title={sub.text}
                    />
                  </td>

                  {/* Pitch */}
                  <td className="px-1.5 py-1.5 border-r border-gray-700 text-center">
                    <input
                      id={`input-pitch-${sub.id}`}
                      type="number"
                      step="0.1"
                      min="0.5"
                      max="2.0"
                      value={sub.pitch}
                      onChange={(e) => onSubtitleChange(sub.id, { pitch: parseFloat(e.target.value) || 1.0 })}
                      className="w-14 bg-[#111318] text-center text-[11px] font-mono font-semibold text-[#00c9a7] py-0.5 rounded border border-transparent focus:border-blue-500 focus:outline-none"
                    />
                  </td>

                  {/* Speed */}
                  <td className="px-1.5 py-1.5 border-r border-gray-700 text-center">
                    <input
                      id={`input-speed-${sub.id}`}
                      type="number"
                      step="0.1"
                      min="0.5"
                      max="2.0"
                      value={sub.speed}
                      onChange={(e) => onSubtitleChange(sub.id, { speed: parseFloat(e.target.value) || 1.0 })}
                      className="w-14 bg-[#111318] text-center text-[11px] font-mono font-semibold text-orange-400 py-0.5 rounded border border-transparent focus:border-blue-500 focus:outline-none"
                    />
                  </td>

                  {/* Vol(dB) */}
                  <td className="px-1.5 py-1.5 border-r border-gray-700 text-center">
                    <input
                      id={`input-vol-${sub.id}`}
                      type="number"
                      step="1"
                      min="-20"
                      max="12"
                      value={sub.vol}
                      onChange={(e) => onSubtitleChange(sub.id, { vol: parseInt(e.target.value, 10) || 0 })}
                      className="w-14 bg-[#111318] text-center text-[11px] font-mono font-semibold text-blue-400 py-0.5 rounded border border-transparent focus:border-blue-500 focus:outline-none"
                    />
                  </td>

                  {/* Voice Select */}
                  <td className="px-1.5 py-1.5 border-r border-gray-700">
                    <select
                      id={`select-voice-${sub.id}`}
                      value={sub.voice}
                      onChange={(e) => onSubtitleChange(sub.id, { voice: e.target.value })}
                      className="w-full bg-[#111318] text-gray-200 text-[11px] py-0.5 px-1 rounded border border-transparent focus:border-blue-500 focus:outline-none cursor-pointer font-sans"
                    >
                      {VOICE_OPTIONS.map(v => (
                        <option key={v.id} value={v.id}>
                          {v.flag} {v.name}
                        </option>
                      ))}
                    </select>
                  </td>

                  {/* Play / Stop Row */}
                  <td className="px-1.5 py-1 text-center border-r border-gray-700">
                    <button
                      id={`btn-play-row-${sub.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isCurrentlyPlaying) {
                          onStopRow();
                        } else {
                          onPlayRow(sub.id);
                        }
                      }}
                      className={`inline-flex items-center justify-center p-1 rounded cursor-pointer transition-colors ${
                        isCurrentlyPlaying 
                          ? 'bg-red-500/20 text-red-500 hover:bg-red-500/30' 
                          : 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                      }`}
                      title={isCurrentlyPlaying ? "Stop TTS playback" : "Simulate real TTS voice"}
                    >
                      {isCurrentlyPlaying ? (
                        <Square className="w-3.5 h-3.5 fill-current" />
                      ) : (
                        <Play className="w-3.5 h-3.5 fill-current" />
                      )}
                    </button>
                  </td>

                  {/* Audio Status indicator */}
                  <td className="px-1 py-1 text-center border-r border-gray-700 font-mono text-[10px]">
                    <div className="flex items-center justify-center gap-1">
                      {isCurrentlyPlaying ? (
                        <span className="flex gap-0.5 items-end h-3 w-4">
                          <span className="bg-[#00c9a7] w-0.5 animate-bounce" style={{ animationDelay: '0.1s', animationDuration: '0.8s' }} />
                          <span className="bg-[#00c9a7] w-0.5 h-full animate-bounce" style={{ animationDelay: '0.3s', animationDuration: '0.6s' }} />
                          <span className="bg-[#00c9a7] w-0.5 h-2 animate-bounce" style={{ animationDelay: '0.5s', animationDuration: '0.7s' }} />
                        </span>
                      ) : (
                        <span className="text-gray-600 text-[10px]">● Ready</span>
                      )}
                    </div>
                  </td>

                  {/* Individual Download */}
                  <td className="px-1.5 py-1 text-center border-r border-gray-700">
                    <button
                      id={`btn-download-row-${sub.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        // Trigger synthetic TTS download
                        const element = document.createElement("a");
                        const file = new Blob([`Audio snippet mock metadata: voice=${sub.voice}, text=${sub.text}`], {type: 'text/plain'});
                        element.href = URL.createObjectURL(file);
                        element.download = `voice_segment_${sub.id}.txt`;
                        document.body.appendChild(element);
                        element.click();
                        document.body.removeChild(element);
                      }}
                      className="p-1 text-gray-400 hover:text-white hover:bg-gray-700/50 rounded cursor-pointer transition-colors"
                      title="Download synthesized audio chunk"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  </td>

                  {/* ECO (Echo Delay) */}
                  <td className="px-1 text-center">
                    <input
                      id={`chk-eco-${sub.id}`}
                      type="checkbox"
                      checked={sub.eco}
                      onChange={(e) => onSubtitleChange(sub.id, { eco: e.target.checked })}
                      className="w-3.5 h-3.5 border border-gray-600 bg-gray-900 rounded checked:bg-yellow-500 focus:ring-0 cursor-pointer accent-yellow-500"
                      title="Toggle Echo Effect"
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Delete button bar */}
      {activeSubtitleId && (
        <div className="bg-[#12141c] px-3 py-1.5 border-t border-gray-700 flex items-center justify-end">
          <button
            id="btn-delete-active-row"
            onClick={() => onDeleteRow(activeSubtitleId)}
            className="flex items-center gap-1 text-[10.5px] text-red-400 hover:text-red-300 bg-red-950/20 px-2 py-0.5 rounded border border-red-900/30 transition-all cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete Row
          </button>
        </div>
      )}
    </div>
  );
}
