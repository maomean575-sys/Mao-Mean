// src/components/ffmpegUtils.ts
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';

export const burnSubtitlesInBrowser = async (
  videoFile: File,
  srtContent: string,
  selectedFont: string,
  onProgress: (progress: number) => void
): Promise<Blob> => {
  const ffmpeg = new FFmpeg();
  const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm';
  
  await ffmpeg.load({
    coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
    wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
  });

  ffmpeg.on('progress', ({ progress }) => {
    onProgress(Math.round(progress * 100));
  });

  // Write files to virtual memory
  await ffmpeg.writeFile('input.mp4', await fetchFile(videoFile));
  await ffmpeg.writeFile('subtitles.srt', srtContent);

  // Download selected Khmer Font file so FFmpeg can render the text
  let fontURL = 'https://fonts.gstatic.com/s/notosanskhmer/v22/8A1daIbcY6Oa17S1C_j7C_2V3uAtVw.ttf';
  if (selectedFont === 'Kantumruy Pro') {
    fontURL = 'https://raw.githubusercontent.com/google/fonts/main/ofl/kantumruypro/KantumruyPro-Regular.ttf';
  }
  await ffmpeg.writeFile('KhmerFont.ttf', await fetchFile(fontURL));

  // Run FFmpeg command locally in browser
  await ffmpeg.exec([
    '-i', 'input.mp4',
    '-vf', "subtitles=subtitles.srt:fontsdir=/:force_style='Fontname=KhmerFont,FontSize=16,PrimaryColour=&HFFFFFF'", 
    '-c:a', 'copy', 
    'output.mp4'
  ]);

  const data = await ffmpeg.readFile('output.mp4');
  return new Blob([data], { type: 'video/mp4' });
};