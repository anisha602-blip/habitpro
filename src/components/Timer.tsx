import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Check } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

interface TimerProps {
  onComplete: (seconds: number) => void;
  targetSeconds?: number;
}

export const Timer: React.FC<TimerProps> = ({ onComplete, targetSeconds = 0 }) => {
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isActive) {
      intervalRef.current = setInterval(() => {
        setSeconds(s => s + 1);
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isActive]);

  const toggle = () => setIsActive(!isActive);
  const reset = () => {
    setSeconds(0);
    setIsActive(false);
  };

  const formatTime = (s: number) => {
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const secs = s % 60;
    return `${hrs > 0 ? hrs.toString().padStart(2, '0') + ':' : ''}${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = targetSeconds > 0 ? Math.min((seconds / targetSeconds) * 100, 100) : 0;

  return (
    <div className="flex flex-col items-center gap-6 p-8 rounded-xl bg-[color:var(--bg-primary)] border border-zinc-100 dark:border-zinc-800/50 shadow-inner">
      <div className="text-5xl font-mono font-bold tracking-tighter tabular-nums text-[color:var(--text-primary)] font-mono">
        {formatTime(seconds)}
      </div>
      
      {targetSeconds > 0 && (
        <div className="w-full space-y-2">
          <div className="flex justify-between text-[10px] font-bold text-[color:var(--text-secondary)] uppercase tracking-widest px-1">
            <span>Progress</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="w-full h-3 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden p-0.5">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              className="h-full bg-emerald-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.3)]"
            />
          </div>
        </div>
      )}

      <div className="flex gap-4">
        <button
          onClick={toggle}
          className={cn(
            "w-16 h-16 rounded-[24px] flex items-center justify-center transition-all duration-500 shadow-xl",
            isActive 
              ? "bg-orange-500 text-white shadow-orange-500/30 hover:bg-orange-600" 
              : "bg-emerald-500 text-white shadow-emerald-500/30 hover:bg-emerald-600"
          )}
        >
          {isActive ? <Pause size={28} /> : <Play size={28} className="ml-1" />}
        </button>
        <button
          onClick={reset}
          className="w-16 h-16 rounded-[24px] bg-zinc-200 dark:bg-zinc-800 text-[color:var(--text-secondary)] hover:bg-zinc-300 dark:hover:bg-zinc-700 transition-all flex items-center justify-center"
        >
          <RotateCcw size={24} />
        </button>
        <button
          onClick={() => onComplete(seconds)}
          className="w-16 h-16 rounded-[24px] bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-200 dark:hover:bg-emerald-900/50 transition-all flex items-center justify-center"
        >
          <Check size={28} />
        </button>
      </div>
    </div>
  );
};
