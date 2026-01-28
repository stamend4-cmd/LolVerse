
import React, { useState, useEffect, useCallback } from 'react';
import { UserProfile, BelievedLie } from '../../types';
import { generateFakeFact } from '../../services/gemini';
import { audio } from '../../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const FakeFacts: React.FC<Props> = ({ user, setUser }) => {
  const [loading, setLoading] = useState(true);
  const [fact, setFact] = useState<{ statement: string, isReal: boolean, explanation: string } | null>(null);
  const [selected, setSelected] = useState<boolean | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [showSubmitForm, setShowSubmitForm] = useState(false);
  const [newLie, setNewLie] = useState('');

  const fetchFact = useCallback(async () => {
    setLoading(true);
    setShowResult(false);
    setSelected(null);
    try {
      const f = await generateFakeFact();
      setFact(f);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFact();
  }, [fetchFact]);

  const handleGuess = (guess: boolean) => {
    if (showResult || !fact) return;
    setSelected(guess);
    setShowResult(true);
    
    const isCorrect = guess === fact.isReal;
    const believedLie = guess === true && fact.isReal === false;
    
    setUser(prev => {
      const newTotalAttempts = prev.totalAttempts + 1;
      const newAccuracy = Math.round(((prev.accuracy * prev.totalAttempts) + (isCorrect ? 100 : 0)) / newTotalAttempts);
      
      let newLeaderboard = [...prev.believedLiesLeaderboard];
      if (believedLie) {
        // Track the trickery! Update local leaderboard
        const existing = newLeaderboard.find(l => l.statement === fact.statement);
        if (existing) {
          existing.beliefCount += 1;
          existing.totalViews += 1;
        } else {
          newLeaderboard.push({
            id: Date.now().toString(),
            statement: fact.statement,
            beliefCount: 1,
            totalViews: 1,
            author: 'Gemini Agent'
          });
        }
        // Sort by beliefCount
        newLeaderboard.sort((a, b) => b.beliefCount - a.beliefCount);
      } else if (!fact.isReal) {
        // If it was a lie but they saw through it, update views anyway
        const existing = newLeaderboard.find(l => l.statement === fact.statement);
        if (existing) {
          existing.totalViews += 1;
        }
      }

      if (isCorrect) {
        audio.playWin();
        return { 
          ...prev, 
          laughs: prev.laughs + 25, 
          wins: prev.wins + 1, 
          exp: prev.exp + 40,
          accuracy: newAccuracy,
          totalAttempts: newTotalAttempts,
          believedLiesLeaderboard: newLeaderboard
        };
      } else {
        audio.playBuzz();
        return { 
          ...prev, 
          laughs: prev.laughs + 5, 
          exp: prev.exp + 10,
          accuracy: newAccuracy,
          totalAttempts: newTotalAttempts,
          believedLiesLeaderboard: newLeaderboard
        };
      }
    });
  };

  const handleSubmitLie = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLie.trim()) return;
    audio.playPop();
    
    setUser(prev => {
      const newLies = [...prev.believedLiesLeaderboard, {
        id: Date.now().toString(),
        statement: newLie,
        beliefCount: 0,
        totalViews: 0,
        author: prev.username
      }].sort((a, b) => b.beliefCount - a.beliefCount);

      return {
        ...prev,
        submittedLies: prev.submittedLies + 1,
        exp: prev.exp + 100, // Big bonus for creativity
        laughs: prev.laughs + 50,
        believedLiesLeaderboard: newLies
      };
    });
    
    setNewLie('');
    setShowSubmitForm(false);
    audio.playTaDa();
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <div className="w-12 h-12 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin"></div>
      <p className="text-emerald-400/60 font-fun font-bold animate-pulse">Consulting the internet's worst minds...</p>
    </div>
  );

  return (
    <div className="p-4 space-y-6 pb-32 animate-in fade-in duration-500">
      <div className="text-center space-y-2">
        <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-bold uppercase tracking-widest px-4 py-1 rounded-full border border-emerald-500/30">
          FakeFacts Arena
        </span>
        <h2 className="text-3xl font-fun font-bold text-white leading-tight">
          True or Trash?
        </h2>
      </div>

      {/* Main Game Card */}
      <div className="bg-slate-800/50 border-2 border-slate-700/50 rounded-[2.5rem] p-8 text-center shadow-2xl relative group overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-sky-500 opacity-50"></div>
        <p className="text-xl font-bold text-slate-100 italic leading-relaxed min-h-[5rem] flex items-center justify-center">
          "{fact?.statement}"
        </p>
      </div>

      {!showResult ? (
        <div className="grid grid-cols-2 gap-4">
          <button 
            onClick={() => handleGuess(true)}
            className="group flex flex-col items-center gap-3 bg-slate-800 hover:bg-emerald-500/20 border-2 border-slate-700 hover:border-emerald-500/50 p-6 rounded-3xl transition-all active:scale-95"
          >
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
              <i className="fa-solid fa-check text-2xl text-emerald-400"></i>
            </div>
            <span className="font-bold text-emerald-400 uppercase tracking-widest text-xs">Believe It</span>
          </button>
          <button 
            onClick={() => handleGuess(false)}
            className="group flex flex-col items-center gap-3 bg-slate-800 hover:bg-rose-500/20 border-2 border-slate-700 hover:border-rose-500/50 p-6 rounded-3xl transition-all active:scale-95"
          >
            <div className="w-12 h-12 rounded-full bg-rose-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
              <i className="fa-solid fa-xmark text-2xl text-rose-400"></i>
            </div>
            <span className="font-bold text-rose-400 uppercase tracking-widest text-xs">Pure Bullsh*t</span>
          </button>
        </div>
      ) : (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
          <div className={`p-6 rounded-3xl border-2 ${selected === fact?.isReal ? 'bg-emerald-500/10 border-emerald-500/50' : 'bg-rose-500/10 border-rose-500/50'}`}>
            <div className="flex items-center gap-4 mb-3">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white text-xl ${fact?.isReal ? 'bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]' : 'bg-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.5)]'}`}>
                <i className={`fa-solid ${fact?.isReal ? 'fa-check-double' : 'fa-skull'}`}></i>
              </div>
              <div>
                <h4 className={`font-black text-xl uppercase ${fact?.isReal ? 'text-emerald-400' : 'text-rose-400'}`}>
                  It was {fact?.isReal ? 'REAL' : 'FAKE'}!
                </h4>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">
                  {selected === fact?.isReal ? 'You saw through the lies!' : 'You got bamboozled!'}
                </p>
              </div>
            </div>
            <p className="text-slate-200 text-sm leading-relaxed border-t border-white/5 pt-3 mt-3 italic">
              {fact?.explanation}
            </p>
          </div>
          
          <button 
            onClick={fetchFact}
            className="w-full chaos-gradient text-white py-4 rounded-2xl font-black shadow-xl hover:brightness-110 transition-all active:scale-95 uppercase tracking-widest"
          >
            Next Fact 🎲
          </button>
        </div>
      )}

      {/* Leaderboard & Submission Section */}
      <div className="space-y-6 pt-8 border-t border-white/5">
        <div className="flex justify-between items-center px-2">
          <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] flex items-center gap-2">
            <i className="fa-solid fa-trophy text-emerald-400"></i>
            Most Believed Lies
          </h3>
          <button 
            onClick={() => setShowSubmitForm(!showSubmitForm)}
            className="text-[10px] font-black text-emerald-400 uppercase tracking-widest hover:underline"
          >
            {showSubmitForm ? 'Cancel' : '+ Submit a Lie'}
          </button>
        </div>

        {showSubmitForm && (
          <form onSubmit={handleSubmitLie} className="bg-slate-800/80 p-6 rounded-3xl border border-emerald-500/30 animate-in zoom-in-95 space-y-4 shadow-2xl">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <i className="fa-solid fa-pen-fancy text-emerald-400"></i>
              Invent a Convincing Lie
            </h4>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest">Goal: Make people believe it's real.</p>
            <textarea 
              value={newLie}
              onChange={(e) => setNewLie(e.target.value)}
              placeholder="e.g. In 1932, Australia declared war on emus... and lost."
              className="w-full bg-slate-900 border border-slate-700 rounded-2xl p-4 text-sm focus:outline-none focus:border-emerald-400 transition-all"
              rows={3}
            />
            <button className="w-full bg-emerald-500 text-slate-900 py-3 rounded-xl font-bold hover:brightness-110 transition-all active:scale-95 flex items-center justify-center gap-2">
              Submit Lie (+50L, +100XP)
            </button>
          </form>
        )}

        <div className="space-y-3">
          {user.believedLiesLeaderboard.slice(0, 5).map((lie, idx) => (
            <div key={lie.id} className="bg-slate-800/40 p-4 rounded-2xl border border-white/5 flex items-center gap-4 group hover:bg-slate-800 transition-colors">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs ${idx === 0 ? 'bg-yellow-400 text-slate-900 shadow-[0_0_10px_rgba(250,204,21,0.5)]' : 'bg-slate-700 text-slate-400'}`}>
                #{idx + 1}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-medium text-slate-100 truncate group-hover:whitespace-normal transition-all leading-tight italic">
                  "{lie.statement}"
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[8px] font-bold text-emerald-400 uppercase tracking-tighter">by @{lie.author}</span>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="flex items-center gap-1 justify-end">
                  <span className="text-xs font-black text-white">{Math.round((lie.beliefCount / (lie.totalViews || 1)) * 100)}%</span>
                  <i className="fa-solid fa-face-grimace text-emerald-400 text-[10px]"></i>
                </div>
                <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Belief Rate</p>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-emerald-500/5 p-4 rounded-2xl border border-emerald-500/10 text-center space-y-2">
           <p className="text-[9px] font-bold text-emerald-400 uppercase tracking-widest">🏆 Leaderboard Bonus</p>
           <p className="text-[10px] text-slate-400">Being in the Top 3 at the end of the day awards <span className="text-yellow-400 font-bold">500 Laughs</span>!</p>
        </div>
      </div>
    </div>
  );
};

export default FakeFacts;
