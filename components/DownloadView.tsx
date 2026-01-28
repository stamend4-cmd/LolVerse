
import React from 'react';
import { audio } from '../services/audio';

interface Props {
  installPrompt: any;
}

const DownloadView: React.FC<Props> = ({ installPrompt }) => {
  const handleInstall = async () => {
    if (!installPrompt) {
      alert("Installation is usually available via your browser menu (Add to Home Screen).");
      return;
    }
    audio.playWin();
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    console.log(`User response to the install prompt: ${outcome}`);
  };

  return (
    <div className="p-6 space-y-8 pb-32 animate-in fade-in zoom-in-95 duration-500">
      <div className="text-center space-y-2">
        <div className="w-20 h-20 chaos-gradient rounded-[2rem] flex items-center justify-center text-white text-4xl mx-auto shadow-2xl animate-bounce">
          <i className="fa-solid fa-cloud-arrow-down"></i>
        </div>
        <h2 className="text-3xl font-fun font-bold text-white tracking-tight">Download App</h2>
        <p className="text-xs text-slate-500 font-bold uppercase tracking-[0.3em]">Native Chaos Experience</p>
      </div>

      {/* Primary Install Action */}
      <button 
        onClick={handleInstall}
        className="w-full bg-white text-slate-900 p-8 rounded-[2.5rem] flex flex-col items-center gap-2 shadow-2xl hover:scale-105 active:scale-95 transition-all group"
      >
        <div className="flex gap-4 mb-2">
          <i className="fa-brands fa-windows text-3xl text-sky-500"></i>
          <i className="fa-brands fa-apple text-3xl text-slate-400"></i>
          <i className="fa-brands fa-android text-3xl text-emerald-500"></i>
        </div>
        <span className="text-xl font-black uppercase tracking-tighter">Install LOLVERSE Now</span>
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">No Store Needed • Free • 2MB</span>
      </button>

      {/* Platform Instructions */}
      <div className="space-y-4">
        <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] px-2">Manual Installation</h3>
        
        <PlatformCard 
          icon="fa-brands fa-apple" 
          title="iOS / iPhone" 
          steps={["Open in Safari", "Tap 'Share' Button", "Select 'Add to Home Screen'"]} 
          color="bg-slate-800"
        />

        <PlatformCard 
          icon="fa-brands fa-chrome" 
          title="Android / Chrome" 
          steps={["Open in Chrome", "Tap ⋮ Menu", "Select 'Install App'"]} 
          color="bg-slate-800"
        />

        <PlatformCard 
          icon="fa-desktop" 
          title="PC / Desktop" 
          steps={["Open in Chrome/Edge", "Click ⊞ in Address Bar", "Select 'Install'"]} 
          color="bg-slate-800"
        />
      </div>

      <div className="bg-sky-500/10 border border-sky-500/20 p-6 rounded-3xl text-center">
        <p className="text-[10px] font-black text-sky-400 uppercase tracking-widest mb-1">Why Install?</p>
        <p className="text-xs text-slate-400 leading-relaxed">
          Installed apps launch instantly, work offline, and remove all browser clutter for the most addictive experience.
        </p>
      </div>
    </div>
  );
};

const PlatformCard: React.FC<{ icon: string; title: string; steps: string[]; color: string }> = ({ icon, title, steps, color }) => (
  <div className={`${color} p-6 rounded-3xl border border-white/5 space-y-3`}>
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-xl text-white">
        <i className={icon}></i>
      </div>
      <h4 className="text-sm font-black text-white uppercase">{title}</h4>
    </div>
    <div className="space-y-2">
      {steps.map((step, i) => (
        <div key={i} className="flex items-center gap-3 text-xs text-slate-400">
          <span className="w-5 h-5 rounded-full bg-slate-900 border border-white/10 flex items-center justify-center text-[10px] font-bold text-sky-400 shrink-0">{i+1}</span>
          {step}
        </div>
      ))}
    </div>
  </div>
);

export default DownloadView;
