
import React, { useState, useEffect, useCallback } from 'react';
import { UserProfile } from '../../types';
import { generateDramaScenario, getDramaVerdict } from '../../services/gemini';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const Overreact: React.FC<Props> = ({ user, setUser }) => {
  const [loading, setLoading] = useState(true);
  const [problem, setProblem] = useState('');
  const [level, setLevel] = useState(50);
  const [verdict, setVerdict] = useState('');
  const [isJudging, setIsJudging] = useState(false);

  const fetchProblem = useCallback(async () => {
    setLoading(true);
    setVerdict('');
    try {
      const p = await generateDramaScenario();
      setProblem(p);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProblem();
  }, [fetchProblem]);

  const handleJudge = async () => {
    setIsJudging(true);
    try {
      const v = await getDramaVerdict(problem, level);
      setVerdict(v);
      setUser(prev => ({ 
        ...prev, 
        laughs: prev.laughs + 15,
        totalMeltdowns: level === 100 ? prev.totalMeltdowns + 1 : prev.totalMeltdowns
      }));
    } catch (e) {
      console.error(e);
    } finally {
      setIsJudging(false);
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <div className="w-12 h-12 border-4 border-amber-400 border-t-transparent rounded-full animate-spin"></div>
      <p className="text-amber-400 font-bold font-fun">Finding things to cry about...</p>
    </div>
  );

  return (
    <div className="p-6 space-y-8 animate-in zoom-in-95 duration-300 h-full flex flex-col justify-center">
      <div className="text-center space-y-2">
        <span className="bg-amber-500/20 text-amber-400 text-[10px] font-bold uppercase tracking-[0.3em] px-4 py-1 rounded-full border border-amber-500/30">
          The Drama Meter
        </span>
        <h2 className="text-2xl font-fun font-bold text-white leading-snug">
          How big of a problem is this?
        </h2>
      </div>

      <div className="bg-slate-800/80 border-2 border-slate-700 p-8 rounded-[2rem] text-center shadow-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-20 h-20 bg-amber-500/5 rounded-full -mr-10 -mt-10 group-hover:scale-150 transition-transform"></div>
        <p className="text-xl font-bold text-slate-100 italic leading-relaxed">
          "{problem}"
        </p>
      </div>

      <div className="space-y-10">
        <div className="space-y-4">
          <div className="flex justify-between text-xs font-black uppercase tracking-widest">
            <span className="text-sky-400">Total Chill</span>
            <span className="text-red-500 font-fun text-lg">{level}% Meltdown</span>
            <span className="text-red-500">Atomic Rage</span>
          </div>
          <input 
            type="range" 
            min="0" 
            max="100" 
            value={level}
            onChange={(e) => setLevel(parseInt(e.target.value))}
            className="w-full h-4 bg-slate-800 rounded-full appearance-none cursor-pointer accent-amber-500"
          />
        </div>

        {!verdict ? (
          <button 
            onClick={handleJudge}
            disabled={isJudging}
            className="w-full bg-amber-500 hover:bg-amber-400 text-slate-900 py-5 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-amber-500/20 transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            {isJudging ? <i className="fa-solid fa-spinner animate-spin"></i> : <i className="fa-solid fa-gavel"></i>}
            Submit Verdict
          </button>
        ) : (
          <div className="space-y-6 animate-in slide-in-from-bottom-4">
            <div className="bg-white/5 border border-white/10 p-6 rounded-3xl text-center">
              <h4 className="text-amber-400 text-[10px] font-bold uppercase tracking-widest mb-2">Gemini's Verdict</h4>
              <p className="text-slate-200 font-medium italic">"{verdict}"</p>
            </div>
            <button 
              onClick={fetchProblem}
              className="w-full chaos-gradient text-white py-4 rounded-2xl font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all"
            >
              Next Problem 🎲
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Overreact;
