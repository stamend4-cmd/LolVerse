
import React, { useState, useEffect, useCallback } from 'react';
import { UserProfile, RelatablePost } from '../../types';
import { generateRelatableMoment } from '../../services/gemini';
import { audio } from '../../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const RelatableAF: React.FC<Props> = ({ user, setUser }) => {
  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState<RelatablePost[]>([]);

  const fetchMore = useCallback(async () => {
    setLoading(true);
    try {
      const newPosts: RelatablePost[] = [];
      for (let i = 0; i < 3; i++) {
        const text = await generateRelatableMoment();
        newPosts.push({
          id: Math.random().toString(),
          text,
          reactions: {
            same: Math.floor(Math.random() * 200),
            whyMe: Math.floor(Math.random() * 100),
            noWay: Math.floor(Math.random() * 50)
          }
        });
      }
      setPosts(prev => [...prev, ...newPosts]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMore();
  }, [fetchMore]);

  const react = (postId: string, type: keyof RelatablePost['reactions']) => {
    audio.playPop();
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        return { ...p, reactions: { ...p.reactions, [type]: p.reactions[type] + 1 } };
      }
      return p;
    }));
    setUser(prev => ({ 
      ...prev, 
      laughs: prev.laughs + 1,
      exp: prev.exp + 5,
      dailyRelatableReactions: prev.dailyRelatableReactions + 1
    }));
  };

  return (
    <div className="p-4 space-y-6">
      <div className="flex flex-col items-center text-center space-y-2 py-4">
        <div className="w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center mb-2">
          <i className="fa-solid fa-user-check text-purple-400 text-3xl"></i>
        </div>
        <h2 className="text-2xl font-fun font-bold text-white">Relatable AF</h2>
        <p className="text-slate-400 text-sm">"Why is this literally me?"</p>
      </div>

      <div className="space-y-6">
        {posts.map((post) => (
          <div key={post.id} className="bg-slate-800/30 border border-white/5 rounded-3xl p-6 space-y-6 shadow-lg hover:border-purple-500/30 transition-all group">
            <p className="text-xl font-medium text-slate-100 leading-relaxed italic">
              "{post.text}"
            </p>
            
            <div className="flex gap-2">
              <ReactionButton 
                onClick={() => react(post.id, 'same')} 
                emoji="😭" 
                label="SAME" 
                count={post.reactions.same} 
                color="purple" 
              />
              <ReactionButton 
                onClick={() => react(post.id, 'whyMe')} 
                emoji="💀" 
                label="WHY ME" 
                count={post.reactions.whyMe} 
                color="blue" 
              />
              <ReactionButton 
                onClick={() => react(post.id, 'noWay')} 
                emoji="😳" 
                label="NO WAY" 
                count={post.reactions.noWay} 
                color="pink" 
              />
            </div>
          </div>
        ))}
      </div>

      <button 
        onClick={fetchMore}
        disabled={loading}
        className="w-full py-6 rounded-2xl border-2 border-dashed border-slate-700 text-slate-500 hover:text-purple-400 hover:border-purple-400 transition-all font-bold group"
      >
        {loading ? (
          <div className="w-6 h-6 border-2 border-purple-400 border-t-transparent rounded-full animate-spin mx-auto"></div>
        ) : (
          <span className="flex items-center justify-center gap-2">
            <i className="fa-solid fa-arrow-down animate-bounce"></i>
            Scroll for more relatable chaos
          </span>
        )}
      </button>
    </div>
  );
};

const ReactionButton: React.FC<{ 
  onClick: () => void; 
  emoji: string; 
  label: string; 
  count: number; 
  color: string;
}> = ({ onClick, emoji, label, count, color }) => {
  const colorMap: any = {
    purple: 'hover:bg-purple-500/20 text-purple-400 border-purple-500/20',
    blue: 'hover:bg-blue-500/20 text-blue-400 border-blue-500/20',
    pink: 'hover:bg-pink-500/20 text-pink-400 border-pink-500/20',
  };

  return (
    <button 
      onClick={onClick}
      className={`flex-1 flex flex-col items-center gap-1 p-3 rounded-2xl border transition-all active:scale-90 group ${colorMap[color] || ''}`}
    >
      <span className="text-2xl mb-1 group-active:scale-150 transition-transform duration-200">{emoji}</span>
      <span className="text-[10px] font-bold uppercase tracking-tighter opacity-70">{label}</span>
      <span className="text-sm font-bold">{count}</span>
    </button>
  );
};

export default RelatableAF;
