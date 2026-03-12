import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot, collection, query, where } from 'firebase/firestore';
import { auth, db } from './firebase';
import { UserProfile, Habit, Completion } from './types';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import Profile from './components/Profile';
import Schedule from './components/Schedule';
import { LayoutGrid, User as UserIcon, Zap, LogOut, Moon, Sun, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [completions, setCompletions] = useState<Completion[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'schedule' | 'profile'>('dashboard');
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    });
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
      }
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setLoading(true);
      try {
        setUser(firebaseUser);
        if (firebaseUser) {
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (!userDoc.exists()) {
            const newProfile: UserProfile = {
              uid: firebaseUser.uid,
              name: firebaseUser.displayName || 'New User',
              email: firebaseUser.email || '',
              created_at: new Date().toISOString(),
              xp: 0,
              profile_picture: firebaseUser.photoURL || '',
            };
            await setDoc(doc(db, 'users', firebaseUser.uid), newProfile);
            setProfile(newProfile);
          } else {
            setProfile(userDoc.data() as UserProfile);
          }
        } else {
          setProfile(null);
        }
      } catch (error) {
        console.error("Auth state change error:", error);
      } finally {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user || !profile) {
      setHabits([]);
      return;
    }
    const q = query(collection(db, 'habits'), where('user_id', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setHabits(snapshot.docs.map(doc => doc.data() as Habit));
    }, (error) => {
      console.error("Habits snapshot error:", error);
    });
    return () => unsubscribe();
  }, [user, profile]);

  useEffect(() => {
    if (!user || !profile) {
      setCompletions([]);
      return;
    }
    const q = query(collection(db, 'completions'), where('user_id', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setCompletions(snapshot.docs.map(doc => doc.data() as Completion));
    }, (error) => {
      console.error("Completions snapshot error:", error);
    });
    return () => unsubscribe();
  }, [user, profile]);

  const toggleTheme = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    if (newMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[color:var(--bg-primary)] text-[color:var(--text-primary)] transition-colors duration-500">
        <div className="relative w-20 h-20 mb-8">
          <div className="absolute inset-0 border-4 border-emerald-500/20 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center text-emerald-500">
            <Zap size={32} className="animate-pulse" />
          </div>
        </div>
        <h2 className="text-xl font-bold font-display animate-pulse">Initializing ZenHabit...</h2>
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[color:var(--bg-primary)] text-[color:var(--text-primary)] transition-colors duration-500">
        <div className="relative w-20 h-20 mb-8">
          <div className="absolute inset-0 border-4 border-emerald-500/20 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center text-emerald-500">
            <Zap size={32} className="animate-pulse" />
          </div>
        </div>
        <h2 className="text-xl font-bold font-display animate-pulse">Loading Profile...</h2>
      </div>
    );
  }

  return (
    <div className={cn("min-h-screen pb-24 transition-colors duration-500 bg-[color:var(--bg-primary)] text-[color:var(--text-primary)]", isDarkMode ? "dark" : "")}>
      <header className="sticky top-0 z-30 glass px-4 sm:px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-xl sm:rounded-2xl flex items-center justify-center text-white shadow-xl shadow-emerald-500/30">
            <Zap size={24} className="sm:hidden" />
            <Zap size={28} className="hidden sm:block" />
          </div>
          <div>
            <h1 className="font-bold text-xl sm:text-2xl tracking-tight leading-none font-display text-zinc-900 dark:text-white">HabitPro</h1>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[9px] sm:text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest">
                Zen Habit Tracker
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <button onClick={toggleTheme} className="p-2 sm:p-2.5 rounded-xl sm:rounded-2xl hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-all text-zinc-500 hover:text-emerald-500">
            {isDarkMode ? <Sun size={20} className="sm:hidden" /> : <Moon size={20} className="sm:hidden" />}
            {isDarkMode ? <Sun size={22} className="hidden sm:block" /> : <Moon size={22} className="hidden sm:block" />}
          </button>
          <button onClick={() => auth.signOut()} className="p-2 sm:p-2.5 rounded-xl sm:rounded-2xl hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-all text-zinc-500 hover:text-red-500">
            <LogOut size={20} className="sm:hidden" />
            <LogOut size={22} className="hidden sm:block" />
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 mt-6 sm:mt-8 pb-32 sm:pb-40">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'dashboard' && (
            <Dashboard 
              habits={habits} 
              completions={completions} 
              profile={profile!} 
              onInstall={handleInstall}
              canInstall={!!deferredPrompt}
            />
          )}
          {activeTab === 'schedule' && <Schedule habits={habits} completions={completions} />}
          {activeTab === 'profile' && <Profile profile={profile!} habits={habits} completions={completions} />}
        </motion.div>
      </main>

      <nav className="fixed bottom-4 left-4 right-4 sm:bottom-6 sm:left-1/2 sm:-translate-x-1/2 sm:w-max glass border border-white/10 rounded-3xl px-6 sm:px-10 py-3 sm:py-4 flex items-center justify-around sm:gap-12 z-40 shadow-2xl">
        <button 
          onClick={() => setActiveTab('dashboard')}
          className={cn("flex flex-col items-center gap-1 transition-all duration-300", activeTab === 'dashboard' ? "text-emerald-500 scale-110" : "text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200")}
        >
          <LayoutGrid size={24} />
          <span className="text-[8px] sm:text-[9px] font-bold uppercase tracking-[0.15em]">Home</span>
        </button>
        <button 
          onClick={() => setActiveTab('schedule')}
          className={cn("flex flex-col items-center gap-1 transition-all duration-300", activeTab === 'schedule' ? "text-emerald-500 scale-110" : "text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200")}
        >
          <Clock size={24} />
          <span className="text-[8px] sm:text-[9px] font-bold uppercase tracking-[0.15em]">Schedule</span>
        </button>
        <button 
          onClick={() => setActiveTab('profile')}
          className={cn("flex flex-col items-center gap-1 transition-all duration-300", activeTab === 'profile' ? "text-emerald-500 scale-110" : "text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200")}
        >
          <UserIcon size={24} />
          <span className="text-[8px] sm:text-[9px] font-bold uppercase tracking-[0.15em]">Profile</span>
        </button>
      </nav>
    </div>
  );
};

export default App;
