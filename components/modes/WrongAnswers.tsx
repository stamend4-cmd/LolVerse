
import React, { useState, useEffect, useCallback } from 'react';
import { UserProfile, WrongAnswerGame } from '../../types';
import { generateWrongQuestion } from '../../services/gemini';
import { audio } from '../../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const WrongAnswers: React.FC<Props> = ({ user, setUser }) => {
  const [loading, setLoading] = useState(true);
  const [game, setGame] = useState<WrongAnswerGame | null>(null);
  const [input, setInput] = useState('');

  const fetchQuestion = useCallback(async () => {
    setLoading(true);
    try {
      const q = await generateWrongQuestion();
      setGame({
        id: Date.now().toString(),
        question: q,
        answers: [
          { id: 'a1', text: 'Because space is allergic to dust.', votes: 15 },
          { id: 'a2', text: 'The government ran out of green paint.', votes: 24 }
        ]
      });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQuestion();
  }, [fetchQuestion]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !game) return;
    
    audio.playPop();
    const myId = Date.now().toString();
    setGame({
      ...game,
      answers: [{ id: myId, text: input, votes: 0 }, ...game.answers]
    });
    setInput('');

    // Simulate community validation/winning for missions
    const isWin = Math.random() > 0.5;
    
    setUser(prev => ({ 
      ...prev, 
      laughs: prev.laughs + 10, 
      exp: prev.exp + 20,
      dailyWrongAnswerWins: isWin ? prev.dailyWrongAnswerWins + 1 : prev.dailyWrongAnswerWins
    }));

    if (isWin) {
      setTimeout(() => {
        setGame(curr => curr ? {
          ...curr,
          answers: curr.answers.map(a => a.id === myId ? { ...a, votes: a.votes + 1 } : a)
        } : null);
        audio.playTaDa();
      }, 2000);
    }
  };

  const handleVote = (id: string) => {
    if (!game) return;
    audio.playBloop();
    setGame({
      ...game,
      answers: game.answers.map(a => a.id === id ? { ...a, votes: a.votes + 1 } : a)
    });
    setUser(prev => ({ 
      ...prev, 
      laughs: prev.laughs + 1, 
      exp: prev.exp + 5
    }));
  };

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="w-12 h-12 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="p-4 space-y-6 animate-in slide-in-from-right-8 duration-300">
      <div className="text-center space-y-2 py-4">
        <span className="bg-yellow-500/20 text-yellow-400 text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full border border-yellow-500/30">
          Wrong Answers Only
        </span>
        <h2 className="text-3xl font-fun font-bold text-white leading-tight">
          {game?.question}
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="relative">
        <textarea 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="The wrongest answer you can imagine..."
          className="w-full bg-slate-800/50 border-2 border-slate-700 rounded-2xl p-4 text-lg focus:outline-none focus:border-yellow-400 transition-all min-h-[120px]"
        />
        <button className="absolute bottom-4 right-4 bg-yellow-400 hover:bg-yellow-300 text-slate-900 w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-transform active:scale-90">
          <i className="fa-solid fa-paper-plane"></i>
        </button>
      </form>

      <div className="space-y-4">
        {game?.answers.map((answer) => (
          <div key={answer.id} className="bg-slate-800/40 border border-white/5 p-5 rounded-2xl flex justify-between items-center group hover:bg-slate-800 transition-colors">
            <p className="text-lg font-medium text-slate-100 flex-1 pr-4">{answer.text}</p>
            <button 
              onClick={() => handleVote(answer.id)}
              className="bg-slate-700/50 hover:bg-yellow-400/20 px-4 py-2 rounded-xl flex items-center gap-2 group-hover:scale-105 active:scale-95 transition-all group"
            >
              <i className="fa-solid fa-face-grin-tears text-yellow-400 group-active:scale-150 group-active:rotate-12 transition-transform duration-200"></i>
              <span className="font-bold text-white">{answer.votes}</span>
            </button>
          </div>
        ))}
      </div>

      <button 
        onClick={() => { audio.playSlideWhistle(); fetchQuestion(); }}
        className="w-full py-4 text-slate-400 hover:text-white transition-colors text-sm font-bold uppercase tracking-widest"
      >
        <i className="fa-solid fa-rotate mr-2"></i> Next Question
      </button>
    </div>
  );
};

export default WrongAnswers;
