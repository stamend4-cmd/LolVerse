
import React, { useState, useEffect, useCallback } from 'react';
import { UserProfile } from '../../types';
import { generateFunnyImagePrompt, generateImageForChaos, remixImageChaos } from '../../services/gemini';
import { audio } from '../../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const MemeRoulette: React.FC<Props> = ({ user, setUser }) => {
  const [loading, setLoading] = useState(true);
  const [imageUrl, setImageUrl] = useState('');
  const [chaosCount, setChaosCount] = useState(0);
  const [isRemixing, setIsRemixing] = useState(false);

  const fetchBase = useCallback(async () => {
    setLoading(true);
    setChaosCount(0);
    try {
      const prompt = await generateFunnyImagePrompt();
      const img = await generateImageForChaos(prompt);
      setImageUrl(img);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBase();
  }, [fetchBase]);

  const handleChaos = async () => {
    if (chaosCount >= 3) return;
    setIsRemixing(true);
    audio.playLaser();
    try {
      const themes = ["Add tiny hats to everything", "Make it look like a 1980s synthwave poster", "Turn everything into cheese", "Add way too many laser eyes", "Victorian oil painting style"];
      const randomTheme = themes[Math.floor(Math.random() * themes.length)];
      const remixed = await remixImageChaos(imageUrl, randomTheme);
      setImageUrl(remixed);
      setChaosCount(prev => prev + 1);
      setUser(prev => ({ 
        ...prev, 
        laughs: prev.laughs + 20,
        exp: prev.exp + 35, // Award 35 XP per remix
        totalRemixes: prev.totalRemixes + 1
      }));
    } catch (e) {
      console.error(e);
    } finally {
      setIsRemixing(false);
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <div className="w-12 h-12 border-4 border-sky-400 border-t-transparent rounded-full animate-spin"></div>
      <p className="text-sky-400 font-bold font-fun">Spawning a fresh meme...</p>
    </div>
  );

  return (
    <div className="p-4 space-y-6 pb-32 animate-in fade-in duration-500">
      <div className="text-center space-y-1">
        <h2 className="text-2xl font-fun font-bold text-white flex items-center justify-center gap-2">
          <i className="fa-solid fa-shuffle text-sky-400"></i>
          Meme Roulette
        </h2>
        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Remix it into chaos</p>
      </div>

      <div className="relative aspect-square rounded-[2rem] overflow-hidden border-4 border-slate-800 shadow-2xl bg-slate-900 group">
        <img 
          src={imageUrl} 
          alt="Meme" 
          className={`w-full h-full object-cover transition-all duration-700 ${isRemixing ? 'scale-110 blur-xl brightness-150' : 'scale-100 blur-0'}`} 
        />
        
        {isRemixing && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-sm z-20">
             <div className="w-16 h-16 border-4 border-sky-400 border-t-transparent rounded-full animate-spin mb-4"></div>
             <p className="text-white font-black uppercase tracking-widest text-xl animate-pulse">REMIXING...</p>
          </div>
        )}

        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1">
          {[0, 1, 2].map((i) => (
            <div key={i} className={`h-1.5 w-8 rounded-full transition-all ${chaosCount > i ? 'bg-sky-400 w-12' : 'bg-white/20'}`}></div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {chaosCount < 3 ? (
          <button 
            onClick={handleChaos}
            disabled={isRemixing}
            className="w-full bg-sky-500 hover:bg-sky-400 text-white py-6 rounded-3xl font-black uppercase tracking-[0.2em] shadow-xl shadow-sky-500/20 active:scale-95 disabled:opacity-50 transition-all flex items-center justify-center gap-3"
          >
            <i className="fa-solid fa-wand-magic-sparkles text-xl"></i>
            Inject Chaos (+20 L)
          </button>
        ) : (
          <button 
            onClick={fetchBase}
            className="w-full bg-slate-800 text-white py-6 rounded-3xl font-black uppercase tracking-[0.2em] border border-white/10 shadow-xl active:scale-95 transition-all"
          >
            Start New Roulette 🔄
          </button>
        )}
        
        <p className="text-center text-[10px] text-slate-500 font-bold uppercase tracking-widest italic">
          Max 3 remixes per base image
        </p>
      </div>
    </div>
  );
};

export default MemeRoulette;
