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
    <div className="min-h-screen flex items-center justify-center bg-zinc-950 p-6">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-4">
          <div className="w-20 h-20 bg-emerald-500 rounded-[32px] flex items-center justify-center text-white mx-auto shadow-2xl shadow-emerald-500/20 animate-float">
            <Zap size={48} />
          </div>
          <h1 className="text-4xl font-bold tracking-tight font-display">ZenHabit Pro</h1>
          <p className="text-zinc-500 font-medium">Master your habits, master your life.</p>
        </div>

        <div className="premium-card p-10 rounded-[48px] space-y-8 border border-white/5 bg-zinc-900/50 backdrop-blur-xl">
          <div className="flex p-1 bg-zinc-800 rounded-2xl">
            <button 
              onClick={() => setIsLogin(true)}
              className={cn("flex-1 py-3 rounded-xl text-sm font-bold transition-all", isLogin ? "bg-zinc-700 text-white shadow-lg" : "text-zinc-500 hover:text-zinc-300")}
            >
              Sign In
            </button>
            <button 
              onClick={() => setIsLogin(false)}
              className={cn("flex-1 py-3 rounded-xl text-sm font-bold transition-all", !isLogin ? "bg-zinc-700 text-white shadow-lg" : "text-zinc-500 hover:text-zinc-300")}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleAuth} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest px-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-500" size={20} />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-zinc-800/50 border-2 border-transparent focus:border-emerald-500/50 rounded-2xl pl-14 pr-6 py-4 focus:ring-0 transition-all font-medium"
                  placeholder="name@example.com"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Password</label>
                {isLogin && (
                  <button type="button" onClick={handleResetPassword} className="text-[10px] font-bold text-emerald-500 hover:text-emerald-400 uppercase tracking-widest">
                    Forgot?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-500" size={20} />
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-zinc-800/50 border-2 border-transparent focus:border-emerald-500/50 rounded-2xl pl-14 pr-6 py-4 focus:ring-0 transition-all font-medium"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            {error && <p className="text-red-500 text-xs font-bold px-1">{error}</p>}

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-emerald-500 hover:bg-emerald-600 text-white py-5 rounded-3xl font-bold text-lg shadow-2xl shadow-emerald-500/20 transition-all active:scale-[0.98] disabled:opacity-50"
            >
              {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/5"></div></div>
            <div className="relative flex justify-center text-xs uppercase"><span className="bg-zinc-900 px-4 text-zinc-500 font-bold tracking-widest">Or continue with</span></div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <button 
              onClick={handleGoogleSignIn}
              className="flex items-center justify-center gap-3 bg-white text-zinc-950 py-4 rounded-3xl font-bold hover:bg-zinc-100 transition-all shadow-xl"
            >
              <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
              <span>Google Login</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
