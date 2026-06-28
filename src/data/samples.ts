import { SubtitleSegment, VoiceOption } from '../types';

export interface SampleVideo {
  id: string;
  title: string;
  url: string;
  duration: number; // in seconds
  description: string;
}

export const SAMPLE_VIDEOS: SampleVideo[] = [
  {
    id: 'stream',
    title: 'Peaceful Forest River',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-forest-stream-in-the-sunlight-529-large.mp4',
    duration: 15,
    description: 'A serene ambient clip of a forest stream'
  },
  {
    id: 'cyberpunk',
    title: 'Neon Cyber City Grid',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-neon-light-from-a-building-in-a-futuristic-city-44257-large.mp4',
    duration: 12,
    description: 'Vibrant cyberpunk neon lights sequence'
  },
  {
    id: 'countdown',
    title: 'Retro Film Countdown',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-retro-film-countdown-timer-31535-large.mp4',
    duration: 10,
    description: 'Retro 10-second countdown leader'
  },
  {
    id: 'synthwave',
    title: 'Outrun Digital Sunset',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-digital-animation-of-a-retro-sunset-31548-large.mp4',
    duration: 18,
    description: 'Grid landscape moving toward a digital sun'
  }
];

export const INITIAL_SUBTITLES: SubtitleSegment[] = [
  {
    id: 'sub-1',
    start: '00:01.20',
    end: '00:03.80',
    text: 'សូមស្វាគមន៍មកកាន់ប្រព័ន្ធបញ្ចូលសំឡេងស្វ័យប្រវត្តិ AI',
    pitch: 1.0,
    speed: 1.0,
    vol: 0,
    voice: 'sreymom',
    eco: false
  },
  {
    id: 'sub-2',
    start: '00:04.20',
    end: '00:07.50',
    text: 'បច្ចេកវិទ្យាថ្មីនេះជួយសម្រួលដល់ការបកប្រែវីដេអូយ៉ាងលឿនបំផុត',
    pitch: 1.0,
    speed: 1.0,
    vol: 2,
    voice: 'sreymom',
    eco: true
  },
  {
    id: 'sub-3',
    start: '00:08.00',
    end: '00:11.20',
    text: 'This ultimate video dubbing tool makes transcription instant.',
    pitch: 1.1,
    speed: 0.95,
    vol: -1,
    voice: 'david',
    eco: false
  },
  {
    id: 'sub-4',
    start: '00:11.80',
    end: '00:14.50',
    text: 'សូមសាកល្បងចុចលើប៊ូតុង play ដើម្បីស្តាប់សំឡេងសិប្បនិម្មិត',
    pitch: 0.9,
    speed: 1.05,
    vol: 0,
    voice: 'nara',
    eco: false
  }
];

export const VOICE_OPTIONS: VoiceOption[] = [
  { id: 'sreymom', name: 'ស្រីមុំ - Sreymom (Khmer)', lang: 'km-KH', gender: 'female', flag: '🇰🇭' },
  { id: 'nara', name: 'ណារ៉ា - Nara (Khmer)', lang: 'km-KH', gender: 'male', flag: '🇰🇭' },
  { id: 'lida', name: 'លីដា - Lida (Khmer)', lang: 'km-KH', gender: 'female', flag: '🇰🇭' },
  { id: 'david', name: 'David (US English)', lang: 'en-US', gender: 'male', flag: '🇺🇸' },
  { id: 'sophia', name: 'Sophia (UK English)', lang: 'en-GB', gender: 'female', flag: '🇬🇧' },
  { id: 'sayuri', name: 'Sayuri (Japanese)', lang: 'ja-JP', gender: 'female', flag: '🇯🇵' }
];
