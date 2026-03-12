import React, { useState } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup,
  sendPasswordResetEmail
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import { Zap, Mail, Lock, LogIn, UserPlus, Github } from 'lucide-react';
import { cn } from '../lib/utils';

const Auth: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleResetPassword = async () => {
    if (!email) {
      setError('Please enter your email first');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email);
      alert('Password reset email sent!');
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[color:var(--bg-primary)] p-4 sm:p-6 transition-colors duration-500">
      <div className="w-full max-w-md space-y-6 sm:y-8">
        <div className="text-center space-y-3 sm:space-y-4">
          <div className="w-16 h-16 sm:w-20 sm:h-20 bg-emerald-500 rounded-[28px] sm:rounded-[32px] flex items-center justify-center text-white mx-auto shadow-2xl shadow-emerald-500/20 animate-float">
            <Zap size={36} className="sm:hidden" />
            <Zap size={48} className="hidden sm:block" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight font-display text-[color:var(--text-primary)]">ZenHabit Pro</h1>
          <p className="text-[color:var(--text-secondary)] font-medium text-sm sm:text-base">Master your habits, master your life.</p>
        </div>

        <div className="premium-card p-6 sm:p-10 rounded-xl bg-[color:var(--bg-card)] shadow-md space-y-6 sm:space-y-8">
          <div className="flex p-1 bg-zinc-200 dark:bg-zinc-800 rounded-2xl">
            <button 
              onClick={() => setIsLogin(true)}
              className={cn("flex-1 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-bold transition-all", isLogin ? "bg-white dark:bg-zinc-700 text-[color:var(--text-primary)] shadow-lg" : "text-[color:var(--text-secondary)] hover:text-zinc-700 dark:hover:text-zinc-300")}
            >
              Sign In
            </button>
            <button 
              onClick={() => setIsLogin(false)}
              className={cn("flex-1 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-bold transition-all", !isLogin ? "bg-white dark:bg-zinc-700 text-[color:var(--text-primary)] shadow-lg" : "text-[color:var(--text-secondary)] hover:text-zinc-700 dark:hover:text-zinc-300")}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleAuth} className="space-y-5 sm:space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-[color:var(--text-secondary)] uppercase tracking-widest px-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" size={18} />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field pl-14 pr-6 py-3.5 sm:py-4"
                  placeholder="name@example.com"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="text-[10px] font-bold text-[color:var(--text-secondary)] uppercase tracking-widest">Password</label>
                {isLogin && (
                  <button type="button" onClick={handleResetPassword} className="text-[10px] font-bold text-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400 uppercase tracking-widest">
                    Forgot?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" size={18} />
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pl-14 pr-6 py-3.5 sm:py-4"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            {error && <p className="text-red-500 text-xs font-bold px-1">{error}</p>}

            <button 
              type="submit" 
              disabled={loading}
              className="w-full btn-primary py-4 sm:py-5 rounded-2xl sm:rounded-3xl text-base sm:text-lg"
            >
              {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-zinc-200 dark:border-white/5"></div></div>
            <div className="relative flex justify-center text-[10px] uppercase"><span className="bg-[color:var(--bg-card)] px-4 text-[color:var(--text-secondary)] font-bold tracking-widest">Or continue with</span></div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <button 
              onClick={handleGoogleSignIn}
              className="flex items-center justify-center gap-3 bg-[color:var(--bg-card)] text-[color:var(--text-primary)] py-3.5 sm:py-4 rounded-2xl sm:rounded-3xl font-bold hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-all shadow-lg border border-zinc-200 dark:border-transparent"
            >
              <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
              <span className="text-sm sm:text-base">Google Login</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
