import React, { useState } from 'react';
import { 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Square, 
  Play, 
  Pause, 
  Radio, 
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { useVoice } from '../hooks/useVoice';

interface SpeechDictationButtonProps {
  onTranscript: (text: string) => void;
  className?: string;
  disabled?: boolean;
}

export const SpeechDictationButton: React.FC<SpeechDictationButtonProps> = ({
  onTranscript,
  className = '',
  disabled = false
}) => {
  const { isListening, error, isSupported, startListening, stopListening } = useVoice();
  const [pulseActive, setPulseActive] = useState(false);

  const toggleListening = () => {
    if (isListening) {
      stopListening();
      setPulseActive(false);
    } else {
      setPulseActive(true);
      startListening((text) => {
        if (text) {
          onTranscript(text);
        }
      });
    }
  };

  if (!isSupported.stt) {
    return (
      <button
        type="button"
        disabled
        className={`p-2 rounded-xl bg-slate-800/40 text-slate-600 cursor-not-allowed ${className}`}
        title="Speech recognition not available in this browser"
      >
        <MicOff className="w-4 h-4" />
      </button>
    );
  }

  return (
    <div className="relative inline-flex items-center">
      <button
        type="button"
        disabled={disabled}
        onClick={toggleListening}
        className={`relative p-2 rounded-xl transition-all border flex items-center justify-center ${
          isListening
            ? 'bg-rose-600 hover:bg-rose-500 text-white border-rose-400 shadow-lg shadow-rose-950/50 animate-pulse'
            : 'bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white border-slate-700/80'
        } ${className}`}
        title={isListening ? 'Stop Recording' : 'Dictate with Voice'}
      >
        {isListening ? (
          <Radio className="w-4 h-4 animate-spin text-white" />
        ) : (
          <Mic className="w-4 h-4 text-emerald-400" />
        )}
      </button>

      {/* Floating Listening Indicator */}
      {isListening && (
        <div className="absolute bottom-full mb-2 right-0 sm:left-0 z-30 px-3 py-1.5 rounded-xl bg-rose-950/95 border border-rose-800 text-rose-200 text-xs font-medium whitespace-nowrap shadow-xl flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-rose-400 animate-ping" />
          <span>Listening... Speak your formula or question</span>
          <button
            type="button"
            onClick={stopListening}
            className="text-[10px] uppercase font-bold bg-rose-900/80 hover:bg-rose-800 px-1.5 py-0.5 rounded text-white"
          >
            Done
          </button>
        </div>
      )}
    </div>
  );
};

interface VoiceReadAloudButtonProps {
  textToRead: string;
  label?: string;
  className?: string;
}

export const VoiceReadAloudButton: React.FC<VoiceReadAloudButtonProps> = ({
  textToRead,
  label = 'Listen to Tutor',
  className = ''
}) => {
  const { isSpeaking, isSupported, speakText, stopSpeaking } = useVoice();

  if (!isSupported.tts || !textToRead) return null;

  const handleToggleSpeak = () => {
    if (isSpeaking) {
      stopSpeaking();
    } else {
      speakText(textToRead);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggleSpeak}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all border ${
        isSpeaking
          ? 'bg-sky-950/90 border-sky-600 text-sky-300 shadow-sm animate-pulse'
          : 'bg-slate-800/80 hover:bg-slate-700/80 border-slate-700/80 text-slate-300 hover:text-slate-100'
      } ${className}`}
      title={isSpeaking ? 'Stop speech readout' : 'Listen to step-by-step audio explanation'}
    >
      {isSpeaking ? (
        <>
          <Square className="w-3.5 h-3.5 fill-current text-sky-400" />
          <span>Stop Audio</span>
        </>
      ) : (
        <>
          <Volume2 className="w-3.5 h-3.5 text-sky-400" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
};
