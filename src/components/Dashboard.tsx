import React, { useState, useEffect, useCallback } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { format, subDays, eachDayOfInterval, parse, isAfter, addMinutes } from 'date-fns';
import { Habit, Completion, UserProfile } from '../types';
import { Plus, Check, Flame, Zap, TrendingUp, Calendar as CalendarIcon, ChevronRight, X, Download, Clock, Bell, BellOff, Trash2, AlertCircle, Sparkles } from 'lucide-react';
import { cn } from '../lib/utils';
import { doc, setDoc, deleteDoc, updateDoc, collection, query, where, getDocs, writeBatch, deleteField } from 'firebase/firestore';
import { db } from '../firebase';
import { motion, AnimatePresence } from 'motion/react';
import Heatmap from './Heatmap';
import Motivation from './Motivation';
import EmptyState from './EmptyState';
import AICoach from './AICoach';
import FocusMode from './FocusMode';
import HabitDetails from './HabitDetails';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface DashboardProps {
  habits: Habit[];
  completions: Completion[];
  profile: UserProfile;
  onInstall?: () => void;
  canInstall?: boolean;
}

const Dashboard: React.FC<DashboardProps> = ({ habits, completions, profile, onInstall, canInstall }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [selectedHabitId, setSelectedHabitId] = useState<string | null>(null);
  const [deletingHabitId, setDeletingHabitId] = useState<string | null>(null);
  const [activeFocusHabit, setActiveFocusHabit] = useState<Habit | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitCategory, setNewHabitCategory] = useState('Health');
  const [reminderTime, setReminderTime] = useState('08:00');
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderDays, setReminderDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [snoozedHabits, setSnoozedHabits] = useState<{ [key: string]: string }>({}); // habitId: snoozeUntil (ISO)
  const [activeReminder, setActiveReminder] = useState<Habit | null>(null);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
  };

  const handleDeleteHabit = async (habitId: string) => {
    try {
      // 1. Delete all related completions
      const completionsQuery = query(
        collection(db, 'completions'),
        where('habit_id', '==', habitId),
        where('user_id', '==', profile.uid)
      );
      const completionsSnapshot = await getDocs(completionsQuery);
      
      const batch = writeBatch(db);
      completionsSnapshot.docs.forEach((doc) => {
        batch.delete(doc.ref);
      });
      
      // 2. Delete the habit document
      batch.delete(doc(db, 'habits', habitId));
      
      await batch.commit();
      
      setDeletingHabitId(null);
      showToast('Habit deleted successfully.');
    } catch (error) {
      console.error('Error deleting habit:', error);
      showToast('Failed to delete habit. Please try again.', 'error');
    }
  };

  const checkReminders = useCallback(() => {
    const now = new Date();
    const currentTime = format(now, 'HH:mm');
    const currentDay = now.getDay();

    habits.forEach(habit => {
      if (!habit.reminder_enabled || !habit.reminder_time) return;
      if (habit.reminder_days && habit.reminder_days.length > 0 && !habit.reminder_days.includes(currentDay)) return;

      // Check if it's time
      if (habit.reminder_time === currentTime) {
        // Check if already completed today
        const today = format(now, 'yyyy-MM-dd');
        const isDone = completions.some(c => c.habit_id === habit.habit_id && c.date === today);
        if (isDone) return;

        // Check snooze
        const snoozeUntil = snoozedHabits[habit.habit_id];
        if (snoozeUntil && isAfter(new Date(snoozeUntil), now)) return;

        // Trigger notification
        if (Notification.permission === 'granted') {
          new Notification(`Time for ${habit.habit_name}!`, {
            body: "Consistency is key. You've got this!",
            icon: 'https://cdn-icons-png.flaticon.com/512/3064/3064155.png'
          });
        }
        setActiveReminder(habit);
      }
    });
  }, [habits, completions, snoozedHabits]);

  useEffect(() => {
    const interval = setInterval(checkReminders, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [checkReminders]);

  const handleSnooze = (minutes: number) => {
    if (!activeReminder) return;
    const snoozeUntil = addMinutes(new Date(), minutes).toISOString();
    setSnoozedHabits(prev => ({ ...prev, [activeReminder.habit_id]: snoozeUntil }));
    setActiveReminder(null);
  };

  const addHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitName) return;
    
    if (editingHabit) {
      const updateData: any = {
        habit_name: newHabitName,
        category: newHabitCategory,
        reminder_enabled: reminderEnabled,
        reminder_time: reminderEnabled ? reminderTime : deleteField(),
        reminder_days: reminderEnabled ? reminderDays : deleteField(),
      };
      await updateDoc(doc(db, 'habits', editingHabit.habit_id), updateData);
      setEditingHabit(null);
      showToast('Habit updated successfully');
    } else {
      const habitId = Math.random().toString(36).substr(2, 9);
      const habit: any = {
        habit_id: habitId,
        user_id: profile.uid,
        habit_name: newHabitName,
        category: newHabitCategory,
        frequency: 'daily',
        goal: 1,
        streak: 0,
        best_streak: 0,
        created_at: new Date().toISOString(),
        reminder_enabled: reminderEnabled,
        reminder_time: reminderEnabled ? reminderTime : null,
        reminder_days: reminderEnabled ? reminderDays : null,
      };

      await setDoc(doc(db, 'habits', habitId), habit);
      showToast('New habit created');
    }

    setNewHabitName('');
    setReminderEnabled(false);
    setIsAdding(false);
  };

  const handleEditHabit = (habit: Habit) => {
    setEditingHabit(habit);
    setNewHabitName(habit.habit_name);
    setNewHabitCategory(habit.category);
    setReminderEnabled(habit.reminder_enabled || false);
    setReminderTime(habit.reminder_time || '08:00');
    setReminderDays(habit.reminder_days || [0, 1, 2, 3, 4, 5, 6]);
    setSelectedHabitId(null);
    setIsAdding(true);
  };

  const toggleDay = (day: number) => {
    setReminderDays(prev => 
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const toggleCompletion = async (habitId: string) => {
    const today = format(new Date(), 'yyyy-MM-dd');
    const existing = completions.find(c => c.habit_id === habitId && c.date === today);

    if (existing) {
      await deleteDoc(doc(db, 'completions', existing.completion_id));
    } else {
      const completionId = Math.random().toString(36).substr(2, 9);
      const completion: Completion = {
        completion_id: completionId,
        habit_id: habitId,
        user_id: profile.uid,
        date: today,
        value: 1,
      };
      await setDoc(doc(db, 'completions', completionId), completion);
      
      await updateDoc(doc(db, 'users', profile.uid), {
        xp: (profile.xp || 0) + 10
      });

      // Clear snooze if completed
      if (snoozedHabits[habitId]) {
        const newSnoozes = { ...snoozedHabits };
        delete newSnoozes[habitId];
        setSnoozedHabits(newSnoozes);
      }
      if (activeReminder?.habit_id === habitId) {
        setActiveReminder(null);
      }
    }
  };

  const todayProgress = () => {
    if (habits.length === 0) return 0;
    const today = format(new Date(), 'yyyy-MM-dd');
    const doneToday = habits.filter(h => completions.some(c => c.habit_id === h.habit_id && c.date === today)).length;
    return Math.round((doneToday / habits.length) * 100);
  };

  const getWeeklyData = () => {
    const days = eachDayOfInterval({
      start: subDays(new Date(), 6),
      end: new Date()
    });

    const labels = days.map(day => format(day, 'EEE'));
    const data = days.map(day => {
      const dateStr = format(day, 'yyyy-MM-dd');
      return completions.filter(c => c.date === dateStr).length;
    });

    return {
      labels,
      datasets: [
        {
          label: 'Habits Completed',
          data,
          backgroundColor: 'rgba(16, 185, 129, 0.8)',
          borderRadius: 8,
          hoverBackgroundColor: 'rgba(16, 185, 129, 1)',
        },
      ],
    };
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: '#18181b',
        titleFont: { size: 12, weight: 'bold' as const },
        bodyFont: { size: 14, weight: 'bold' as const },
        padding: 12,
        cornerRadius: 12,
        displayColors: false,
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#71717a', font: { weight: 'bold' as const } },
      },
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#71717a', font: { weight: 'bold' as const }, stepSize: 1 },
      },
    },
  };

  const todaySchedule = habits
    .filter(h => h.reminder_enabled && h.reminder_time && (h.reminder_days?.includes(new Date().getDay()) || !h.reminder_days || h.reminder_days.length === 0))
    .sort((a, b) => (a.reminder_time || '').localeCompare(b.reminder_time || ''))
    .slice(0, 3);

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Reminder Notification UI */}
      <AnimatePresence>
        {activeReminder && (
          <motion.div 
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed bottom-24 left-6 right-6 z-50 premium-card p-6 bg-emerald-600 text-white rounded-[32px] shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md animate-pulse">
                <Bell size={28} />
              </div>
              <div>
                <h3 className="text-xl font-bold font-display text-white">Time for {activeReminder.habit_name}!</h3>
                <p className="text-sm text-white/90">Don't break the streak. You can do this!</p>
              </div>
            </div>
            <div className="flex items-center gap-3 w-full md:w-auto">
              <button 
                onClick={() => toggleCompletion(activeReminder.habit_id)}
                className="flex-1 md:flex-none bg-white text-emerald-600 px-6 py-3 rounded-2xl font-bold text-sm shadow-lg hover:bg-zinc-100 transition-all"
              >
                Complete
              </button>
              <div className="flex items-center gap-2">
                <button onClick={() => handleSnooze(5)} className="p-3 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-bold transition-all">5m</button>
                <button onClick={() => handleSnooze(10)} className="p-3 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-bold transition-all">10m</button>
                <button onClick={() => handleSnooze(30)} className="p-3 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-bold transition-all">30m</button>
              </div>
              <button onClick={() => setActiveReminder(null)} className="p-3 bg-white/10 hover:bg-white/20 rounded-xl transition-all">
                <X size={20} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Motivation & PWA */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Motivation />
        {canInstall && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="premium-card p-8 rounded-[40px] bg-emerald-500/10 border border-emerald-500/20 flex flex-col items-center justify-center text-center space-y-4"
          >
            <div className="w-12 h-12 bg-emerald-500 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Download size={24} />
            </div>
            <div>
              <h3 className="text-lg font-semibold font-display text-[color:var(--text-primary)]">Install HabitPro</h3>
              <p className="text-xs text-[color:var(--text-secondary)] mt-1">Add to your home screen for quick access.</p>
            </div>
            <button 
              onClick={onInstall}
              className="bg-emerald-500 text-white px-8 py-3 rounded-2xl font-bold text-sm shadow-xl shadow-emerald-500/20 hover:bg-emerald-600 transition-all active:scale-95"
            >
              Install Now
            </button>
          </motion.div>
        )}
      </div>

      {/* Hero Stats */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        <motion.div 
          whileHover={{ scale: 1.02 }}
          className="premium-card p-6 sm:p-8 rounded-[32px] sm:rounded-[40px] bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-2xl shadow-emerald-500/20 relative overflow-hidden group"
        >
          <div className="absolute -right-4 -top-4 w-24 h-24 sm:w-32 sm:h-32 bg-white/10 rounded-full group-hover:scale-150 transition-transform duration-700" />
          <div className="relative z-10 space-y-3 sm:space-y-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 bg-white/20 rounded-xl sm:rounded-2xl flex items-center justify-center backdrop-blur-md">
              <TrendingUp size={24} className="sm:hidden" />
              <TrendingUp size={28} className="hidden sm:block" />
            </div>
            <div>
              <p className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-white/90">Daily Momentum</p>
              <p className="text-3xl sm:text-4xl font-bold font-display mt-1">{todayProgress()}%</p>
            </div>
            <div className="h-1.5 sm:h-2 w-full bg-white/20 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${todayProgress()}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="h-full bg-white" 
              />
            </div>
          </div>
        </motion.div>

        <motion.div 
          whileHover={{ scale: 1.02 }}
          className="premium-card p-6 sm:p-8 rounded-xl bg-[color:var(--bg-card)] shadow-md space-y-3 sm:space-y-4 relative overflow-hidden group"
        >
          <div className="absolute -right-4 -top-4 w-24 h-24 sm:w-32 sm:h-32 bg-orange-500/5 rounded-full group-hover:scale-150 transition-transform duration-700" />
          <div className="w-12 h-12 sm:w-14 sm:h-14 bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-inner">
            <Flame size={24} className="sm:hidden" />
            <Flame size={28} className="hidden sm:block" />
          </div>
          <div>
            <p className="text-[10px] sm:text-xs font-bold text-[color:var(--text-secondary)] uppercase tracking-[0.2em]">Total XP Points</p>
            <p className="text-3xl sm:text-4xl font-bold font-display mt-1 text-[color:var(--text-primary)]">{profile.xp}</p>
          </div>
        </motion.div>

        <motion.div 
          whileHover={{ scale: 1.02 }}
          className="premium-card p-6 sm:p-8 rounded-xl bg-[color:var(--bg-card)] shadow-md space-y-3 sm:space-y-4 relative overflow-hidden group sm:col-span-2 lg:col-span-1"
        >
          <div className="absolute -right-4 -top-4 w-24 h-24 sm:w-32 sm:h-32 bg-blue-500/5 rounded-full group-hover:scale-150 transition-transform duration-700" />
          <div className="w-12 h-12 sm:w-14 sm:h-14 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-inner">
            <CalendarIcon size={24} className="sm:hidden" />
            <CalendarIcon size={28} className="hidden sm:block" />
          </div>
          <div>
            <p className="text-[10px] sm:text-xs font-bold text-[color:var(--text-secondary)] uppercase tracking-[0.2em]">Active Habits</p>
            <p className="text-3xl sm:text-4xl font-bold font-display mt-1 text-[color:var(--text-primary)]">{habits.length}</p>
          </div>
        </motion.div>
      </section>

      {/* Today's Schedule Summary */}
      {todaySchedule.length > 0 && (
        <section className="premium-card p-6 sm:p-8 rounded-xl bg-[color:var(--bg-card)] shadow-md space-y-4 sm:space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[color:var(--text-secondary)]">Today's Schedule</h2>
            <div className="flex items-center gap-2 text-emerald-500">
              <Clock size={14} />
              <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest">Upcoming</span>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
            {todaySchedule.map(habit => {
              const isDone = completions.some(c => c.habit_id === habit.habit_id && c.date === format(new Date(), 'yyyy-MM-dd'));
              return (
                <div key={habit.habit_id} className={cn(
                  "p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-zinc-200 dark:border-white/5 flex items-center justify-between transition-all",
                  isDone ? "bg-emerald-500/5" : "bg-[color:var(--bg-card)] shadow-sm"
                )}>
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="text-emerald-500 font-bold text-[10px] sm:text-xs">{habit.reminder_time}</div>
                    <div className="font-bold text-xs sm:text-sm truncate max-w-[100px] sm:max-w-[120px] text-[color:var(--text-primary)]">{habit.habit_name}</div>
                  </div>
                  {isDone && <Check size={14} className="text-emerald-500" />}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Heatmap */}
      <Heatmap completions={completions} />

      {/* AI Coach Section */}
      <section className="mb-12">
        <AICoach habits={habits} completions={completions} />
      </section>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Habit List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-[color:var(--text-secondary)]">Active Habits</h2>
            <button 
              onClick={() => setIsAdding(true)}
              className="group flex items-center gap-2 text-sm font-bold text-white bg-emerald-500 hover:bg-emerald-600 px-5 py-2.5 rounded-2xl transition-all shadow-lg shadow-emerald-500/20"
            >
              <Plus size={18} className="group-hover:rotate-90 transition-transform" /> 
              <span>New Habit</span>
            </button>
          </div>

          <div className="grid gap-3 sm:gap-4">
            <AnimatePresence mode="popLayout">
              {habits.map((habit) => {
                const today = format(new Date(), 'yyyy-MM-dd');
                const isDoneToday = completions.some(c => c.habit_id === habit.habit_id && c.date === today);
                
                return (
                  <motion.div 
                    layout
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    key={habit.habit_id}
                    className={cn(
                      "premium-card p-4 sm:p-6 rounded-xl bg-[color:var(--bg-card)] shadow-md flex items-center justify-between group transition-all duration-500",
                      isDoneToday ? "bg-emerald-500/5 border-emerald-500/20" : ""
                    )}
                  >
                    <div className="flex items-center gap-3 sm:gap-5">
                      <button 
                        onClick={() => toggleCompletion(habit.habit_id)}
                        className={cn(
                          "w-12 h-12 sm:w-16 sm:h-16 rounded-[18px] sm:rounded-[24px] flex items-center justify-center transition-all duration-500 relative overflow-hidden flex-shrink-0",
                          isDoneToday 
                            ? "bg-emerald-500 text-white shadow-xl shadow-emerald-500/30" 
                            : "bg-zinc-200 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500 hover:bg-zinc-300 dark:hover:bg-zinc-700 hover:scale-105"
                        )}
                      >
                        <AnimatePresence mode="wait">
                          {isDoneToday ? (
                            <motion.div
                              key="check"
                              initial={{ scale: 0, rotate: -45 }}
                              animate={{ scale: 1, rotate: 0 }}
                              exit={{ scale: 0, rotate: 45 }}
                            >
                              <Check size={24} className="sm:hidden" />
                              <Check size={32} className="hidden sm:block" />
                            </motion.div>
                          ) : (
                            <motion.div
                              key="dot"
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              exit={{ scale: 0 }}
                              className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-zinc-400 dark:bg-zinc-600"
                            />
                          )}
                        </AnimatePresence>
                      </button>
                      <div className="min-w-0">
                        <h3 className={cn("font-semibold text-base sm:text-xl tracking-tight transition-all font-display truncate text-[color:var(--text-primary)]", isDoneToday && "text-[color:var(--text-secondary)] line-through")}>
                          {habit.habit_name}
                        </h3>
                        <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-1">
                          <span className="text-[8px] sm:text-[10px] font-bold px-2 sm:py-1 rounded-full bg-zinc-200 dark:bg-zinc-800 text-[color:var(--text-secondary)] uppercase tracking-widest">
                            {habit.category}
                          </span>
                          <div className="flex items-center gap-1 text-[8px] sm:text-[10px] font-bold text-orange-500">
                            <Flame size={10} className="sm:w-3 sm:h-3" /> 
                            <span>{habit.streak || 0} DAY STREAK</span>
                          </div>
                          {habit.reminder_enabled && habit.reminder_time && (
                            <div className="flex items-center gap-1 text-[8px] sm:text-[10px] font-bold text-emerald-500">
                              <Bell size={10} className="sm:w-3 sm:h-3" />
                              <span>{habit.reminder_time}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 sm:gap-2">
                      {!isDoneToday && (
                        <button 
                          onClick={() => setActiveFocusHabit(habit)}
                          className="p-2 sm:p-3 text-emerald-500 hover:bg-emerald-500/10 rounded-xl sm:rounded-2xl transition-all flex items-center gap-2"
                          title="Start Focus Session"
                        >
                          <Zap size={18} className="sm:w-5 sm:h-5" />
                          <span className="text-[10px] font-bold uppercase tracking-widest hidden md:inline">Focus</span>
                        </button>
                      )}
                      <button 
                        onClick={() => setDeletingHabitId(habit.habit_id)}
                        className="p-2 sm:p-3 text-[color:var(--text-secondary)] hover:bg-red-500/10 hover:text-red-500 rounded-xl sm:rounded-2xl transition-all opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 size={18} className="sm:w-5 sm:h-5" />
                      </button>
                      <button 
                        onClick={() => setSelectedHabitId(habit.habit_id)}
                        className="p-2 sm:p-3 text-[color:var(--text-secondary)] hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-xl sm:rounded-2xl transition-all"
                      >
                        <ChevronRight size={20} className="sm:w-6 sm:h-6" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
            {habits.length === 0 && (
              <EmptyState type="dashboard" onAction={() => setIsAdding(true)} />
            )}
          </div>
        </div>

        {/* Analytics Sidebar */}
        <div className="space-y-6 sm:space-y-8">
          <section className="premium-card p-6 sm:p-8 rounded-xl bg-[color:var(--bg-card)] shadow-md space-y-4 sm:space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[color:var(--text-secondary)]">Weekly Activity</h2>
              <span className="text-[9px] sm:text-[10px] font-bold text-[color:var(--text-secondary)] uppercase tracking-widest">Last 7 Days</span>
            </div>
            <div className="h-[200px] sm:h-[240px] w-full">
              {completions.length > 0 ? (
                <Bar data={getWeeklyData()} options={chartOptions} />
              ) : (
                <EmptyState type="analytics" />
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Add/Edit Habit Modal */}
      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-zinc-950/80 backdrop-blur-md" 
              onClick={() => {
                setIsAdding(false);
                setEditingHabit(null);
                setNewHabitName('');
              }} 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-[color:var(--bg-card)] rounded-xl p-6 sm:p-10 shadow-md border border-zinc-200 dark:border-white/10 max-h-[90vh] overflow-y-auto scrollbar-hide"
            >
              <div className="flex items-center justify-between mb-6 sm:mb-8">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight font-display text-[color:var(--text-primary)]">{editingHabit ? 'Edit Habit' : 'New Habit'}</h2>
                <button onClick={() => {
                  setIsAdding(false);
                  setEditingHabit(null);
                  setNewHabitName('');
                }} className="p-2 sm:p-3 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl sm:rounded-2xl transition-all text-[color:var(--text-secondary)]">
                  <X size={24} className="sm:hidden" />
                  <X size={28} className="hidden sm:block" />
                </button>
              </div>

              <form onSubmit={addHabit} className="space-y-6 sm:space-y-8">
                <div className="space-y-2 sm:space-y-3">
                  <label className="text-[10px] font-bold text-[color:var(--text-secondary)] uppercase tracking-[0.2em] px-1">Habit Name</label>
                  <input 
                    autoFocus
                    type="text"
                    value={newHabitName}
                    onChange={e => setNewHabitName(e.target.value)}
                    placeholder="e.g. Morning Meditation"
                    className="input-field px-5 sm:px-6 py-4 sm:py-5 text-base sm:text-lg bg-[color:var(--bg-primary)] text-[color:var(--text-primary)] border-zinc-200 dark:border-white/10"
                  />
                </div>

                <div className="space-y-2 sm:space-y-3">
                  <label className="text-[10px] font-bold text-[color:var(--text-secondary)] uppercase tracking-[0.2em] px-1">Category</label>
                  <div className="flex flex-wrap gap-2 sm:gap-3">
                    {['Health', 'Mind', 'Work', 'Social', 'Finance'].map(cat => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setNewHabitCategory(cat)}
                        className={cn(
                          "px-4 sm:px-6 py-2 sm:py-3 rounded-xl sm:rounded-2xl text-[10px] sm:text-xs font-bold transition-all border-2",
                          newHabitCategory === cat 
                            ? "bg-emerald-500 text-white border-emerald-500 shadow-xl shadow-emerald-500/20" 
                            : "bg-zinc-100 dark:bg-zinc-800 text-[color:var(--text-secondary)] border-transparent hover:bg-zinc-200 dark:hover:bg-zinc-700"
                        )}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-5 sm:space-y-6 pt-4 border-t border-zinc-100 dark:border-white/5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={cn("p-2.5 sm:p-3 rounded-xl transition-all", reminderEnabled ? "bg-emerald-500/10 text-emerald-500" : "bg-zinc-100 dark:bg-zinc-800 text-[color:var(--text-secondary)]")}>
                        <Bell size={18} className="sm:w-5 sm:h-5" />
                      </div>
                      <div>
                        <p className="font-bold text-xs sm:text-sm text-[color:var(--text-primary)]">Daily Reminders</p>
                        <p className="text-[8px] sm:text-[10px] text-[color:var(--text-secondary)] font-bold uppercase tracking-widest">Get notified on your device</p>
                      </div>
                    </div>
                    <button 
                      type="button"
                      onClick={() => setReminderEnabled(!reminderEnabled)}
                      className={cn(
                        "w-10 sm:w-12 h-5 sm:h-6 rounded-full relative transition-all duration-300",
                        reminderEnabled ? "bg-emerald-500" : "bg-zinc-300 dark:bg-zinc-700"
                      )}
                    >
                      <div className={cn(
                        "absolute top-0.5 sm:top-1 w-4 h-4 bg-white rounded-full transition-all duration-300 shadow-sm",
                        reminderEnabled ? "left-5.5 sm:left-7" : "left-0.5 sm:left-1"
                      )} />
                    </button>
                  </div>

                  {reminderEnabled && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="space-y-5 sm:space-y-6 overflow-hidden"
                    >
                      <div className="space-y-2 sm:space-y-3">
                        <label className="text-[10px] font-bold text-[color:var(--text-secondary)] uppercase tracking-[0.2em] px-1">Reminder Time</label>
                        <input 
                          type="time"
                          value={reminderTime}
                          onChange={e => setReminderTime(e.target.value)}
                          className="input-field px-5 sm:px-6 py-4 sm:py-5 font-bold text-lg sm:text-xl bg-[color:var(--bg-primary)] text-[color:var(--text-primary)] border-zinc-200 dark:border-white/10"
                        />
                      </div>

                      <div className="space-y-2 sm:space-y-3">
                        <label className="text-[10px] font-bold text-[color:var(--text-secondary)] uppercase tracking-[0.2em] px-1">Repeat Days</label>
                        <div className="flex justify-between gap-1.5 sm:gap-2">
                          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => toggleDay(idx)}
                              className={cn(
                                "w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-bold transition-all border-2",
                                reminderDays.includes(idx)
                                  ? "bg-emerald-500 text-white border-emerald-500"
                                  : "bg-zinc-100 dark:bg-zinc-800 text-[color:var(--text-secondary)] border-transparent"
                              )}
                            >
                              {day}
                            </button>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </div>

                <button 
                  type="submit"
                  className="w-full btn-primary py-4 sm:py-6 rounded-2xl sm:rounded-[32px] text-lg sm:text-xl"
                >
                  {editingHabit ? 'Save Changes' : 'Create Habit'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Habit Details Modal */}
      <AnimatePresence>
        {selectedHabitId && habits.find(h => h.habit_id === selectedHabitId) && (
          <HabitDetails 
            habit={habits.find(h => h.habit_id === selectedHabitId)!}
            completions={completions}
            onClose={() => setSelectedHabitId(null)}
            onEdit={handleEditHabit}
            onDelete={(id) => {
              setSelectedHabitId(null);
              setDeletingHabitId(id);
            }}
          />
        )}
      </AnimatePresence>

      {/* Focus Mode Overlay */}
      <AnimatePresence>
        {activeFocusHabit && (
          <FocusMode 
            habit={activeFocusHabit}
            profile={profile}
            onClose={() => setActiveFocusHabit(null)}
            onComplete={(xp) => {
              setActiveFocusHabit(null);
              showToast(`Great work! You completed a focus session and earned ${xp} XP.`);
            }}
          />
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deletingHabitId && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-zinc-950/90 backdrop-blur-sm" 
              onClick={() => setDeletingHabitId(null)} 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-sm bg-[color:var(--bg-card)] rounded-xl p-8 shadow-md border border-zinc-200 dark:border-white/10 text-center space-y-6"
            >
              <div className="w-16 h-16 bg-red-500/10 text-red-500 rounded-3xl flex items-center justify-center mx-auto">
                <AlertCircle size={32} />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-semibold font-display text-[color:var(--text-primary)]">Delete Habit?</h2>
                <p className="text-[color:var(--text-secondary)] text-sm">This will permanently remove the habit and all its completion history. This action cannot be undone.</p>
              </div>
              <div className="flex flex-col gap-3">
                <button 
                  onClick={() => handleDeleteHabit(deletingHabitId)}
                  className="w-full bg-red-500 text-white py-4 rounded-2xl font-bold hover:bg-red-600 transition-all active:scale-[0.98]"
                >
                  Delete Permanently
                </button>
                <button 
                  onClick={() => setDeletingHabitId(null)}
                  className="w-full bg-zinc-800 text-zinc-400 py-4 rounded-2xl font-bold hover:bg-zinc-700 transition-all"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div 
            initial={{ opacity: 0, y: 20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 20, x: '-50%' }}
            className={cn(
              "fixed bottom-28 left-1/2 z-[70] px-6 py-3 rounded-2xl font-bold text-sm shadow-2xl flex items-center gap-3 min-w-[280px]",
              toast.type === 'success' ? "bg-emerald-500 text-white" : "bg-red-500 text-white"
            )}
          >
            {toast.type === 'success' ? <Check size={18} /> : <AlertCircle size={18} />}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Dashboard;
