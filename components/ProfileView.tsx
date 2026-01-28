
import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { audio } from '../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const ProfileView: React.FC<Props> = ({ user, setUser }) => {
  const [isRerolling, setIsRerolling] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({ username: user.username, bio: user.bio });
  const [timeLeft, setTimeLeft] = useState("");
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    const checkStandalone = () => {
      const isPWA = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone;
      setIsStandalone(!!isPWA);
    };
    
    checkStandalone();
    window.addEventListener('appinstalled', checkStandalone);
    
    const timer = setInterval(() => {
      const now = new Date();
      const endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 999);
      const diff = endOfDay.getTime() - now.getTime();
      
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((diff % (1000 * 60)) / 1000);
      
      setTimeLeft(`${hours}h ${mins}m ${secs}s`);
    }, 1000);

    return () => {
      clearInterval(timer);
      window.removeEventListener('appinstalled', checkStandalone);
    };
  }, []);
  
  const handleRerollAvatar = () => {
    if (user.laughs < 50) {
      audio.playBuzz();
      alert("Need 50 Laughs to re-roll!");
      return;
    }
    audio.playSlideWhistle();
    setIsRerolling(true);
    setTimeout(() => {
      const newAvatar = `https://picsum.photos/seed/${Math.random()}/200`;
      setUser(prev => ({ ...prev, avatar: newAvatar, laughs: prev.laughs - 50 }));
      setIsRerolling(false);
    }, 800);
  };

  const handleSaveProfile = () => {
    audio.playPop();
    setUser(prev => ({ ...prev, username: editData.username, bio: editData.bio }));
    setIsEditing(false);
  };

  return (
    <div className="p-4 space-y-6 pb-32 animate-in fade-in duration-500">
      {/* Native Install Hint */}
      {!isStandalone ? (
        <div className="bg-sky-400/10 border border-sky-400/30 p-4 rounded-3xl flex items-center gap-4 animate-bounce shadow-lg shadow-sky-400/5">
          <div className="w-10 h-10 rounded-full chaos-gradient flex items-center justify-center text-white shrink-0 shadow-lg">
             <i className="fa-solid fa-download"></i>
          </div>
          <div className="flex-1">
            <p className="text-[10px] font-black text-sky-400 uppercase tracking-widest">Install LOLVERSE</p>
            <p className="text-[9px] text-slate-400 leading-tight">Add to home screen for a full chaos experience without browser bars!</p>
          </div>
        </div>
      ) : (
        <div className="bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-2xl flex items-center justify-center gap-2">
          <i className="fa-solid fa-circle-check text-emerald-500 text-[10px]"></i>
          <span className="text-[8px] font-black text-emerald-500 uppercase tracking-widest">Standalone App Active</span>
        </div>
      )}

      {/* Social Header Card */}
      <div className="bg-slate-800/80 rounded-[2.5rem] p-8 border border-white/5 shadow-2xl relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-full h-24 chaos-gradient opacity-10 blur-3xl"></div>
        
        <div className="flex flex-col items-center">
          <div className="relative mb-4 group/avatar">
            <div className="absolute -inset-1.5 chaos-gradient rounded-[2.8rem] blur-sm opacity-30 group-hover/avatar:opacity-60 transition duration-500"></div>
            <img 
              src={user.avatar} 
              alt={user.username} 
              className={`relative w-32 h-32 rounded-[2.5rem] border-4 border-slate-900 shadow-2xl object-cover transition-all ${isRerolling ? 'scale-90 blur-sm rotate-12' : 'scale-100 blur-0 rotate-0'}`}
            />
            <button 
              onClick={handleRerollAvatar}
              className="absolute -bottom-1 -right-1 bg-sky-500 text-white w-9 h-9 rounded-xl flex items-center justify-center font-bold text-lg shadow-lg border-2 border-slate-900 hover:scale-110 active:scale-90 transition-all z-10"
            >
              <i className={`fa-solid fa-camera-rotate ${isRerolling ? 'animate-spin' : ''}`}></i>
            </button>
          </div>

          <div className="text-center w-full space-y-2">
            {isEditing ? (
              <div className="space-y-3 animate-in zoom-in-95">
                <input 
                  value={editData.username}
                  onChange={(e) => setEditData({...editData, username: e.target.value})}
                  className="w-full bg-slate-900/50 border border-sky-400/50 rounded-xl px-4 py-2 text-center text-white font-fun font-bold focus:outline-none"
                  placeholder="Funny Alias"
                />
                <textarea 
                  value={editData.bio}
                  onChange={(e) => setEditData({...editData, bio: e.target.value})}
                  className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-2 text-center text-slate-300 text-sm focus:outline-none"
                  placeholder="Your humor bio..."
                  rows={2}
                />
                <button 
                  onClick={handleSaveProfile}
                  className="w-full bg-sky-500 text-white font-bold py-2 rounded-xl text-sm shadow-lg shadow-sky-500/20 active:scale-95 transition-all"
                >
                  Confirm Persona
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-center gap-2 group cursor-pointer" onClick={() => setIsEditing(true)}>
                  <h2 className="text-3xl font-fun font-bold text-white tracking-tight">@{user.username}</h2>
                  <i className="fa-solid fa-pencil text-[10px] text-slate-600 group-hover:text-sky-400 transition-colors"></i>
                  {user.streak >= 7 && (
                    <div className="relative">
                      <i className="fa-solid fa-fire text-orange-500 animate-pulse"></i>
                      <span className="absolute -top-1.5 -right-1.5 bg-white text-orange-500 text-[8px] font-black rounded-full px-1 shadow-sm">
                        {user.streak}
                      </span>
                    </div>
                  )}
                </div>
                <p className="text-slate-400 text-sm max-w-[240px] mx-auto italic">"{user.bio}"</p>
                
                <div className="flex justify-center gap-6 mt-4 py-3 border-y border-white/5">
                  <div className="text-center">
                    <p className="text-lg font-black text-white">{user.followers}</p>
                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Followers</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-black text-white">{user.following}</p>
                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Following</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-black text-sky-400">{user.level}</p>
                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Rank</p>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Stats Quick Grid */}
      <div className="grid grid-cols-4 gap-2">
        <StatPill value={user.laughs} icon="fa-face-laugh-squint" label="Laughs" color="text-yellow-400" />
        <StatPill value={user.wins} icon="fa-trophy" label="Wins" color="text-sky-400" />
        <StatPill value={user.streak} icon="fa-fire" label="Streak" color="text-orange-500" />
        <StatPill value={`${user.accuracy}%`} icon="fa-bullseye" label="Accuracy" color="text-pink-500" />
      </div>

      {/* Daily Challenges Section */}
      <div className="space-y-3">
        <div className="flex justify-between items-end px-2">
           <div className="flex flex-col">
             <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Daily Challenges</h3>
             <div className="flex items-center gap-2 mt-1">
               <div className="flex gap-1">
                 {[1, 2, 3, 4, 5, 6, 7].map(day => (
                   <div 
                    key={day} 
                    className={`w-2 h-2 rounded-full ${user.missionStreak >= day ? 'bg-sky-400 shadow-[0_0_5px_rgba(56,189,248,0.5)]' : 'bg-slate-700'}`}
                    title={`Day ${day}`}
                   ></div>
                 ))}
               </div>
               <span className="text-[8px] font-black text-sky-400 uppercase tracking-tighter">
                 {user.missionStreak} Day Streak
               </span>
             </div>
           </div>
           <span className="text-[9px] font-bold text-rose-400 animate-pulse flex items-center gap-1 mb-0.5">
             <i className="fa-solid fa-clock text-[8px]"></i>
             {timeLeft}
           </span>
        </div>

        <div className="bg-sky-400/5 border border-sky-400/20 p-2 rounded-xl mx-2 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <i className="fa-solid fa-gift text-sky-400 text-xs"></i>
            <p className="text-[8px] font-bold text-slate-300">
              3 Days: <span className="text-yellow-400">100L</span> | 7 Days: <span className="text-yellow-400">250L</span>
            </p>
          </div>
          {user.missionStreak >= 3 && <i className="fa-solid fa-check-circle text-sky-400 text-[10px]"></i>}
        </div>

        <div className="grid grid-cols-1 gap-2">
          {user.missions.map((mission) => (
            <div key={mission.id} className={`p-4 rounded-3xl border ${mission.completed ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-slate-800/40 border-white/5'} flex items-center gap-4 transition-all`}>
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl ${mission.completed ? 'bg-emerald-500 text-white' : 'bg-slate-700 text-slate-400'}`}>
                <i className={`fa-solid ${mission.icon}`}></i>
              </div>
              <div className="flex-1">
                 <div className="flex justify-between items-start">
                    <h4 className="text-[11px] font-black text-white uppercase">{mission.title}</h4>
                    <span className="text-[9px] font-bold text-yellow-400">+{mission.reward} L</span>
                 </div>
                 <p className="text-[9px] text-slate-400 mb-2">{mission.description}</p>
                 <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                    <div 
                      style={{ width: `${(mission.current / mission.target) * 100}%` }} 
                      className={`h-full transition-all duration-500 ${mission.completed ? 'bg-emerald-500' : 'chaos-gradient'}`}
                    ></div>
                 </div>
              </div>
              <div className="text-right">
                 <p className="text-[10px] font-black text-white">{mission.current}/{mission.target}</p>
                 {mission.completed && <i className="fa-solid fa-circle-check text-emerald-500 text-xs"></i>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Badges & Titles */}
      <div className="space-y-3">
        <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] px-2 flex justify-between">
          Badges & Titles
          <span className="text-sky-400">COLLECTED {user.badges.length}</span>
        </h3>
        <div className="flex overflow-x-auto gap-3 pb-2 no-scrollbar px-1">
          {user.badges.map((badge, idx) => (
            <div 
              key={idx} 
              className="shrink-0 w-24 aspect-square rounded-2xl bg-slate-800/80 border border-white/10 flex flex-col items-center justify-center p-2 text-center shadow-lg group hover:scale-105 transition-transform"
            >
              <div className="w-10 h-10 rounded-full chaos-gradient flex items-center justify-center text-white mb-2 shadow-inner group-hover:rotate-12 transition-transform">
                <i className="fa-solid fa-award"></i>
              </div>
              <span className="text-[8px] font-black text-slate-200 uppercase leading-tight">{badge}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Comprehensive Achievements */}
      <div className="space-y-3">
        <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] px-2">Chaos Milestones</h3>
        <div className="grid grid-cols-1 gap-3">
          {user.achievements.map((ach) => (
            <div 
              key={ach.id} 
              className={`p-4 rounded-[1.8rem] border flex items-center gap-4 transition-all relative overflow-hidden group ${ach.unlocked ? 'bg-slate-800/80 border-emerald-500/30 shadow-lg' : 'bg-slate-900/40 border-white/5 opacity-50'}`}
            >
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shadow-lg shrink-0 transition-transform group-hover:scale-110 ${ach.unlocked ? 'chaos-gradient text-white' : 'bg-slate-800 text-slate-600'}`}>
                <i className={`fa-solid ${ach.icon}`}></i>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-black text-white uppercase tracking-tight">{ach.title}</h4>
                  {ach.unlocked && <span className="text-[8px] font-bold text-emerald-400 bg-emerald-400/10 px-1.5 py-0.5 rounded-full uppercase">Unlocked</span>}
                </div>
                <p className="text-[10px] text-slate-400 leading-tight mt-0.5">{ach.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const StatPill: React.FC<{ label: string; value: string | number; icon: string; color: string }> = ({ label, value, icon, color }) => (
  <div className="bg-slate-800/60 border border-white/5 p-3 rounded-2xl flex flex-col items-center justify-center gap-0.5 shadow-md">
    <i className={`fa-solid ${icon} text-[10px] ${color}`}></i>
    <span className="text-sm font-black text-white">{value}</span>
    <span className="text-[7px] font-bold text-slate-600 uppercase tracking-widest">{label}</span>
  </div>
);

export default ProfileView;
