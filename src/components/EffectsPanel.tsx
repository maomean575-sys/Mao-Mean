import React from 'react';
import { Sparkles, Sliders, CheckSquare, Settings2, Image as ImageIcon, AlignCenter } from 'lucide-react';
import { BlurConfig, TextOverlayConfig, LogoConfig, BurnSubtitleConfig } from '../types';

interface EffectsPanelProps {
  blurConfig: BlurConfig;
  setBlurConfig: (c: BlurConfig) => void;

  textOverlayConfig: TextOverlayConfig;
  setTextOverlayConfig: (c: TextOverlayConfig) => void;

  logoConfig: LogoConfig;
  setLogoConfig: (c: LogoConfig) => void;

  burnSubtitleConfig: BurnSubtitleConfig;
  setBurnSubtitleConfig: (c: BurnSubtitleConfig) => void;

  onApplyEffects: () => void;
}

export default function EffectsPanel({
  blurConfig,
  setBlurConfig,
  textOverlayConfig,
  setTextOverlayConfig,
  logoConfig,
  setLogoConfig,
  burnSubtitleConfig,
  setBurnSubtitleConfig,
  onApplyEffects
}: EffectsPanelProps) {
  
  const updateBlur = (fields: Partial<BlurConfig>) => {
    setBlurConfig({ ...blurConfig, ...fields });
  };

  const updateTextOverlay = (fields: Partial<TextOverlayConfig>) => {
    setTextOverlayConfig({ ...textOverlayConfig, ...fields });
  };

  const updateLogo = (fields: Partial<LogoConfig>) => {
    setLogoConfig({ ...logoConfig, ...fields });
  };

  const updateBurnSubtitle = (fields: Partial<BurnSubtitleConfig>) => {
    setBurnSubtitleConfig({ ...burnSubtitleConfig, ...fields });
  };

  return (
    <div className="w-full bg-[#1e222b] border border-gray-700 rounded p-4 text-white select-none">
      
      {/* Panel Header */}
      <div className="flex items-center gap-1.5 font-bold text-xs text-orange-400 tracking-wider uppercase border-b border-gray-700 pb-2 mb-3">
        <Sliders className="w-4 h-4" />
        Video Effects & overlays (ការកំណត់បែបផែនវីដេអូ)
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-xs">
        
        {/* ================= COLUMN 1: BLUR ================= */}
        <div id="col-effects-blur" className="bg-[#14171d] p-3 rounded border border-gray-700 flex flex-col gap-3">
          <label className="flex items-center gap-2 cursor-pointer font-bold text-gray-200">
            <input
              id="chk-blur-enable"
              type="checkbox"
              checked={blurConfig.enabled}
              onChange={(e) => updateBlur({ enabled: e.target.checked })}
              className="w-3.5 h-3.5 border border-gray-600 bg-gray-900 rounded checked:bg-blue-500 cursor-pointer accent-blue-500"
            />
            Blur Effect (បែបផែនព្រិល)
          </label>

          {/* Intensity Slider */}
          <div className="flex flex-col gap-1 mt-1">
            <div className="flex justify-between text-[10px] text-gray-400">
              <span>Intensity</span>
              <span>{blurConfig.intensity} px</span>
            </div>
            <input
              id="blur-intensity-slider"
              type="range"
              min="1"
              max="30"
              value={blurConfig.intensity}
              disabled={!blurConfig.enabled}
              onChange={(e) => updateBlur({ intensity: parseInt(e.target.value, 10) })}
              className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-blue-500 disabled:opacity-40"
            />
          </div>

          {/* Coordinates grid */}
          <div className="grid grid-cols-4 gap-1.5 mt-2">
            <div>
              <span className="text-[9px] text-gray-500 font-mono">X pos (%)</span>
              <input
                id="blur-x-input"
                type="number"
                min="0"
                max="100"
                value={blurConfig.x}
                disabled={!blurConfig.enabled}
                onChange={(e) => updateBlur({ x: Math.min(100, Math.max(0, parseInt(e.target.value, 10) || 0)) })}
                className="w-full bg-[#1e222b] border border-gray-700 rounded text-center py-1 text-gray-100 font-mono disabled:opacity-40"
              />
            </div>
            <div>
              <span className="text-[9px] text-gray-500 font-mono">Y pos (%)</span>
              <input
                id="blur-y-input"
                type="number"
                min="0"
                max="100"
                value={blurConfig.y}
                disabled={!blurConfig.enabled}
                onChange={(e) => updateBlur({ y: Math.min(100, Math.max(0, parseInt(e.target.value, 10) || 0)) })}
                className="w-full bg-[#1e222b] border border-gray-700 rounded text-center py-1 text-gray-100 font-mono disabled:opacity-40"
              />
            </div>
            <div>
              <span className="text-[9px] text-gray-500 font-mono">Width (%)</span>
              <input
                id="blur-w-input"
                type="number"
                min="1"
                max="100"
                value={blurConfig.w}
                disabled={!blurConfig.enabled}
                onChange={(e) => updateBlur({ w: Math.min(100, Math.max(1, parseInt(e.target.value, 10) || 10)) })}
                className="w-full bg-[#1e222b] border border-gray-700 rounded text-center py-1 text-gray-100 font-mono disabled:opacity-40"
              />
            </div>
            <div>
              <span className="text-[9px] text-gray-500 font-mono">Height (%)</span>
              <input
                id="blur-h-input"
                type="number"
                min="1"
                max="100"
                value={blurConfig.h}
                disabled={!blurConfig.enabled}
                onChange={(e) => updateBlur({ h: Math.min(100, Math.max(1, parseInt(e.target.value, 10) || 10)) })}
                className="w-full bg-[#1e222b] border border-gray-700 rounded text-center py-1 text-gray-100 font-mono disabled:opacity-40"
              />
            </div>
          </div>
          <div className="text-[10px] text-gray-500 italic mt-auto">
            💡 Useful for blurring confidential static watermarks or personal user data.
          </div>
        </div>

        {/* ================= COLUMN 2: TEXT OVERLAYS ================= */}
        <div id="col-effects-text-overlay" className="bg-[#14171d] p-3 rounded border border-gray-700 flex flex-col gap-2.5">
          <label className="flex items-center gap-2 cursor-pointer font-bold text-gray-200">
            <input
              id="chk-text-overlay-enable"
              type="checkbox"
              checked={textOverlayConfig.enabled}
              onChange={(e) => updateTextOverlay({ enabled: e.target.checked })}
              className="w-3.5 h-3.5 border border-gray-600 bg-gray-900 rounded checked:bg-blue-500 cursor-pointer accent-blue-500"
            />
            Text Overlays (ការបន្ថែមអត្ថបទ)
          </label>

          {/* Layer and Editor Row */}
          <div className="flex gap-2">
            <div className="flex-1">
              <span className="text-[9px] text-gray-500 font-mono">Layer Level</span>
              <select
                id="select-text-layer"
                value={textOverlayConfig.layer}
                disabled={!textOverlayConfig.enabled}
                onChange={(e) => updateTextOverlay({ layer: e.target.value })}
                className="w-full bg-[#1e222b] border border-gray-700 rounded px-1.5 py-1 text-gray-200 cursor-pointer disabled:opacity-40"
              >
                <option value="Text 1">Text 1 (Top)</option>
                <option value="Text 2">Text 2 (Mid)</option>
                <option value="Text 3">Text 3 (Low)</option>
              </select>
            </div>
            <div>
              <span className="text-[9px] text-gray-500 font-mono">Size (px)</span>
              <input
                id="text-size-input"
                type="number"
                min="10"
                max="100"
                value={textOverlayConfig.size}
                disabled={!textOverlayConfig.enabled}
                onChange={(e) => updateTextOverlay({ size: parseInt(e.target.value, 10) || 20 })}
                className="w-14 bg-[#1e222b] border border-gray-700 rounded text-center py-1 text-gray-100 font-mono disabled:opacity-40"
              />
            </div>
          </div>

          {/* Textarea */}
          <textarea
            id="text-overlay-textarea"
            rows={2}
            value={textOverlayConfig.text}
            disabled={!textOverlayConfig.enabled}
            onChange={(e) => updateTextOverlay({ text: e.target.value })}
            placeholder="Enter overlay text here..."
            className="w-full bg-[#1e222b] border border-gray-700 rounded p-1.5 text-xs text-gray-200 font-sans focus:outline-none focus:border-blue-500 placeholder-gray-600 disabled:opacity-40 resize-none"
          />

          {/* Font and Transition */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <span className="text-[9px] text-gray-500 font-mono">Font Selector</span>
              <select
                id="select-text-font"
                value={textOverlayConfig.font}
                disabled={!textOverlayConfig.enabled}
                onChange={(e) => updateTextOverlay({ font: e.target.value })}
                className="w-full bg-[#1e222b] border border-gray-700 rounded px-1.5 py-1 text-gray-200 cursor-pointer disabled:opacity-40"
              >
                <option value="Kantumruy Pro">Kantumruy Pro</option>
                <option value="Noto Sans Khmer">Noto Sans Khmer</option>
                <option value="Arial">Arial</option>
                <option value="Inter">Inter (Sans)</option>
                <option value="JetBrains Mono">JetBrains Mono</option>
                <option value="Space Grotesk">Space Grotesk</option>
                <option value="Times New Roman">Times Serif</option>
              </select>
            </div>
            <div>
              <span className="text-[9px] text-gray-500 font-mono">Transition FX</span>
              <select
                id="select-text-transition"
                value={textOverlayConfig.transition}
                disabled={!textOverlayConfig.enabled}
                onChange={(e) => updateTextOverlay({ transition: e.target.value })}
                className="w-full bg-[#1e222b] border border-gray-700 rounded px-1.5 py-1 text-gray-200 cursor-pointer disabled:opacity-40"
              >
                <option value="Static">Static</option>
                <option value="Fade In">Fade In</option>
                <option value="Scroll Left">Scroll Left</option>
                <option value="Typewriter">Typewriter</option>
              </select>
            </div>
          </div>

          {/* Styling options row */}
          <div className="flex items-center justify-between gap-1 mt-1">
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] text-gray-500 font-mono">Color</span>
              <input
                id="text-color-picker"
                type="color"
                value={textOverlayConfig.color}
                disabled={!textOverlayConfig.enabled}
                onChange={(e) => updateTextOverlay({ color: e.target.value })}
                className="w-5 h-5 bg-[#1e222b] rounded cursor-pointer border border-gray-700"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[9px] text-gray-500 font-mono">BG</span>
              <button
                id="btn-toggle-text-bg"
                type="button"
                disabled={!textOverlayConfig.enabled}
                onClick={() => updateTextOverlay({ bg: textOverlayConfig.bg === 'BG OFF' ? '#000000' : 'BG OFF' })}
                className={`px-2 py-0.5 rounded text-[10px] font-bold border transition-colors ${
                  textOverlayConfig.bg === 'BG OFF' 
                    ? 'bg-[#1e222b] text-gray-400 border-gray-700' 
                    : 'bg-yellow-500 text-black border-yellow-400'
                }`}
              >
                {textOverlayConfig.bg === 'BG OFF' ? 'OFF' : 'BLACK'}
              </button>
            </div>

            <label className="flex items-center gap-1.5 cursor-pointer text-[10px] text-gray-400">
              <input
                id="chk-text-shadow"
                type="checkbox"
                checked={textOverlayConfig.shadow}
                disabled={!textOverlayConfig.enabled}
                onChange={(e) => updateTextOverlay({ shadow: e.target.checked })}
                className="w-3 h-3 rounded bg-gray-900 border-gray-700 checked:bg-blue-500 cursor-pointer"
              />
              Shadow
            </label>
          </div>
        </div>

        {/* ================= COLUMN 3: LOGO & BURN SUBTITLES ================= */}
        <div id="col-effects-logo-burn" className="bg-[#14171d] p-3 rounded border border-gray-700 flex flex-col gap-2.5">
          
          {/* Logo Watermark section */}
          <div className="border-b border-gray-800 pb-2 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer font-bold text-gray-200">
                <input
                  id="chk-logo-enable"
                  type="checkbox"
                  checked={logoConfig.enabled}
                  onChange={(e) => updateLogo({ enabled: e.target.checked })}
                  className="w-3.5 h-3.5 border border-gray-600 bg-gray-900 rounded checked:bg-blue-500 cursor-pointer accent-blue-500"
                />
                Logo Overlay (រូបសញ្ញា)
              </label>

              {/* Logo name text badge */}
              <span className="text-[9px] bg-purple-900/60 text-purple-300 font-mono px-1.5 py-0.5 rounded border border-purple-800/30">
                Mean_logo.png
              </span>
            </div>

            {/* Logo Settings Row */}
            <div className="grid grid-cols-3 gap-1.5">
              <div>
                <span className="text-[9px] text-gray-500 font-mono">X (29)</span>
                <input
                  id="logo-x-input"
                  type="number"
                  min="0"
                  max="100"
                  value={logoConfig.x}
                  disabled={!logoConfig.enabled}
                  onChange={(e) => updateLogo({ x: Math.min(100, Math.max(0, parseInt(e.target.value, 10) || 0)) })}
                  className="w-full bg-[#1e222b] border border-gray-700 rounded text-center py-0.5 text-gray-200 font-mono disabled:opacity-40"
                />
              </div>
              <div>
                <span className="text-[9px] text-gray-500 font-mono">Y (233)</span>
                <input
                  id="logo-y-input"
                  type="number"
                  min="0"
                  max="100"
                  value={logoConfig.y}
                  disabled={!logoConfig.enabled}
                  onChange={(e) => updateLogo({ y: Math.min(100, Math.max(0, parseInt(e.target.value, 10) || 0)) })}
                  className="w-full bg-[#1e222b] border border-gray-700 rounded text-center py-0.5 text-gray-200 font-mono disabled:opacity-40"
                />
              </div>
              <div>
                <span className="text-[9px] text-gray-500 font-mono">Scale (16%)</span>
                <input
                  id="logo-scale-input"
                  type="number"
                  min="5"
                  max="200"
                  value={logoConfig.scale}
                  disabled={!logoConfig.enabled}
                  onChange={(e) => updateLogo({ scale: Math.min(200, Math.max(5, parseInt(e.target.value, 10) || 10)) })}
                  className="w-full bg-[#1e222b] border border-gray-700 rounded text-center py-0.5 text-gray-200 font-mono disabled:opacity-40"
                />
              </div>
            </div>

            {/* Opacity slider & check options */}
            <div className="flex items-center justify-between gap-3 text-[10px] text-gray-400">
              <div className="flex items-center gap-1.5 flex-1">
                <span className="shrink-0 text-[9px] text-gray-500">Opacity</span>
                <input
                  id="logo-opacity-slider"
                  type="range"
                  min="10"
                  max="100"
                  value={logoConfig.opacity}
                  disabled={!logoConfig.enabled}
                  onChange={(e) => updateLogo({ opacity: parseInt(e.target.value, 10) })}
                  className="w-full h-1 bg-gray-800 rounded appearance-none cursor-pointer accent-blue-500 disabled:opacity-40"
                />
                <span className="font-mono text-[9px] w-6 text-right">{logoConfig.opacity}%</span>
              </div>
            </div>

            <div className="flex items-center gap-3 text-[10px] text-gray-400">
              <label className="flex items-center gap-1 cursor-pointer">
                <input
                  id="chk-logo-remove-green"
                  type="checkbox"
                  checked={logoConfig.removeGreen}
                  disabled={!logoConfig.enabled}
                  onChange={(e) => updateLogo({ removeGreen: e.target.checked })}
                  className="w-3.5 h-3.5 rounded bg-gray-900 border-gray-700 checked:bg-blue-500 cursor-pointer"
                />
                Remove Green
              </label>
              <label className="flex items-center gap-1 cursor-pointer">
                <input
                  id="chk-logo-loop-reverse"
                  type="checkbox"
                  checked={logoConfig.loopReverse}
                  disabled={!logoConfig.enabled}
                  onChange={(e) => updateLogo({ loopReverse: e.target.checked })}
                  className="w-3.5 h-3.5 rounded bg-gray-900 border-gray-700 checked:bg-blue-500 cursor-pointer"
                />
                Loop Reverse
              </label>
            </div>
          </div>

          {/* Burn Subtitle section */}
          <div className="flex flex-col gap-1.5 pt-1">
            <label className="flex items-center gap-2 cursor-pointer font-bold text-gray-200">
              <input
                id="chk-burn-subtitles-enable"
                type="checkbox"
                checked={burnSubtitleConfig.enabled}
                onChange={(e) => updateBurnSubtitle({ enabled: e.target.checked })}
                className="w-3.5 h-3.5 border border-gray-600 bg-gray-900 rounded checked:bg-blue-500 cursor-pointer accent-blue-500"
              />
              Burn Subtitles (បញ្ជូលអក្សររត់)
            </label>

            {/* Inputs: BG %, AI % */}
            <div className="grid grid-cols-2 gap-2 mt-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-gray-500 font-mono shrink-0">BG %</span>
                <input
                  id="burn-bg-percent"
                  type="number"
                  min="0"
                  max="100"
                  value={burnSubtitleConfig.bgPercent}
                  disabled={!burnSubtitleConfig.enabled}
                  onChange={(e) => updateBurnSubtitle({ bgPercent: Math.min(100, Math.max(0, parseInt(e.target.value, 10) || 0)) })}
                  className="w-full bg-[#1e222b] border border-gray-700 rounded text-center py-0.5 text-gray-200 font-mono disabled:opacity-40 text-xs"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-gray-500 font-mono shrink-0">AI %</span>
                <input
                  id="burn-ai-percent"
                  type="number"
                  min="0"
                  max="100"
                  value={burnSubtitleConfig.aiPercent}
                  disabled={!burnSubtitleConfig.enabled}
                  onChange={(e) => updateBurnSubtitle({ aiPercent: Math.min(100, Math.max(0, parseInt(e.target.value, 10) || 0)) })}
                  className="w-full bg-[#1e222b] border border-gray-700 rounded text-center py-0.5 text-gray-200 font-mono disabled:opacity-40 text-xs"
                />
              </div>
            </div>

            {/* Font & Size */}
            <div className="grid grid-cols-2 gap-2 mt-1">
              <div>
                <select
                  id="select-burn-font"
                  value={burnSubtitleConfig.font}
                  disabled={!burnSubtitleConfig.enabled}
                  onChange={(e) => updateBurnSubtitle({ font: e.target.value })}
                  className="w-full bg-[#1e222b] border border-gray-700 rounded px-1 py-0.5 text-gray-300 text-[10px] cursor-pointer disabled:opacity-40"
                >
                  <option value="Kantumruy Pro">Kantumruy Pro</option>
                  <option value="Noto Sans Khmer">Noto Sans Khmer</option>
                  <option value="Inter">Inter (Sans)</option>
                  <option value="Arial">Arial</option>
                  <option value="Helvetica">Helvetica</option>
                </select>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-[9px] text-gray-500 font-mono shrink-0">Size:</span>
                <input
                  id="burn-size-input"
                  type="number"
                  min="8"
                  max="48"
                  value={burnSubtitleConfig.size}
                  disabled={!burnSubtitleConfig.enabled}
                  onChange={(e) => updateBurnSubtitle({ size: parseInt(e.target.value, 10) || 12 })}
                  className="w-full bg-[#1e222b] border border-gray-700 rounded text-center py-0.5 text-gray-200 font-mono disabled:opacity-40 text-xs"
                />
              </div>
            </div>

            {/* Color, text opacity, shadow */}
            <div className="flex items-center justify-between gap-1.5 mt-1.5">
              <div className="flex items-center gap-1">
                <span className="text-[9px] text-gray-500">Color:</span>
                <input
                  id="burn-color-picker"
                  type="color"
                  value={burnSubtitleConfig.color}
                  disabled={!burnSubtitleConfig.enabled}
                  onChange={(e) => updateBurnSubtitle({ color: e.target.value })}
                  className="w-4 h-4 rounded cursor-pointer border border-gray-700"
                />
              </div>

              <div className="flex items-center gap-1.5 flex-1 max-w-[100px]">
                <span className="text-[9px] text-gray-500">Opacity</span>
                <input
                  id="burn-opacity-slider"
                  type="range"
                  min="20"
                  max="100"
                  value={burnSubtitleConfig.textOpacity}
                  disabled={!burnSubtitleConfig.enabled}
                  onChange={(e) => updateBurnSubtitle({ textOpacity: parseInt(e.target.value, 10) })}
                  className="w-full h-1 bg-gray-800 rounded appearance-none cursor-pointer accent-blue-500 disabled:opacity-40"
                />
              </div>

              <label className="flex items-center gap-1 cursor-pointer text-[9px] text-gray-400">
                <input
                  id="chk-burn-shadow"
                  type="checkbox"
                  checked={burnSubtitleConfig.shadow}
                  disabled={!burnSubtitleConfig.enabled}
                  onChange={(e) => updateBurnSubtitle({ shadow: e.target.checked })}
                  className="w-3 h-3 rounded bg-gray-900 border-gray-700 checked:bg-blue-500 cursor-pointer"
                />
                Shadow
              </label>
            </div>
          </div>

          {/* Apply Effects Button */}
          <button
            id="btn-apply-all-effects"
            onClick={onApplyEffects}
            className="w-full py-1.5 bg-[#a855f7] hover:bg-[#9333ea] active:scale-[0.98] transition-all text-white font-bold rounded shadow-sm text-center flex items-center justify-center gap-1 mt-auto"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Apply Effects
          </button>
        </div>

      </div>
    </div>
  );
}
