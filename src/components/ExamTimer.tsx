import React, { useState, useEffect, useRef } from 'react';
import { 
  Timer, 
  Play, 
  Pause, 
  RotateCcw, 
  Plus, 
  Volume2, 
  VolumeX, 
  AlertTriangle, 
  CheckCircle,
  Clock
} from 'lucide-react';

interface ExamTimerProps {
  initialMinutes?: number;
  questionMarks?: number;
  onTimeExpired?: () => void;
}

export const ExamTimer: React.FC<ExamTimerProps> = ({
  initialMinutes = 10,
  questionMarks = 10,
  onTimeExpired
}) => {
  // Recommend 1 minute per mark for Leaving Cert (e.g. 10 marks = 10 mins, 25 marks = 25 mins)
  const recommendedMinutes = questionMarks ? Math.max(5, questionMarks) : initialMinutes;
  
  const [targetDuration, setTargetDuration] = useState<number>(recommendedMinutes * 60);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(recommendedMinutes * 60);
  const [isActive, setIsActive] = useState<boolean>(false);
  const [isSoundEnabled, setIsSoundEnabled] = useState<boolean>(true);
  const [hasExpired, setHasExpired] = useState<boolean>(false);
  const [customInputOpen, setCustomInputOpen] = useState<boolean>(false);
  const [customMins, setCustomMins] = useState<string>(recommendedMinutes.toString());

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Sync with questionMarks changes
  useEffect(() => {
    const newDuration = recommendedMinutes * 60;
    setTargetDuration(newDuration);
    setSecondsRemaining(newDuration);
    setIsActive(false);
    setHasExpired(false);
    setCustomMins(recommendedMinutes.toString());
  }, [recommendedMinutes]);

  // Audio chime using Web Audio API
  const playChime = () => {
    if (!isSoundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      // Dual tone chime: A5 (880Hz) to C#6 (1108Hz)
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(1108, now + 0.15);
      
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start(now);
      osc.stop(now + 0.8);
    } catch (e) {
      // Audio context might be restricted before user gesture
    }
  };

  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setSecondsRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            setIsActive(false);
            setHasExpired(true);
            playChime();
            if (onTimeExpired) onTimeExpired();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, isSoundEnabled, onTimeExpired]);

  const toggleTimer = () => {
    if (secondsRemaining === 0) {
      // restart
      setSecondsRemaining(targetDuration);
      setHasExpired(false);
      setIsActive(true);
    } else {
      setIsActive(!isActive);
    }
  };

  const resetTimer = (newSeconds?: number) => {
    setIsActive(false);
    setHasExpired(false);
    const duration = newSeconds !== undefined ? newSeconds : targetDuration;
    setTargetDuration(duration);
    setSecondsRemaining(duration);
  };

  const addOneMinute = () => {
    setSecondsRemaining((prev) => prev + 60);
    setTargetDuration((prev) => prev + 60);
    setHasExpired(false);
  };

  const handleCustomSet = (e: React.FormEvent) => {
    e.preventDefault();
    const mins = parseInt(customMins, 10);
    if (!isNaN(mins) && mins > 0) {
      resetTimer(mins * 60);
      setCustomInputOpen(false);
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const progressPercentage = targetDuration > 0
    ? Math.max(0, Math.min(100, (secondsRemaining / targetDuration) * 100))
    : 0;

  // Determine state colors
  const isUrgent = secondsRemaining > 0 && secondsRemaining <= 60;
  const isWarning = secondsRemaining > 60 && secondsRemaining <= 180;

  const getThemeColors = () => {
    if (hasExpired) {
      return {
        badgeBg: 'bg-rose-950/80 border-rose-800 text-rose-300',
        text: 'text-rose-400',
        progress: 'bg-rose-500',
        border: 'border-rose-500/50'
      };
    }
    if (isUrgent) {
      return {
        badgeBg: 'bg-rose-950/60 border-rose-800/80 text-rose-300',
        text: 'text-rose-400 animate-pulse',
        progress: 'bg-rose-500',
        border: 'border-rose-700/50'
      };
    }
    if (isWarning) {
      return {
        badgeBg: 'bg-amber-950/60 border-amber-800/80 text-amber-300',
        text: 'text-amber-400',
        progress: 'bg-amber-500',
        border: 'border-amber-700/50'
      };
    }
    return {
      badgeBg: 'bg-slate-900 border-slate-800 text-slate-300',
      text: 'text-emerald-400',
      progress: 'bg-emerald-500',
      border: 'border-slate-800'
    };
  };

  const colors = getThemeColors();

  const presets = [
    { label: '5m', mins: 5 },
    { label: '10m', mins: 10 },
    { label: '15m', mins: 15 },
    { label: '25m', mins: 25 },
  ];

  return (
    <div className={`p-3.5 sm:p-4 rounded-2xl bg-slate-900/90 border ${colors.border} transition-all shadow-sm space-y-3`}>
      {/* Top Header Row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className={`p-1.5 rounded-lg ${colors.badgeBg} border`}>
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-slate-200">
                Exam Pacing Timer
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 border border-slate-700">
                SEC Rule: 1 min / mark
              </span>
            </div>
            <span className="text-[11px] text-slate-400">
              {isActive ? 'Exam countdown in progress...' : hasExpired ? 'Time is up! Review your working.' : 'Set countdown to simulate real exam pressure'}
            </span>
          </div>
        </div>

        {/* Sound toggle */}
        <button
          onClick={() => setIsSoundEnabled(!isSoundEnabled)}
          className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors"
          title={isSoundEnabled ? 'Sound On' : 'Sound Muted'}
        >
          {isSoundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 text-slate-500" />}
        </button>
      </div>

      {/* Timer Display & Controls Row */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
        {/* Monospace Countdown Display */}
        <div className="flex items-baseline gap-3">
          <span className={`text-3xl sm:text-4xl font-mono font-extrabold tracking-tight ${colors.text}`}>
            {formatTime(secondsRemaining)}
          </span>
          <span className="text-xs font-mono text-slate-500">
            / {formatTime(targetDuration)}
          </span>
        </div>

        {/* Quick Presets & Custom Trigger */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {presets.map((p) => (
            <button
              key={p.mins}
              onClick={() => resetTimer(p.mins * 60)}
              className={`px-2 py-1 text-[11px] font-mono rounded-lg transition-colors border ${
                targetDuration === p.mins * 60 && !hasExpired
                  ? 'bg-emerald-950/80 border-emerald-700 text-emerald-300 font-bold'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {p.label}
            </button>
          ))}
          
          <button
            onClick={() => setCustomInputOpen(!customInputOpen)}
            className="px-2 py-1 text-[11px] font-mono rounded-lg bg-slate-950/60 border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          >
            Custom
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={addOneMinute}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors border border-slate-700"
            title="Add 1 Minute"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+1m</span>
          </button>

          <button
            onClick={() => resetTimer()}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors border border-slate-700"
            title="Reset Timer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={toggleTimer}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold text-xs transition-all shadow-md ${
              isActive
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-emerald-600 hover:bg-emerald-500 text-slate-950'
            }`}
          >
            {isActive ? (
              <>
                <Pause className="w-3.5 h-3.5 fill-current" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{secondsRemaining === 0 ? 'Restart' : secondsRemaining < targetDuration ? 'Resume' : 'Start Timer'}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Custom Duration Input Form */}
      {customInputOpen && (
        <form onSubmit={handleCustomSet} className="flex items-center gap-2 pt-2 border-t border-slate-800/80 animate-in fade-in">
          <span className="text-xs text-slate-400">Set minutes:</span>
          <input
            type="number"
            min="1"
            max="180"
            value={customMins}
            onChange={(e) => setCustomMins(e.target.value)}
            className="w-16 px-2 py-1 text-xs font-mono bg-slate-950 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-emerald-500"
          />
          <button
            type="submit"
            className="px-2.5 py-1 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-slate-950 rounded-lg transition-colors"
          >
            Apply
          </button>
          <button
            type="button"
            onClick={() => setCustomInputOpen(false)}
            className="px-2 py-1 text-xs text-slate-400 hover:text-slate-200"
          >
            Cancel
          </button>
        </form>
      )}

      {/* Progress Bar */}
      <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden border border-slate-800/80">
        <div
          className={`h-full ${colors.progress} transition-all duration-1000 ease-linear rounded-full`}
          style={{ width: `${progressPercentage}%` }}
        />
      </div>

      {/* Time Expired Notice */}
      {hasExpired && (
        <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-800/60 text-xs text-rose-200 flex items-center justify-between gap-2 animate-in fade-in">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>
              <strong>Exam Pacing Alert:</strong> Allocated time has expired. In the Leaving Cert, stop writing or conclude your final simplification step.
            </span>
          </div>
          <button
            onClick={() => resetTimer()}
            className="shrink-0 px-2.5 py-1 rounded-lg bg-rose-900 hover:bg-rose-800 text-rose-100 font-semibold transition-colors"
          >
            Reset
          </button>
        </div>
      )}
    </div>
  );
};
