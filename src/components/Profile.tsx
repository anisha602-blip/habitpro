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
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Profile Header */}
      <section className="premium-card p-12 rounded-[48px] bg-zinc-900/50 border border-white/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
        
        <div className="flex flex-col md:flex-row items-center gap-10 relative z-10">
          <div className="relative group">
            <div className="w-40 h-40 rounded-[48px] bg-zinc-800 border-4 border-white/10 overflow-hidden shadow-2xl group-hover:scale-105 transition-transform duration-500">
              {profile.profile_picture ? (
                <img src={profile.profile_picture} alt={profile.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-zinc-500">
                  <UserIcon size={64} />
                </div>
              )}
            </div>
            <button className="absolute -bottom-2 -right-2 w-12 h-12 bg-emerald-500 text-white rounded-2xl flex items-center justify-center shadow-xl hover:scale-110 transition-transform border-4 border-zinc-900">
              <Camera size={20} />
            </button>
          </div>

          <div className="flex-1 text-center md:text-left space-y-4">
            <div className="flex flex-col md:flex-row md:items-center gap-4">
              {isEditing ? (
                <input 
                  type="text" 
                  value={name} 
                  onChange={e => setName(e.target.value)}
                  className="bg-zinc-800 border-2 border-emerald-500/50 rounded-2xl px-6 py-3 font-bold text-3xl focus:ring-0 transition-all font-display"
                />
              ) : (
                <h1 className="text-4xl font-bold tracking-tight font-display">{profile.name}</h1>
              )}
              <div className="flex items-center justify-center md:justify-start gap-2">
                <span className="px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                  Zen Member
                </span>
              </div>
            </div>
            
            <div className="flex flex-wrap justify-center md:justify-start gap-6 text-zinc-500 font-medium">
              <div className="flex items-center gap-2">
                <Mail size={18} className="text-emerald-500" />
                <span>{profile.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar size={18} className="text-emerald-500" />
                <span>Joined {format(new Date(profile.created_at), 'MMM yyyy')}</span>
              </div>
            </div>

            <div className="pt-4 flex justify-center md:justify-start gap-4">
              {isEditing ? (
                <>
                  <button 
                    onClick={handleUpdate}
                    disabled={loading}
                    className="bg-emerald-500 text-white px-8 py-3 rounded-2xl font-bold text-sm shadow-xl shadow-emerald-500/20 hover:bg-emerald-600 transition-all flex items-center gap-2"
                  >
                    <Check size={18} />
                    <span>{loading ? 'Saving...' : 'Save Changes'}</span>
                  </button>
                  <button 
                    onClick={() => setIsEditing(false)}
                    className="bg-zinc-800 text-zinc-400 px-8 py-3 rounded-2xl font-bold text-sm hover:bg-zinc-700 transition-all flex items-center gap-2"
                  >
                    <X size={18} />
                    <span>Cancel</span>
                  </button>
                </>
              ) : (
                <button 
                  onClick={() => setIsEditing(true)}
                  className="bg-zinc-800 text-white px-8 py-3 rounded-2xl font-bold text-sm hover:bg-zinc-700 transition-all flex items-center gap-2 shadow-xl"
                >
                  <Edit2 size={18} />
                  <span>Edit Profile</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <div key={idx} className="premium-card p-8 rounded-[40px] bg-zinc-900/30 border border-white/5 space-y-4 group hover:scale-[1.02] transition-all duration-500">
            <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner transition-transform group-hover:rotate-12", stat.bg, stat.color)}>
              <stat.icon size={28} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em]">{stat.label}</p>
              <p className="text-3xl font-bold font-display mt-1">{stat.value}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Account Details */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="premium-card p-10 rounded-[48px] bg-zinc-900/30 border border-white/5 space-y-8">
          <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-500">Contact Information</h2>
          <div className="space-y-6">
            <div className="flex items-center justify-between p-6 bg-zinc-800/50 rounded-3xl group hover:bg-zinc-800 transition-all">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-zinc-700 rounded-2xl flex items-center justify-center text-zinc-400">
                  <Phone size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Phone Number</p>
                  {isEditing ? (
                    <input 
                      type="text" 
                      value={phone} 
                      onChange={e => setPhone(e.target.value)}
                      className="bg-transparent border-none p-0 font-bold text-white focus:ring-0 mt-1"
                      placeholder="Add phone number"
                    />
                  ) : (
                    <p className="font-bold text-white mt-1">{profile.phone_number || 'Not provided'}</p>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between p-6 bg-zinc-800/50 rounded-3xl group hover:bg-zinc-800 transition-all">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-zinc-700 rounded-2xl flex items-center justify-center text-zinc-400">
                  <Mail size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Email Address</p>
                  <p className="font-bold text-white mt-1">{profile.email}</p>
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
