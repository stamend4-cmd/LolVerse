
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { UserProfile, Caption } from '../../types';
import { generateFunnyImagePrompt, generateImageForChaos, ai } from '../../services/gemini';
import { audio } from '../../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const LOADING_MESSAGES = [
  "Bribing the meme gods...",
  "Inflating the egos of internet trolls...",
  "Adding extra seasoning to the spicy takes...",
  "Converting caffeine into pixels...",
  "Herding digital cats...",
  "Locating the lost sense of humor...",
  "Polishing the chaos crystals...",
  "Consulting with the council of clowns...",
  "Downloading more RAM (just kidding)...",
  "Checking the vibe check results..."
];

const CaptionChaos: React.FC<Props> = ({ user, setUser }) => {
  const [loading, setLoading] = useState(true);
  const [loadingMessage, setLoadingMessage] = useState(LOADING_MESSAGES[0]);
  const [imageUrl, setImageUrl] = useState('');
  const [captions, setCaptions] = useState<Caption[]>([]);
  const [input, setInput] = useState('');
  const [timeLeft, setTimeLeft] = useState(60);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Message rotator for loading state
  useEffect(() => {
    if (loading || isRefreshing || isUploading) {
      const interval = setInterval(() => {
        setLoadingMessage(prev => {
          const currentIndex = LOADING_MESSAGES.indexOf(prev);
          return LOADING_MESSAGES[(currentIndex + 1) % LOADING_MESSAGES.length];
        });
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [loading, isRefreshing, isUploading]);

  const fetchNewRound = useCallback(async (isManual = false) => {
    if (isManual) setIsRefreshing(true);
    else setLoading(true);
    
    try {
      const prompt = await generateFunnyImagePrompt();
      const img = await generateImageForChaos(prompt);
      setImageUrl(img);
      setCaptions([
        { id: '1', userId: 'bot_1', username: 'MemeGod', text: 'Me after 3 cups of coffee ☕️', votes: 12 },
        { id: '2', userId: 'bot_2', username: 'SillyWabbit', text: 'This is fine. Everything is fine.', votes: 8 }
      ]);
      setTimeLeft(60);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchNewRound();
  }, [fetchNewRound]);

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      fetchNewRound();
    }
  }, [timeLeft, fetchNewRound]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    audio.playPop();
    const newCaption: Caption = {
      id: Date.now().toString(),
      userId: user.id,
      username: user.username,
      text: input,
      votes: 0
    };
    setCaptions([newCaption, ...captions]);
    setInput('');
    setUser(prev => ({ 
      ...prev, 
      laughs: prev.laughs + 5,
      exp: prev.exp + 25,
      totalCaptions: prev.totalCaptions + 1,
      dailyCaptions: prev.dailyCaptions + 1
    }));
  };

  const handleVote = (id: string) => {
    audio.playPop();
    setCaptions(prev => prev.map(c => c.id === id ? { ...c, votes: c.votes + 1 } : c));
    setUser(prev => ({ 
      ...prev, 
      laughs: prev.laughs + 1, 
      exp: prev.exp + 5
    }));
  };

  const handleManualRefresh = () => {
    if (user.laughs >= 10) {
      audio.playPop();
      setUser(prev => ({ ...prev, laughs: prev.laughs - 10 }));
      fetchNewRound(true);
    } else {
      alert("Need 10 Laughs to generate a fresh template!");
    }
  };

  const handleUploadClick = () => {
    audio.playPop();
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64data = reader.result as string;
      setImageUrl(base64data);
      setCaptions([]);
      setTimeLeft(120);
      
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: [
            {
              inlineData: {
                data: base64data.split(',')[1],
                mimeType: file.type
              }
            },
            { text: "This image was just uploaded to a meme app. Give a 1-sentence hilarious caption as if you are a witty internet troll. Keep it short." }
          ]
        });

        const botCaption = response.text || "I have no words for this chaos.";
        setCaptions([{
          id: 'bot_chaos',
          userId: 'bot_prime',
          username: 'ChaosBot',
          text: botCaption,
          votes: 1
        }]);
        
        audio.playWin();
        setUser(prev => {
          return { 
            ...prev, 
            laughs: prev.laughs + 50, 
            wins: prev.wins + 1,
            exp: prev.exp + 100,
            dailyCaptions: prev.dailyCaptions + 1
          };
        });
      } catch (err) {
        console.error("Gemini reaction failed", err);
      } finally {
        setIsUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-8 py-32 animate-in fade-in zoom-in-95 duration-700">
        <div className="relative">
          <div className="w-24 h-24 rounded-[2rem] chaos-gradient flex items-center justify-center text-white text-5xl shadow-[0_0_40px_rgba(167,139,250,0.3)] animate-[spin_3s_linear_infinite]">
            <i className="fa-solid fa-face-grin-squint"></i>
          </div>
          <div className="absolute -inset-4 border-4 border-dashed border-sky-400/30 rounded-full animate-[spin_8s_linear_infinite]"></div>
          <div className="absolute -inset-8 border-2 border-dotted border-pink-400/20 rounded-full animate-[spin_12s_linear_infinite_reverse]"></div>
        </div>
        <div className="text-center px-8 space-y-2">
          <p className="text-xl font-fun font-bold text-white transition-all duration-500 min-h-[3rem]">
            {loadingMessage}
          </p>
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.4em] animate-pulse">
            Chaos takes time...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-32">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-xl font-bold font-fun text-white flex items-center gap-2">
          <i className="fa-solid fa-wand-magic-sparkles text-pink-400"></i>
          Caption Chaos
        </h2>
        <div className="flex items-center gap-2">
          <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
          <button onClick={handleUploadClick} disabled={isUploading} className="flex items-center gap-2 bg-pink-500 hover:bg-pink-400 text-[10px] font-bold text-white px-3 py-1.5 rounded-full shadow-lg shadow-pink-500/20 transition-all active:scale-95 disabled:opacity-50 uppercase">
            {isUploading ? <i className="fa-solid fa-spinner animate-spin"></i> : <i className="fa-solid fa-camera"></i>}
            Chaos
          </button>
          <button onClick={handleManualRefresh} disabled={isRefreshing} className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-[10px] font-bold text-sky-400 px-3 py-1.5 rounded-full border border-sky-400/20 transition-all active:scale-95 disabled:opacity-50 uppercase">
            {isRefreshing ? <i className="fa-solid fa-spinner animate-spin"></i> : <i className="fa-solid fa-wand-sparkles"></i>}
            Refill
          </button>
          <div className={`px-3 py-1 rounded-full text-[10px] font-bold ${timeLeft < 10 ? 'bg-red-500 animate-pulse' : 'bg-slate-800'} text-white`}>
            {timeLeft}s
          </div>
        </div>
      </div>

      <div className="relative group overflow-hidden rounded-2xl shadow-2xl border-2 border-white/5 bg-slate-800 aspect-square">
        {(isRefreshing || isUploading) && (
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md z-10 flex flex-col items-center justify-center animate-in fade-in p-6 text-center">
             <div className="relative mb-6">
                <div className={`w-16 h-16 rounded-2xl ${isUploading ? 'bg-pink-500' : 'bg-sky-500'} flex items-center justify-center text-white text-3xl shadow-lg animate-bounce`}>
                   <i className={`fa-solid ${isUploading ? 'fa-bolt' : 'fa-wand-sparkles'}`}></i>
                </div>
                <div className="absolute -inset-2 border-2 border-white/20 rounded-2xl animate-ping"></div>
             </div>
             <p className="text-sm font-black text-white uppercase tracking-widest animate-pulse">
               {loadingMessage}
             </p>
          </div>
        )}
        <img src={imageUrl} alt="Chaos" className={`w-full h-full object-cover transition-all duration-500 ${(isRefreshing || isUploading) ? 'scale-110 blur-sm' : 'scale-100 blur-0'}`} />
        <div className="absolute top-3 left-3 flex gap-2">
          <span className="bg-black/50 backdrop-blur-md text-[8px] font-bold text-sky-300 uppercase tracking-widest px-2 py-1 rounded border border-sky-400/30">
            {imageUrl.startsWith('data:') ? 'User Chaos' : 'AI Chaos'}
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Roast this image..."
          className="flex-1 bg-slate-800 border-2 border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-sky-400 transition-colors shadow-inner"
        />
        <button className="bg-sky-500 hover:bg-sky-400 text-white px-4 py-3 rounded-xl font-bold transition-transform active:scale-95 shadow-lg shadow-sky-500/20">
          <i className="fa-solid fa-paper-plane"></i>
        </button>
      </form>

      <div className="space-y-3">
        {captions.map((caption) => (
          <div key={caption.id} className="glass-card rounded-xl p-4 flex items-center justify-between group hover:bg-white/10 transition-colors border border-white/10">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <p className="text-xs font-bold text-sky-400">@{caption.username}</p>
                {caption.userId === 'bot_prime' && (
                  <span className="bg-sky-500/10 text-sky-400 text-[8px] px-1 rounded border border-sky-400/20">BOT</span>
                )}
              </div>
              <p className="text-sm text-slate-200 leading-snug">{caption.text}</p>
            </div>
            <button onClick={() => handleVote(caption.id)} className="flex flex-col items-center gap-1 pl-4 group active:scale-110 transition-transform">
              <i className="fa-solid fa-heart text-lg text-slate-600 group-hover:text-pink-500 group-active:text-pink-600 group-active:scale-150 transition-all duration-200"></i>
              <span className="text-xs font-bold">{caption.votes}</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CaptionChaos;
