
import React from 'react';
import { NavLink } from 'react-router-dom';
import { UserProfile } from '../types';
import { audio } from '../services/audio';

interface LayoutProps {
  children: React.ReactNode;
  user: UserProfile;
}

const Layout: React.FC<LayoutProps> = ({ children, user }) => {
  const nextLevelExp = user.level * 500;
  const progressPercent = (user.exp / nextLevelExp) * 100;

  return (
    <div className="app-container w-full max-w-lg mx-auto bg-slate-900 shadow-2xl flex flex-col relative h-screen lg:h-[95vh] overflow-hidden">
      {/* Header */}
      <header className="p-4 flex items-center justify-between border-b border-white/10 glass-card sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl chaos-gradient flex items-center justify-center text-white text-xl shadow-lg rotate-3 animate-pulse">
            <i className="fa-solid fa-face-grin-squint"></i>
          </div>
          <div className="flex flex-col">
            <h1 className="text-xl font-bold font-fun tracking-tighter text-white leading-none">
              LOL<span className="text-sky-400">VERSE</span>
            </h1>
            <div className="flex items-center gap-1 mt-1">
              <span className="text-[8px] font-black text-sky-400 bg-sky-400/10 px-1 rounded uppercase">LVL {user.level}</span>
              <div className="w-16 h-1 bg-slate-800 rounded-full overflow-hidden">
                <div style={{ width: `${progressPercent}%` }} className="h-full bg-sky-400"></div>
              </div>
            </div>
          </div>
        </div>
        
        <NavLink to="/profile" className="flex items-center gap-2 group" onClick={() => audio.playPop()}>
          <div className="text-right hidden sm:block">
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Laughs</p>
            <p className="text-sm font-bold text-yellow-400">{user.laughs.toLocaleString()}</p>
          </div>
          <img 
            src={user.avatar} 
            alt="Profile" 
            className="w-10 h-10 rounded-full border-2 border-slate-700 group-hover:border-sky-400 transition-all group-active:scale-90"
          />
        </NavLink>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-32 no-scrollbar bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-slate-800/20 to-slate-900">
        {children}
      </main>

      {/* Navigation */}
      <nav className="absolute bottom-0 left-0 w-full glass-card border-t border-white/10 px-2 py-3 flex justify-between items-center z-50 overflow-x-auto gap-1 no-scrollbar scroll-smooth">
        <TabLink to="/" icon="fa-image" label="Chaos" />
        <TabLink to="/soundboard" icon="fa-volume-high" label="Sounds" />
        <TabLink to="/roulette" icon="fa-shuffle" label="Roulette" />
        <TabLink to="/download" icon="fa-download" label="App" />
        <TabLink to="/overreact" icon="fa-bolt" label="Drama" />
        <TabLink to="/blur-it" icon="fa-eye-slash" label="Blur" />
        <TabLink to="/fake-facts" icon="fa-brain" label="Facts" />
        <TabLink to="/wrong-answers" icon="fa-xmark-circle" label="Wrong" />
        <TabLink to="/relatable" icon="fa-hand-peace" label="Real" />
      </nav>
    </div>
  );
};

const TabLink: React.FC<{ to: string; icon: string; label: string }> = ({ to, icon, label }) => (
  <NavLink 
    to={to} 
    onClick={() => audio.playPop()}
    className={({ isActive }) => 
      `flex flex-col items-center gap-1 transition-all min-w-[55px] p-2 rounded-xl ${isActive ? 'bg-sky-400/10 text-sky-400 scale-110 font-bold' : 'text-slate-500 hover:text-slate-300'}`
    }
  >
    <i className={`fa-solid ${icon} text-lg`}></i>
    <span className="text-[9px] font-bold uppercase tracking-widest">{label}</span>
  </NavLink>
);

export default Layout;
