
import React, { useState, useEffect, useCallback } from 'react';
import { UserProfile } from '../../types';
import { generateHotTake } from '../../services/gemini';
import { audio } from '../../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const HotTakes: React.FC<Props> = ({ user, setUser }) => {
  const [loading, setLoading] = useState(true);
  const [take, setTake] = useState('');
  const [stats, setStats] = useState({ agree: 0, disagree: 0 });
  const [hasVoted, setHasVoted] = useState(false);

  const fetchTake = useCallback(async () => {
    setLoading(true);
    setHasVoted(false);
    try {
      const t = await generateHotTake();
      setTake(t);
      setStats({ 
        agree: Math.floor(Math.random() * 500) + 100, 
        disagree: Math.floor(Math.random() * 500) + 100 
      });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTake();
  }, [fetchTake]);

  const handleVote = (type: 'agree' | 'disagree') => {
    if (hasVoted) return;
    audio.playPop();
    setStats(prev => ({ ...prev, [type]: prev[type] + 1 }));
    setHasVoted(true);
    setUser(prev => ({ 
      ...prev, 
      laughs: prev.laughs + 2,
      exp: prev.exp + 10 // Award 10 XP per vote
    }));
  };

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  const total = stats.agree + stats.disagree;
  const agreePct = Math.round((stats.agree / total) * 100);
  const disagreePct = 100 - agreePct;

  return (
    <div className="p-6 space-y-8 max-w-md mx-auto h-full flex flex-col justify-center">
      <div className="bg-orange-500/20 border border-orange-500/30 rounded-3xl p-8 text-center space-y-6 shadow-orange-500/10 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <i className="fa-solid fa-fire text-8xl"></i>
        </div>
        <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-orange-400">Current Hot Take</h3>
        <p className="text-3xl font-fun font-bold text-white leading-tight">
          "{take}"
        </p>
      </div>

      {!hasVoted ? (
        <div className="grid grid-cols-2 gap-4">
          <button 
            onClick={() => handleVote('agree')}
            className="flex flex-col items-center gap-4 bg-green-500/10 hover:bg-green-500/20 border-2 border-green-500/30 p-8 rounded-3xl transition-all hover:scale-105"
          >
            <i className="fa-solid fa-check-circle text-4xl text-green-400"></i>
            <span className="font-bold text-green-400">FACTS.</span>
          </button>
          <button 
            onClick={() => handleVote('disagree')}
            className="flex flex-col items-center gap-4 bg-red-500/10 hover:bg-red-500/20 border-2 border-red-500/30 p-8 rounded-3xl transition-all hover:scale-105"
          >
            <i className="fa-solid fa-times-circle text-4xl text-red-400"></i>
            <span className="font-bold text-red-400">TRASH.</span>
          </button>
        </div>
      ) : (
        <div className="space-y-6 animate-in zoom-in-95 duration-300">
          <div className="flex gap-1 h-12 rounded-full overflow-hidden border-4 border-slate-800 shadow-xl">
            <div style={{ width: `${agreePct}%` }} className="bg-green-500 flex items-center px-4 font-bold text-slate-900 transition-all duration-1000 ease-out">
              {agreePct}%
            </div>
            <div style={{ width: `${disagreePct}%` }} className="bg-red-500 flex items-center justify-end px-4 font-bold text-white transition-all duration-1000 ease-out">
              {disagreePct}%
            </div>
          </div>
          <div className="flex justify-between px-2 text-sm font-bold">
            <span className="text-green-400 uppercase">Total Facts: {stats.agree}</span>
            <span className="text-red-400 uppercase">Total Trash: {stats.disagree}</span>
          </div>
          <button 
            onClick={fetchTake}
            className="w-full bg-slate-800 hover:bg-slate-700 text-white py-4 rounded-2xl font-bold transition-transform active:scale-95"
          >
            I need another one 🔥
          </button>
        </div>
      )}
    </div>
  );
};

export default HotTakes;
