/**
 * Converts seconds (e.g. 12.34) into subtitle string format "MM:SS.cc"
 */
export function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return '00:00.00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const centis = Math.floor((seconds % 1) * 100);
  
  const mStr = mins.toString().padStart(2, '0');
  const sStr = secs.toString().padStart(2, '0');
  const cStr = centis.toString().padStart(2, '0');
  
  return `${mStr}:${sStr}.${cStr}`;
}

/**
 * Converts "MM:SS.cc" or "MM:SS" or raw seconds string back into a float number of seconds
 */
export function parseTimeToSeconds(timeStr: string): number {
  if (!timeStr) return 0;
  
  // If it's already a clean float number
  if (/^\d+(\.\d+)?$/.test(timeStr)) {
    return parseFloat(timeStr);
  }
  
  const parts = timeStr.split(':');
  if (parts.length === 2) {
    // MM:SS.cc
    const mins = parseInt(parts[0], 10) || 0;
    const secsPart = parseFloat(parts[1]) || 0;
    return mins * 60 + secsPart;
  } else if (parts.length === 3) {
    // HH:MM:SS.cc
    const hrs = parseInt(parts[0], 10) || 0;
    const mins = parseInt(parts[1], 10) || 0;
    const secsPart = parseFloat(parts[2]) || 0;
    return hrs * 3600 + mins * 60 + secsPart;
  }
  
  const rawFloat = parseFloat(timeStr);
  return isNaN(rawFloat) ? 0 : rawFloat;
}

/**
 * Clean subtitle export to SRT format string
 */
export function exportToSRT(segments: Array<{ start: string; end: string; text: string }>): string {
  return segments
    .map((seg, index) => {
      // SRT format requires:
      // index
      // HH:MM:SS,mmm --> HH:MM:SS,mmm
      // text
      // (empty line)
      const sSec = parseTimeToSeconds(seg.start);
      const eSec = parseTimeToSeconds(seg.end);
      
      const formatSRTTime = (seconds: number) => {
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = Math.floor(seconds % 60);
        const ms = Math.floor((seconds % 1) * 1000);
        
        const hStr = hrs.toString().padStart(2, '0');
        const mStr = mins.toString().padStart(2, '0');
        const sStr = secs.toString().padStart(2, '0');
        const msStr = ms.toString().padStart(3, '0');
        
        return `${hStr}:${mStr}:${sStr},${msStr}`;
      };
      
      return `${index + 1}\n${formatSRTTime(sSec)} --> ${formatSRTTime(eSec)}\n${seg.text}\n`;
    })
    .join('\n');
}

/**
 * Simple parser for imported SRT files
 */
export function parseSRT(srtContent: string): Array<{ start: string; end: string; text: string }> {
  const blocks = srtContent.trim().split(/\r?\n\r?\n/);
  const segments: Array<{ start: string; end: string; text: string }> = [];
  
  for (const block of blocks) {
    const lines = block.split(/\r?\n/);
    if (lines.length >= 3) {
      const timeLine = lines[1];
      const textLines = lines.slice(2).join(' ');
      
      // Match times: 00:00:01,200 --> 00:00:03,800
      const match = timeLine.match(/(\d{2}:\d{2}:\d{2},\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2},\d{3})/);
      if (match) {
        const sSRT = match[1];
        const eSRT = match[2];
        
        const sSec = srtTimeToSeconds(sSRT);
        const eSec = srtTimeToSeconds(eSRT);
        
        segments.push({
          start: formatTime(sSec),
          end: formatTime(eSec),
          text: textLines
        });
      }
    }
  }
  return segments;
}

function srtTimeToSeconds(srtTime: string): number {
  // HH:MM:SS,mmm
  const parts = srtTime.replace(',', '.').split(':');
  if (parts.length === 3) {
    const hrs = parseInt(parts[0], 10) || 0;
    const mins = parseInt(parts[1], 10) || 0;
    const secs = parseFloat(parts[2]) || 0;
    return hrs * 3600 + mins * 60 + secs;
  }
  return 0;
}

/**
 * Text Speech simulator using browser SpeechSynthesis
 */
export function speakText(
  text: string,
  voiceId: string,
  pitch: number,
  speed: number,
  volumeDb: number,
  onStart?: () => void,
  onEnd?: () => void
): SpeechSynthesisUtterance | null {
  if (typeof window === 'undefined' || !window.speechSynthesis) return null;
  
  // Stop current speech first
  window.speechSynthesis.cancel();
  
  const utterance = new SpeechSynthesisUtterance(text);
  
  // Vol from dB: we can roughly map e.g. -10dB to 0.3, 0dB to 1.0, +10dB to 2.0 (clamped)
  let gain = 1.0;
  if (volumeDb < 0) {
    gain = Math.max(0.1, 1 + volumeDb * 0.08); // e.g. -10dB = 0.2
  } else if (volumeDb > 0) {
    gain = Math.min(2.0, 1 + volumeDb * 0.1);  // e.g. +10dB = 2.0
  }
  utterance.volume = gain;
  utterance.pitch = Math.max(0.5, Math.min(2.0, pitch));
  utterance.rate = Math.max(0.5, Math.min(2.0, speed));
  
  // Try to find a fitting voice based on voiceId language
  const systemVoices = window.speechSynthesis.getVoices();
  let targetLang = 'en-US';
  if (voiceId === 'sreymom' || voiceId === 'nara' || voiceId === 'lida') {
    targetLang = 'km-KH';
  } else if (voiceId === 'david') {
    targetLang = 'en-US';
  } else if (voiceId === 'sophia') {
    targetLang = 'en-GB';
  } else if (voiceId === 'sayuri') {
    targetLang = 'ja-JP';
  }
  
  // Fallbacks: if Khmer is not locally available, SpeechSynthesis will fall back to default voice.
  const matchedVoice = systemVoices.find(v => v.lang.toLowerCase().includes(targetLang.toLowerCase()));
  if (matchedVoice) {
    utterance.voice = matchedVoice;
  }
  
  if (onStart) utterance.onstart = onStart;
  if (onEnd) utterance.onend = onEnd;
  utterance.onerror = () => { if (onEnd) onEnd(); };
  
  window.speechSynthesis.speak(utterance);
  return utterance;
}
