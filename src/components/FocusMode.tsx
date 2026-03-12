import React, { useState, useEffect, useCallback } from 'react';
import { Habit, UserProfile } from '../types';
import { X, Play, Pause, RotateCcw, CheckCircle2, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { doc, setDoc, updateDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';

interface FocusModeProps {
  habit: Habit;
  profile: UserProfile;
  onClose: () => void;
  onComplete: (xpEarned: number) => void;
}

const FocusMode: React.FC<FocusModeProps> = ({ habit, profile, onClose, onComplete }) => {
  const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 minutes
  const [isActive, setIsActive] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [sessionCompleted, setSessionCompleted] = useState(false);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleComplete = useCallback(async () => {
    setIsActive(false);
    setSessionCompleted(true);

    const xpEarned = 10;
    const sessionId = crypto.randomUUID();
    const now = new Date();

    try {
      // Save focus session
      await setDoc(doc(db, 'focus_sessions', sessionId), {
        session_id: sessionId,
        user_id: profile.uid,
        habit_id: habit.habit_id,
        start_time: new Date(now.getTime() - 25 * 60 * 1000).toISOString(),
        end_time: now.toISOString(),
        duration: 25,
        completed: true,
        created_at: serverTimestamp()
      });

      // Update user XP
      await updateDoc(doc(db, 'users', profile.uid), {
        xp: profile.xp + xpEarned
      });

      // Mark habit as completed for today if not already
      const today = new Date().toISOString().split('T')[0];
      const completionId = `${habit.habit_id}_${today}`;
      await setDoc(doc(db, 'completions', completionId), {
        completion_id: completionId,
        habit_id: habit.habit_id,
        user_id: profile.uid,
        date: today,
        value: 1
      });

      onComplete(xpEarned);
    } catch (error) {
      console.error('Error saving focus session:', error);
    }
  }, [habit, profile, onComplete]);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      if (!isBreak) {
        handleComplete();
      } else {
        setIsBreak(false);
        setTimeLeft(25 * 60);
        setIsActive(false);
      }
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, timeLeft, isBreak, handleComplete]);

  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(25 * 60);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-zinc-950/90 backdrop-blur-2xl"
      />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative w-full max-w-xl bg-zinc-900 rounded-[48px] p-12 shadow-2xl border border-white/10 text-center space-y-12"
      >
        <button 
          onClick={onClose}
          className="absolute top-8 right-8 p-3 hover:bg-zinc-800 rounded-2xl transition-all text-zinc-500"
        >
          <X size={24} />
        </button>

        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500/10 text-emerald-500 rounded-full text-xs font-bold uppercase tracking-widest">
            <Zap size={14} />
            Focus Mode Active
          </div>
          <h2 className="text-4xl font-bold font-display tracking-tight">{habit.habit_name}</h2>
          <p className="text-zinc-500 font-medium">Stay focused for 25 minutes to complete this habit.</p>
        </div>

        <div className="relative py-12">
          <div className="text-[120px] font-bold font-display tracking-tighter leading-none tabular-nums text-white">
            {formatTime(timeLeft)}
          </div>
          <div className="absolute inset-0 flex items-center justify-center -z-10">
            <div className={cn(
              "w-64 h-64 rounded-full blur-[100px] transition-all duration-1000",
              isActive ? "bg-emerald-500/20" : "bg-zinc-500/10"
            )} />
          </div>
        </div>

        <div className="flex items-center justify-center gap-6">
          <button 
            onClick={resetTimer}
            className="p-6 bg-zinc-800 text-zinc-400 rounded-3xl hover:bg-zinc-700 transition-all"
          >
            <RotateCcw size={28} />
          </button>
          
          <button 
            onClick={toggleTimer}
            className={cn(
              "w-24 h-24 rounded-[32px] flex items-center justify-center transition-all shadow-2xl active:scale-95",
              isActive 
                ? "bg-zinc-800 text-white hover:bg-zinc-700" 
                : "bg-emerald-500 text-white hover:bg-emerald-600 shadow-emerald-500/20"
            )}
          >
            {isActive ? <Pause size={40} fill="currentColor" /> : <Play size={40} fill="currentColor" className="ml-1" />}
          </button>

          <button 
            onClick={onClose}
            className="p-6 bg-zinc-800 text-zinc-400 rounded-3xl hover:bg-zinc-700 transition-all"
          >
            <CheckCircle2 size={28} />
          </button>
        </div>

        <AnimatePresence>
          {sessionCompleted && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute inset-0 bg-zinc-900 rounded-[48px] flex flex-center items-center justify-center p-12 z-10"
            >
              <div className="space-y-8 text-center">
                <div className="w-24 h-24 bg-emerald-500 text-white rounded-[32px] flex items-center justify-center mx-auto shadow-2xl shadow-emerald-500/20">
                  <CheckCircle2 size={48} />
                </div>
                <div className="space-y-3">
                  <h3 className="text-3xl font-bold font-display">Session Complete!</h3>
                  <p className="text-zinc-400 font-medium">Great work! You completed a focus session and earned 10 XP.</p>
                </div>
                <button 
                  onClick={onClose}
                  className="w-full bg-emerald-500 text-white py-5 rounded-3xl font-bold text-lg hover:bg-emerald-600 transition-all"
                >
                  Back to Dashboard
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default FocusMode;
