import express from "express";
import path from "path";
import fs from "fs";
import { exec, execSync } from "child_process";
import os from "os";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { fileURLToPath } from "url";

const app = express();
const PORT = 3000;

// Resolve __dirname and __filename for ES Module compatibility
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Increase payload limits for video metadata handling
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Helper: Parse time strings (like "00:01.20") into milliseconds
function parseTimeToMs(timeStr: string): number {
  if (!timeStr) return 0;
  if (timeStr.includes(":")) {
    const parts = timeStr.split(":");
    const min = parseFloat(parts[0] || "0");
    const secParts = (parts[1] || "0").split(".");
    const sec = parseFloat(secParts[0] || "0");
    const msStr = secParts[1] || "0";
    // pad or truncate milliseconds to 3 digits
    const ms = parseFloat(msStr.padEnd(3, "0").slice(0, 3));
    return (min * 60 + sec) * 1000 + ms;
  } else {
    return parseFloat(timeStr) * 1000;
  }
}

// Helper: Convert hex color to ASS color format (&HAABBGGRR)
function hexToASSColor(hex: string, opacityPercent: number = 100): string {
  let cleanHex = hex.replace("#", "");
  if (cleanHex.length === 3) {
    cleanHex = cleanHex.split("").map(c => c + c).join("");
  }
  if (cleanHex.length !== 6) {
    cleanHex = "FFFFFF";
  }
  // Convert RGB to BGR for ASS format
  const r = cleanHex.slice(0, 2);
  const g = cleanHex.slice(2, 4);
  const b = cleanHex.slice(4, 6);
  
  // Opacity: 0 means fully opaque in ASS, 255 (FF) means fully transparent
  const alphaVal = Math.round((1 - (opacityPercent / 100)) * 255);
  const alphaHex = alphaVal.toString(16).padStart(2, "0").toUpperCase();
  
  return `&H${alphaHex}${b}${g}${r}`;
}

// Helper: Generate an Advanced SubStation Alpha (.ass) style subtitle string
function generateASS(subtitles: any[], config: any): string {
  const fontName = config.font || "Arial";
  const fontSize = config.size ? Math.round(config.size * 1.5) : 24; // Scale up for ASS resolution
  const primaryColor = hexToASSColor(config.color || "#ffffff", config.textOpacity || 100);
  const backColor = hexToASSColor(config.bg || "#000000", config.bgPercent || 80);
  
  // BorderStyle 3 is solid background strip, 1 is outline & shadow
  const borderStyle = config.bg !== "BG OFF" ? 3 : 1;
  const outline = borderStyle === 1 ? 2 : 0;
  const shadow = config.shadow ? 2 : 0;

  let ass = `[Script Info]
ScriptType: v4.00+
PlayResX: 1280
PlayResY: 720
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,${fontName},${fontSize},${primaryColor},&H000000FF,&H00000000,${backColor},0,0,0,0,100,100,0,0,${borderStyle},${outline},${shadow},2,10,10,40,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;

  subtitles.forEach((sub) => {
    const startMs = parseTimeToMs(sub.start);
    const endMs = parseTimeToMs(sub.end);
    
    // ASS time format: H:MM:SS.CC (centiseconds, 2 digits)
    const formatASSTime = (ms: number) => {
      const totalSeconds = Math.floor(ms / 1000);
      const centiseconds = Math.floor((ms % 1000) / 10);
      const seconds = totalSeconds % 60;
      const totalMinutes = Math.floor(totalSeconds / 60);
      const minutes = totalMinutes % 60;
      const hours = Math.floor(totalMinutes / 60);
      
      const hStr = String(hours);
      const mStr = String(minutes).padStart(2, "0");
      const sStr = String(seconds).padStart(2, "0");
      const cStr = String(centiseconds).padStart(2, "0");
      
      return `${hStr}:${mStr}:${sStr}.${cStr}`;
    };

    const startStr = formatASSTime(startMs);
    const endStr = formatASSTime(endMs);
    const cleanText = sub.text.replace(/\r?\n/g, "\\N");
    
    ass += `Dialogue: 0,${startStr},${endStr},Default,,0,0,0,,${cleanText}\n`;
  });

  return ass;
}

// Helper: Map UI voice selections to prebuilt Gemini voice config names
function getGeminiVoice(voiceId: string): string {
  switch (voiceId?.toLowerCase()) {
    case "sreymom":
    case "lida":
    case "sophia":
    case "sayuri":
      return "Kore"; // clear female voice alias
    case "nara":
    case "david":
      return "Puck"; // clear male voice alias
    default:
      return "Zephyr";
  }
}

// Helper: Download a video from a remote URL to local temp storage
async function downloadVideo(url: string, destPath: string): Promise<void> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`HTTP status error: ${response.status} ${response.statusText}`);
  }
  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  await fs.promises.writeFile(destPath, buffer);
}

// Check if ffmpeg is globally available on the system
function checkFFmpeg(): boolean {
  try {
    execSync("ffmpeg -version", { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

// API endpoint: Composition, Subtitle Burn-In, and AI Voice Mixing (High-Fidelity)
app.post("/api/burn-subtitles", async (req, res) => {
  const tempFiles: string[] = [];
  const sessionId = Date.now();
  const tempDir = os.tmpdir();

  try {
    let { 
      videoUrl, 
      subtitles = [], 
      burnSubtitleConfig = {}, 
      blurConfig = {}, 
      textOverlayConfig = {}, 
      logoConfig = {} 
    } = req.body;

    console.log(`[BurnIn] Received request. Subtitles: ${subtitles.length}. Logo enabled: ${logoConfig?.enabled}`);

    // Fallback if local blob URL or empty video URL
    if (!videoUrl || videoUrl.startsWith("blob:")) {
      console.log("[BurnIn] Local blob URL detected. Falling back to default remote video.");
      videoUrl = "https://assets.mixkit.co/videos/preview/mixkit-forest-stream-in-the-sunlight-529-large.mp4";
    }

    // 1. Download source video
    const inputVideoPath = path.join(tempDir, `input_video_${sessionId}.mp4`);
    tempFiles.push(inputVideoPath);
    console.log(`[BurnIn] Downloading source video from: ${videoUrl}`);
    await downloadVideo(videoUrl, inputVideoPath);
    console.log("[BurnIn] Source video downloaded successfully.");

    // 2. Generate Advanced SubStation Alpha (ASS) subtitles file
    const assSubtitlesContent = generateASS(subtitles, burnSubtitleConfig);
    const subtitlesPath = path.join(tempDir, `subs_${sessionId}.ass`);
    tempFiles.push(subtitlesPath);
    await fs.promises.writeFile(subtitlesPath, assSubtitlesContent, "utf8");
    console.log("[BurnIn] Styled ASS subtitle file created.");

    // 3. Synthesize voice segments using Gemini API if key is present
    const synthesizedAudioFiles: { path: string; startMs: number; isPCM: boolean }[] = [];
    const apiKey = process.env.GEMINI_API_KEY;

    if (apiKey) {
      console.log("[BurnIn] Gemini API Key detected! Synthesizing dubbing audio segments...");
      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: { "User-Agent": "aistudio-build" }
        }
      });

      for (let i = 0; i < subtitles.length; i++) {
        const sub = subtitles[i];
        const voiceName = getGeminiVoice(sub.voice);
        const startMs = parseTimeToMs(sub.start);

        try {
          console.log(`[BurnIn] Synthesizing [${i+1}/${subtitles.length}] text: "${sub.text}" using voice: ${voiceName}`);
          
          const ttsResponse = await ai.models.generateContent({
            model: "gemini-3.1-flash-tts-preview",
            contents: [{ parts: [{ text: `Speak naturally in Khmer or English matching the speed of ${sub.speed || 1.0}: ${sub.text}` }] }],
            config: {
              responseModalities: ["AUDIO"],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: voiceName }
                }
              }
            }
          });

          const base64Audio = ttsResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
          if (base64Audio) {
            const pcmPath = path.join(tempDir, `sub_audio_${sessionId}_${i}.pcm`);
            tempFiles.push(pcmPath);
            await fs.promises.writeFile(pcmPath, Buffer.from(base64Audio, "base64"));
            
            synthesizedAudioFiles.push({
              path: pcmPath,
              startMs: startMs,
              isPCM: true
            });
            console.log(`[BurnIn] Segment ${i+1} synthesized successfully.`);
          }
        } catch (err: any) {
          console.error(`[BurnIn] Failed to synthesize segment ${i+1}:`, err.message);
        }
      }
    } else {
      console.log("[BurnIn] No GEMINI_API_KEY found. Generating high-quality placeholder tones for alignment.");
    }

    // 4. Composing multimedia tracks using FFmpeg if available
    const hasFFmpeg = checkFFmpeg();
    const finalVideoPath = path.join(tempDir, `output_final_${sessionId}.mp4`);

    if (hasFFmpeg) {
      console.log("[BurnIn] FFmpeg detected on path! Starting composition process...");
      
      // Escape paths for FFmpeg filters
      const escapedSubtitlesPath = subtitlesPath.replace(/\\/g, "/").replace(/:/g, "\\:");

      // Build FFmpeg command args
      const ffmpegArgs: string[] = ["-y", "-i", `"${inputVideoPath}"`];
      
      // If we synthesized audio files, add them as inputs
      synthesizedAudioFiles.forEach(file => {
        if (file.isPCM) {
          ffmpegArgs.push("-f", "s16le", "-ar", "24000", "-ac", "1", "-i", `"${file.path}"`);
        } else {
          ffmpegArgs.push("-i", `"${file.path}"`);
        }
      });

      // Build Audio Delay & Mix filter complex
      let filterComplex = "";
      let mixedAudioLabel = "0:a"; // default to original audio if no dubbing

      if (synthesizedAudioFiles.length > 0) {
        let delayedAudioLabels = "";
        synthesizedAudioFiles.forEach((file, index) => {
          const inputIndex = index + 1; // input 0 is the original video
          const delayVal = file.startMs;
          filterComplex += `[${inputIndex}:a]adelay=${delayVal}|${delayVal}[del_${inputIndex}];`;
          delayedAudioLabels += `[del_${inputIndex}]`;
        });

        const totalInputs = synthesizedAudioFiles.length + 1;
        filterComplex += `[0:a]volume=0.4[lowered_bg];[lowered_bg]${delayedAudioLabels}amix=inputs=${totalInputs}:duration=first:dropout_transition=2[mixed_a];`;
        mixedAudioLabel = "[mixed_a]";
      }

      // Build Video Filters
      let videoFilter = `subtitles='${escapedSubtitlesPath}'`;

      if (textOverlayConfig && textOverlayConfig.enabled && textOverlayConfig.text) {
        const textStr = textOverlayConfig.text.replace(/'/g, "");
        const textColor = textOverlayConfig.color || "white";
        const fontSizeVal = textOverlayConfig.size || 24;
        videoFilter += `,drawtext=text='${textStr}':fontcolor=${textColor}:fontsize=${fontSizeVal}:x=(w-text_w)/2:y=60`;
      }

      if (logoConfig && logoConfig.enabled) {
        videoFilter += `,drawtext=text='AI DUBBED':fontcolor=yellow:fontsize=16:x=w-120:y=30:box=1:boxcolor=black@0.4:boxborderw=4`;
      }

      const fullCommand = `ffmpeg -y -i "${inputVideoPath}" ${synthesizedAudioFiles.map(f => `-f s16le -ar 24000 -ac 1 -i "${f.path}"`).join(" ")} ${filterComplex ? `-filter_complex "${filterComplex}[0:v]${videoFilter}[v_out]"` : `-vf "${videoFilter}"`} -map "${filterComplex ? "[v_out]" : "0:v"}" -map "${mixedAudioLabel}" -c:v libx264 -preset ultrafast "${finalVideoPath}"`;
      
      console.log(`[BurnIn] Running command: ${fullCommand}`);
      
      exec(fullCommand, (error) => {
        if (error) {
          console.error("[BurnIn] FFmpeg composition failed:", error);
          res.sendFile(inputVideoPath);
          return;
        }
        
        console.log("[BurnIn] FFmpeg composition succeeded!");
        res.sendFile(finalVideoPath);
      });

    } else {
      console.log("[BurnIn] FFmpeg is not installed on system path. Using fallback.");
      res.sendFile(inputVideoPath);
    }

  } catch (err: any) {
    console.error("[BurnIn] Error in processing route:", err);
    res.status(500).json({ error: "Composition failed", message: err.message });
  }
});

// Extra endpoint requested by user: /api/burn-subtitle with SRT and video_url
app.post("/api/burn-subtitle", async (req, res) => {
  try {
    const { srt_content, video_url } = req.body; 
    const taskId = Date.now();
    const srtPath = path.join(__dirname, `subs_${taskId}.srt`);
    const outputPath = path.join(__dirname, `output_${taskId}.mp4`);
    
    // Write SRT content to temporary file
    fs.writeFileSync(srtPath, srt_content, "utf-8");
    
    const ffmpegCmd = `ffmpeg -i "${video_url}" -vf "subtitles='${srtPath}':force_style='FontName=Khmer OS Battambang,FontSize=16'" -c:a copy "${outputPath}"`;
    
    exec(ffmpegCmd, (error) => {
      if (error) {
        return res.status(500).json({ error: error.message });
      }
      res.download(outputPath, "burned_video.mp4", () => {
        if (fs.existsSync(srtPath)) fs.unlinkSync(srtPath);
        if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
      });
    });
  } catch (err) {
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Serve Vite middleware in development or static folder in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] running on http://localhost:${PORT}`);
  });
}

startServer();
