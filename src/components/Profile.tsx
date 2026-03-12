import React, { useState } from 'react';
import { UserProfile, Habit, Completion } from '../types';
import { User as UserIcon, Mail, Phone, Calendar, Camera, Edit2, Check, X, Shield, Award, TrendingUp, Flame } from 'lucide-react';
import { cn } from '../lib/utils';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { format } from 'date-fns';

interface ProfileProps {
  profile: UserProfile;
  habits: Habit[];
  completions: Completion[];
}

const Profile: React.FC<ProfileProps> = ({ profile, habits, completions }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone_number || '');
  const [loading, setLoading] = useState(false);

  const handleUpdate = async () => {
    setLoading(true);
    try {
      await updateDoc(doc(db, 'users', profile.uid), {
        name,
        phone_number: phone
      });
      setIsEditing(false);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const stats = [
    { label: 'Total Completions', value: completions.length, icon: Check, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { label: 'Active Habits', value: habits.length, icon: TrendingUp, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { label: 'Total XP', value: profile.xp, icon: Award, color: 'text-orange-500', bg: 'bg-orange-500/10' },
    { label: 'Current Level', value: Math.floor(profile.xp / 100) + 1, icon: Shield, color: 'text-purple-500', bg: 'bg-purple-500/10' },
  ];

  return (
    <div className="space-y-6 sm:space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Profile Header */}
      <section className="premium-card p-6 sm:p-12 rounded-[32px] sm:rounded-[48px] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 sm:w-64 sm:h-64 bg-emerald-500/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
        
        <div className="flex flex-col md:flex-row items-center gap-6 sm:gap-10 relative z-10">
          <div className="relative group">
            <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-[32px] sm:rounded-[48px] bg-zinc-100 dark:bg-zinc-800 border-4 border-white/10 dark:border-white/5 overflow-hidden shadow-2xl group-hover:scale-105 transition-transform duration-500">
              {profile.profile_picture ? (
                <img src={profile.profile_picture} alt={profile.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-zinc-400 dark:text-zinc-500">
                  <UserIcon size={48} className="sm:w-16 sm:h-16" />
                </div>
              )}
            </div>
            <button className="absolute -bottom-1 -right-1 sm:-bottom-2 sm:-right-2 w-10 h-10 sm:w-12 sm:h-12 bg-emerald-500 text-white rounded-xl sm:rounded-2xl flex items-center justify-center shadow-xl hover:scale-110 transition-transform border-4 border-white dark:border-zinc-900">
              <Camera size={18} className="sm:w-5 sm:h-5" />
            </button>
          </div>

          <div className="flex-1 text-center md:text-left space-y-3 sm:space-y-4">
            <div className="flex flex-col md:flex-row md:items-center gap-3 sm:gap-4">
              {isEditing ? (
                <input 
                  type="text" 
                  value={name} 
                  onChange={e => setName(e.target.value)}
                  className="bg-zinc-100 dark:bg-zinc-800 border-2 border-emerald-500/50 rounded-xl sm:rounded-2xl px-4 sm:px-6 py-2 sm:py-3 font-bold text-2xl sm:text-3xl focus:ring-0 transition-all font-display text-zinc-900 dark:text-white w-full max-w-sm"
                />
              ) : (
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight font-display text-zinc-900 dark:text-white">{profile.name}</h1>
              )}
              <div className="flex items-center justify-center md:justify-start gap-2">
                <span className="px-3 sm:px-4 py-1 sm:py-1.5 rounded-full text-[9px] sm:text-[10px] font-bold uppercase tracking-widest bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                  Zen Member
                </span>
              </div>
            </div>
            
            <div className="flex flex-wrap justify-center md:justify-start gap-4 sm:gap-6 text-zinc-500 dark:text-zinc-400 font-medium text-sm sm:text-base">
              <div className="flex items-center gap-2">
                <Mail size={16} className="text-emerald-500 sm:w-[18px] sm:h-[18px]" />
                <span>{profile.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar size={16} className="text-emerald-500 sm:w-[18px] sm:h-[18px]" />
                <span>Joined {format(new Date(profile.created_at), 'MMM yyyy')}</span>
              </div>
            </div>

            <div className="pt-2 sm:pt-4 flex justify-center md:justify-start gap-3 sm:gap-4">
              {isEditing ? (
                <>
                  <button 
                    onClick={handleUpdate}
                    disabled={loading}
                    className="btn-primary px-6 sm:px-8 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl text-xs sm:text-sm flex items-center gap-2"
                  >
                    <Check size={16} className="sm:w-[18px] sm:h-[18px]" />
                    <span>{loading ? 'Saving...' : 'Save Changes'}</span>
                  </button>
                  <button 
                    onClick={() => setIsEditing(false)}
                    className="bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 px-6 sm:px-8 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl font-bold text-xs sm:text-sm hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-all flex items-center gap-2"
                  >
                    <X size={16} className="sm:w-[18px] sm:h-[18px]" />
                    <span>Cancel</span>
                  </button>
                </>
              ) : (
                <button 
                  onClick={() => setIsEditing(true)}
                  className="bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white px-6 sm:px-8 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl font-bold text-xs sm:text-sm hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-all flex items-center gap-2 shadow-xl border border-zinc-200 dark:border-white/5"
                >
                  <Edit2 size={16} className="sm:w-[18px] sm:h-[18px]" />
                  <span>Edit Profile</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {stats.map((stat, idx) => (
          <div key={idx} className="premium-card p-6 sm:p-8 rounded-[32px] sm:rounded-[40px] space-y-3 sm:space-y-4 group hover:scale-[1.02] transition-all duration-500">
            <div className={cn("w-12 h-12 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-inner transition-transform group-hover:rotate-12", stat.bg, stat.color)}>
              <stat.icon size={24} className="sm:w-7 sm:h-7" />
            </div>
            <div>
              <p className="text-[9px] sm:text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-[0.2em]">{stat.label}</p>
              <p className="text-2xl sm:text-3xl font-bold font-display mt-1 text-zinc-900 dark:text-white">{stat.value}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Account Details */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        <div className="premium-card p-8 sm:p-10 rounded-[32px] sm:rounded-[48px] space-y-6 sm:space-y-8">
          <h2 className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">Contact Information</h2>
          <div className="space-y-4 sm:space-y-6">
            <div className="flex items-center justify-between p-4 sm:p-6 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl sm:rounded-3xl group hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all border border-zinc-100 dark:border-white/5">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-zinc-100 dark:bg-zinc-700 rounded-xl sm:rounded-2xl flex items-center justify-center text-zinc-400 dark:text-zinc-500">
                  <Phone size={18} className="sm:w-5 sm:h-5" />
                </div>
                <div>
                  <p className="text-[9px] sm:text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest">Phone Number</p>
                  {isEditing ? (
                    <input 
                      type="text" 
                      value={phone} 
                      onChange={e => setPhone(e.target.value)}
                      className="bg-transparent border-none p-0 font-bold text-zinc-900 dark:text-white focus:ring-0 mt-1 text-sm sm:text-base"
                      placeholder="Add phone number"
                    />
                  ) : (
                    <p className="font-bold text-zinc-900 dark:text-white mt-1 text-sm sm:text-base">{profile.phone_number || 'Not provided'}</p>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between p-4 sm:p-6 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl sm:rounded-3xl group hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all border border-zinc-100 dark:border-white/5">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-zinc-100 dark:bg-zinc-700 rounded-xl sm:rounded-2xl flex items-center justify-center text-zinc-400 dark:text-zinc-500">
                  <Mail size={18} className="sm:w-5 sm:h-5" />
                </div>
                <div>
                  <p className="text-[9px] sm:text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest">Email Address</p>
                  <p className="font-bold text-zinc-900 dark:text-white mt-1 text-sm sm:text-base">{profile.email}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Profile;
