
import React, { useEffect, useState } from 'react';
import { audio } from '../services/audio';

const INTRO_MESSAGES = [
  "Reticulating Humor...",
  "Loading Jokes...",
  "Calibrating Chaos...",
  "Polishing Emojis...",
  "Simulating Laughter..."
];

const IntroScreen: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [phase, setPhase] = useState(0);
  const [logoRotation, setLogoRotation] = useState(0);
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    const playIntroSequence = async () => {
      // Small delay to ensure audio context is ready on first interaction
      await new Promise(r => setTimeout(r, 100));
      audio.playIntroJingle();
      
      const interval = setInterval(() => {
        setMsgIndex(prev => (prev + 1) % INTRO_MESSAGES.length);
      }, 500);

      await new Promise(r => setTimeout(r, 1200));
      audio.playSlideWhistle();
      setPhase(1);
      
      await new Promise(r => setTimeout(r, 1200));
      audio.playFunnyPop();
      setPhase(2);
      
      await new Promise(r => setTimeout(r, 800));
      audio.playTaDa();
      setPhase(3); // Final pop before exit
      
      await new Promise(r => setTimeout(r, 800));
      clearInterval(interval);
      onComplete();
    };
    playIntroSequence();

    const rotateInterval = setInterval(() => {
      // Chaotic rotation: changes speed and direction slightly
      setLogoRotation(prev => (prev + (Math.random() > 0.5 ? 8 : 4)) % 360);
    }, 40);
    return () => {
      clearInterval(rotateInterval);
    };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900 flex flex-col items-center justify-center overflow-hidden">
      {/* Background funny floating elements */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <FloatingEmoji emoji="🤡" delay={0} />
        <FloatingEmoji emoji="🤣" delay={1} />
        <FloatingEmoji emoji="🔥" delay={2} />
        <FloatingEmoji emoji="🍕" delay={0.5} />
        <FloatingEmoji emoji="💩" delay={1.5} />
        <FloatingEmoji emoji="👻" delay={0.8} />
        <FloatingEmoji emoji="🥑" delay={2.2} />
        <FloatingEmoji emoji="👾" delay={1.2} />
        <FloatingEmoji emoji="🍭" delay={0.3} />
      </div>

      <div className={`transition-all duration-700 transform ${phase >= 1 ? 'scale-110 opacity-100' : 'scale-0 opacity-0'}`}>
        <div className="relative group">
          {/* Animated Logo Container */}
          <div 
            className={`w-40 h-40 rounded-[2.5rem] chaos-gradient flex items-center justify-center text-white text-7xl shadow-[0_0_60px_rgba(244,114,182,0.4)] transition-all duration-300 ${phase === 3 ? 'scale-150 rotate-12 blur-sm opacity-0' : 'animate-jiggle'}`}
            style={{ transform: `rotate(${logoRotation}deg)` }}
          >
            <i className={`fa-solid ${phase < 2 ? 'fa-face-grin-squint' : 'fa-face-grin-tongue-squint'}`}></i>
          </div>
          
          {/* Badges and Sparks */}
          <div className="absolute -top-6 -right-6 w-16 h-16 bg-yellow-400 rounded-full flex items-center justify-center animate-bounce shadow-xl">
            <i className="fa-solid fa-bolt text-slate-900 text-2xl"></i>
          </div>
          <div className="absolute -bottom-4 -left-6 w-12 h-12 bg-sky-400 rounded-xl flex items-center justify-center rotate-12 animate-ping shadow-lg">
            <i className="fa-solid fa-star text-white"></i>
          </div>
        </div>
      </div>
      
      <div className={`mt-16 text-center transition-all duration-500 ${phase >= 1 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
        <h1 className="text-6xl font-black font-fun tracking-tighter text-white drop-shadow-[0_5px_15px_rgba(0,0,0,0.5)]">
          LOL<span className="text-sky-400">VERSE</span>
        </h1>
        
        {/* Loading Message and Spinner */}
        <div className="flex flex-col items-center gap-4 mt-6">
          <p className="text-pink-400 font-bold uppercase tracking-[0.5em] text-[11px] h-4">
            {INTRO_MESSAGES[msgIndex]}
          </p>
          <div className="flex gap-2">
            <span className="w-3 h-3 bg-pink-500 rounded-full animate-bounce delay-0"></span>
            <span className="w-3 h-3 bg-sky-500 rounded-full animate-bounce delay-150"></span>
            <span className="w-3 h-3 bg-yellow-500 rounded-full animate-bounce delay-300"></span>
          </div>
        </div>
      </div>

      {/* Chaotic Progress Bar */}
      <div className="absolute bottom-20 w-72 h-4 bg-slate-800 rounded-full overflow-hidden border-2 border-white/5 p-1 shadow-inner">
        <div 
          className="h-full chaos-gradient rounded-full transition-all duration-300 ease-in-out" 
          style={{ 
            width: phase === 0 ? '5%' : phase === 1 ? '45%' : phase === 2 ? '90%' : '100%',
            filter: phase === 3 ? 'brightness(2)' : 'none'
          }}
        ></div>
      </div>
    </div>
  );
};

const FloatingEmoji: React.FC<{ emoji: string; delay: number }> = ({ emoji, delay }) => (
  <div 
    className="absolute text-5xl animate-float opacity-0"
    style={{ 
      left: `${Math.random() * 90 + 5}%`, 
      bottom: '-10%',
      animationDelay: `${delay}s`,
      animationDuration: `${4 + Math.random() * 2}s`
    }}
  >
    {emoji}
  </div>
);

export default IntroScreen;
