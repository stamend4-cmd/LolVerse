
import React, { useState, useEffect, useCallback } from 'react';
import { UserProfile } from '../../types';
import { generateBlurryImagePrompt, generateImageForChaos } from '../../services/gemini';
import { audio } from '../../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const BlurIt: React.FC<Props> = ({ user, setUser }) => {
  const [loading, setLoading] = useState(true);
  const [imageUrl, setImageUrl] = useState('');
  const [answer, setAnswer] = useState('');
  const [blurLevel, setBlurLevel] = useState(40);
  const [guess, setGuess] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const fetchNewImage = useCallback(async () => {
    setLoading(true);
    setRevealed(false);
    setBlurLevel(40);
    setGuess('');
    setIsCorrect(false);
    try {
      const data = await generateBlurryImagePrompt();
      setAnswer(data.answer);
      const img = await generateImageForChaos(data.prompt);
      setImageUrl(img);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNewImage();
  }, [fetchNewImage]);

  const handleSharpen = () => {
    if (blurLevel > 0 && user.laughs >= 5) {
      audio.playPop();
      setBlurLevel(prev => Math.max(0, prev - 10));
      setUser(prev => ({ 
        ...prev, 
        laughs: prev.laughs - 5,
        exp: prev.exp + 5 // Small XP for sharpening
      }));
    } else if (user.laughs < 5) {
      audio.playBuzz();
    }
  };

  const handleGuess = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guess.trim()) return;
    
    // Simple loose match
    const normalizedGuess = guess.toLowerCase().replace(/\s+/g, '');
    const normalizedAnswer = answer.toLowerCase().replace(/\s+/g, '');
    
    const correct = normalizedGuess.includes(normalizedAnswer) || normalizedAnswer.includes(normalizedGuess);
    
    if (correct) {
      audio.playWin();
      setIsCorrect(true);
      setRevealed(true);
      setBlurLevel(0);
      const winAmount = Math.max(10, Math.floor(blurLevel * 2));
      setUser(prev => {
        const newTotalAttempts = prev.totalAttempts + 1;
        const newAccuracy = Math.round(((prev.accuracy * prev.totalAttempts) + 100) / newTotalAttempts);
        return { 
          ...prev, 
          laughs: prev.laughs + winAmount, 
          wins: prev.wins + 1,
          exp: prev.exp + 50, // 50 XP for correct guess
          accuracy: newAccuracy,
          totalAttempts: newTotalAttempts
        };
      });
    } else {
      audio.playBuzz();
      setGuess('');
      setUser(prev => {
        const newTotalAttempts = prev.totalAttempts + 1;
        const newAccuracy = Math.round(((prev.accuracy * prev.totalAttempts) + 0) / newTotalAttempts);
        return { 
          ...prev, 
          exp: prev.exp + 5, // Small XP for trying
          accuracy: newAccuracy,
          totalAttempts: newTotalAttempts
        };
      });
    }
  };

  const handleReveal = () => {
    audio.playSlideWhistle();
    setRevealed(true);
    setBlurLevel(0);
    setUser(prev => {
      const newTotalAttempts = prev.totalAttempts + 1;
      const newAccuracy = Math.round(((prev.accuracy * prev.totalAttempts) + 0) / newTotalAttempts);
      return { 
        ...prev, 
        accuracy: newAccuracy,
        totalAttempts: newTotalAttempts
      };
    });
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <div className="w-12 h-12 border-4 border-sky-400 border-t-transparent rounded-full animate-spin"></div>
      <p className="text-sky-400 font-fun font-bold animate-pulse">Blurring the details...</p>
    </div>
  );

  return (
    <div className="p-4 space-y-6 pb-32 animate-in fade-in duration-500">
      <div className="text-center space-y-1">
        <h2 className="text-2xl font-fun font-bold text-white flex items-center justify-center gap-2">
          <i className="fa-solid fa-eye-slash text-pink-400"></i>
          Blur It
        </h2>
        <p className="text-xs text-slate-400 font-bold uppercase tracking-[0.2em]">What is this thing?</p>
      </div>

      <div className="relative rounded-[2rem] overflow-hidden border-4 border-slate-800 shadow-2xl aspect-square bg-slate-900">
        <img 
          src={imageUrl} 
          alt="Mystery" 
          className="w-full h-full object-cover transition-all duration-700 ease-out"
          style={{ filter: `blur(${blurLevel}px)` }}
        />
        
        {revealed && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center p-6 text-center animate-in zoom-in-95">
            <div className={`p-6 rounded-3xl backdrop-blur-md border-2 ${isCorrect ? 'bg-green-500/20 border-green-500/50' : 'bg-rose-500/20 border-rose-500/50'}`}>
              <h3 className="text-3xl font-black text-white mb-2 uppercase tracking-tighter">
                {isCorrect ? 'NICE GUESS! 🎉' : 'SO CLOSE... 💀'}
              </h3>
              <p className="text-lg font-bold text-slate-100">It was: <span className="text-sky-400 underline">{answer}</span></p>
            </div>
          </div>
        )}

        <div className="absolute top-4 right-4">
          <div className="bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 text-[10px] font-bold text-white flex items-center gap-2">
            <i className="fa-solid fa-glasses text-sky-400"></i>
            Blur: {blurLevel}px
          </div>
        </div>
      </div>

      {!revealed ? (
        <div className="space-y-4">
          <form onSubmit={handleGuess} className="flex gap-2">
            <input 
              value={guess}
              onChange={(e) => setGuess(e.target.value)}
              placeholder="Type your guess..."
              className="flex-1 bg-slate-800 border-2 border-slate-700 rounded-2xl px-5 py-4 text-sm focus:outline-none focus:border-pink-500 transition-all font-bold"
            />
            <button className="bg-pink-500 hover:bg-pink-400 text-white w-14 rounded-2xl flex items-center justify-center shadow-lg shadow-pink-500/20 transition-transform active:scale-90">
              <i className="fa-solid fa-arrow-right"></i>
            </button>
          </form>

          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={handleSharpen}
              disabled={blurLevel === 0 || user.laughs < 5}
              className="bg-slate-800 hover:bg-slate-700 border border-white/5 p-4 rounded-2xl flex items-center justify-center gap-3 transition-all active:scale-95 disabled:opacity-50 group"
            >
              <i className="fa-solid fa-wand-magic-sparkles text-sky-400 group-hover:rotate-12 transition-transform"></i>
              <div className="text-left">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Sharpen</p>
                <p className="text-xs font-bold text-white">-5 Laughs</p>
              </div>
            </button>
            <button 
              onClick={handleReveal}
              className="bg-slate-800/50 hover:bg-slate-800 border border-white/5 p-4 rounded-2xl flex items-center justify-center gap-3 transition-all active:scale-95 text-slate-400 hover:text-white"
            >
              <i className="fa-solid fa-flag"></i>
              <span className="text-xs font-bold uppercase tracking-widest">Give Up</span>
            </button>
          </div>
        </div>
      ) : (
        <button 
          onClick={fetchNewImage}
          className="w-full chaos-gradient py-5 rounded-3xl font-black text-white uppercase tracking-widest shadow-xl shadow-purple-500/20 animate-in slide-in-from-bottom-2"
        >
          Next Mystery 🔮
        </button>
      )}
    </div>
  );
};

export default BlurIt;
