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
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'habits'), where('user_id', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setHabits(snapshot.docs.map(doc => doc.data() as Habit));
    });
    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'completions'), where('user_id', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setCompletions(snapshot.docs.map(doc => doc.data() as Completion));
    });
    return () => unsubscribe();
  }, [user]);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-emerald-500" />
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  return (
    <div className={cn("min-h-screen pb-24 transition-colors duration-300", isDarkMode ? "bg-zinc-950 text-white" : "bg-zinc-50 text-zinc-900")}>
      <header className="sticky top-0 z-30 glass px-6 py-5 flex items-center justify-between border-b border-white/5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-emerald-500/30">
            <Zap size={28} />
          </div>
          <div>
            <h1 className="font-bold text-2xl tracking-tight leading-none font-display">HabitPro</h1>
            <div className="flex items-center gap-2 mt-1.5">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                Zen Habit Tracker
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={toggleTheme} className="p-2.5 rounded-2xl hover:bg-zinc-800 transition-all text-zinc-500 hover:text-emerald-500">
            {isDarkMode ? <Sun size={22} /> : <Moon size={22} />}
          </button>
          <button onClick={() => auth.signOut()} className="p-2.5 rounded-2xl hover:bg-zinc-800 transition-all text-zinc-500 hover:text-red-500">
            <LogOut size={22} />
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 mt-8">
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
      </main>

      <nav className="fixed bottom-0 left-0 right-0 glass border-t border-white/5 px-8 py-5 flex items-center justify-around z-40">
        <button 
          onClick={() => setActiveTab('dashboard')}
          className={cn("flex flex-col items-center gap-1.5 transition-all duration-300", activeTab === 'dashboard' ? "text-emerald-500 scale-110" : "text-zinc-400 hover:text-zinc-600")}
        >
          <LayoutGrid size={26} />
          <span className="text-[9px] font-bold uppercase tracking-[0.2em]">Dashboard</span>
        </button>
        <button 
          onClick={() => setActiveTab('schedule')}
          className={cn("flex flex-col items-center gap-1.5 transition-all duration-300", activeTab === 'schedule' ? "text-emerald-500 scale-110" : "text-zinc-400 hover:text-zinc-600")}
        >
          <Clock size={26} />
          <span className="text-[9px] font-bold uppercase tracking-[0.2em]">Schedule</span>
        </button>
        <button 
          onClick={() => setActiveTab('profile')}
          className={cn("flex flex-col items-center gap-1.5 transition-all duration-300", activeTab === 'profile' ? "text-emerald-500 scale-110" : "text-zinc-400 hover:text-zinc-600")}
        >
          <UserIcon size={26} />
          <span className="text-[9px] font-bold uppercase tracking-[0.2em]">Profile</span>
        </button>
      </nav>
    </div>
  );
};

export default App;
