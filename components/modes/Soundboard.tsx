
import React, { useState } from 'react';
import { UserProfile } from '../../types';
import { audio } from '../../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const SOUNDS = [
  { id: 'honk', label: 'HONK', icon: 'fa-bullhorn', color: 'bg-red-500', play: () => audio.playHonk() },
  { id: 'pop', label: 'POP', icon: 'fa-burst', color: 'bg-pink-500', play: () => audio.playFunnyPop() },
  { id: 'rimshot', label: 'RIMSHOT', icon: 'fa-drum', color: 'bg-yellow-500', play: () => audio.playRimshot() },
  { id: 'sad', label: 'SAD', icon: 'fa-face-frown', color: 'bg-blue-500', play: () => audio.playSadTrombone() },
  { id: 'wow', label: 'WOW', icon: 'fa-bolt', color: 'bg-purple-500', play: () => audio.playWow() },
  { id: 'laser', label: 'LASER', icon: 'fa-gun', color: 'bg-emerald-500', play: () => audio.playLaser() },
  { id: 'slide', label: 'SLIDE', icon: 'fa-arrows-left-right', color: 'bg-sky-500', play: () => audio.playSlideWhistle() },
  { id: 'buzz', label: 'BUZZ', icon: 'fa-circle-xmark', color: 'bg-orange-500', play: () => audio.playBuzz() },
];

const Soundboard: React.FC<Props> = ({ user, setUser }) => {
  const [lastSound, setLastSound] = useState('');
  const [command, setCommand] = useState('');

  const handlePlay = (soundId: string, playFn: () => void) => {
    playFn();
    setLastSound(soundId);
    setUser(prev => ({ 
      ...prev, 
      laughs: prev.laughs + 1,
      exp: prev.exp + 2 // Award 2 XP per sound triggered
    }));
  };

  const handleCommand = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = command.toLowerCase().replace('/', '');
    const sound = SOUNDS.find(s => s.id === cmd);
    if (sound) {
      handlePlay(sound.id, sound.play);
      setCommand('');
    } else {
      audio.playBuzz();
    }
  };

  return (
    <div className="p-4 space-y-8 pb-32 animate-in fade-in duration-500 flex flex-col items-center justify-center min-h-full">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-fun font-bold text-white tracking-tight">Chaos Soundboard</h2>
        <p className="text-xs text-slate-500 font-bold uppercase tracking-[0.3em]">Trigger the Laughter</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full">
        {SOUNDS.map((sound) => (
          <button
            key={sound.id}
            onClick={() => handlePlay(sound.id, sound.play)}
            className={`group relative aspect-square rounded-[2rem] border-4 border-slate-800 flex flex-col items-center justify-center transition-all active:scale-90 hover:scale-105 ${lastSound === sound.id ? 'ring-4 ring-white/20' : ''}`}
          >
            <div className={`absolute inset-0 ${sound.color} opacity-10 group-hover:opacity-20 rounded-[1.8rem] transition-opacity`}></div>
            <i className={`fa-solid ${sound.icon} text-4xl mb-2 ${sound.color.replace('bg-', 'text-')} transition-transform group-active:scale-150`}></i>
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{sound.label}</span>
            {lastSound === sound.id && (
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-white rounded-full animate-ping"></div>
            )}
          </button>
        ))}
      </div>

      <div className="w-full max-w-xs space-y-4">
        <form onSubmit={handleCommand} className="relative group">
          <input
            type="text"
            value={command}
            onChange={(e) => setCommand(e.target.value)}
            placeholder="Type /honk or /rimshot..."
            className="w-full bg-slate-800/50 border-2 border-slate-700 rounded-2xl px-5 py-4 text-sm text-center focus:outline-none focus:border-sky-500 transition-all font-bold placeholder:text-slate-600"
          />
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-2 bg-slate-900 text-[8px] font-black text-sky-400 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
            Chat Commands
          </div>
        </form>
        
        <p className="text-center text-[9px] text-slate-500 font-bold uppercase tracking-widest italic animate-pulse">
          Every sound earns you 1 laugh point & 2 XP 🎭
        </p>
      </div>
    </div>
  );
};

export default Soundboard;
