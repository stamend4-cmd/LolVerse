
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { UserProfile, Achievement, Mission, BelievedLie } from './types';
import CaptionChaos from './components/modes/CaptionChaos';
import WrongAnswers from './components/modes/WrongAnswers';
import HotTakes from './components/modes/HotTakes';
import RelatableAF from './components/modes/RelatableAF';
import FakeFacts from './components/modes/FakeFacts';
import BlurIt from './components/modes/BlurIt';
import Overreact from './components/modes/Overreact';
import MemeRoulette from './components/modes/MemeRoulette';
import Soundboard from './components/modes/Soundboard';
import ProfileView from './components/ProfileView';
import DownloadView from './components/DownloadView';
import Layout from './components/Layout';
import IntroScreen from './components/IntroScreen';
import { audio } from './services/audio';

const COMPREHENSIVE_ACHIEVEMENTS: Achievement[] = [
  { id: 'ach_first_caption', title: 'First Chaos', description: 'Submit your first caption.', icon: 'fa-pen-nib', unlocked: false, reward: 50, requirement: { field: 'totalCaptions', threshold: 1 } },
  { id: 'ach_caption_king', title: 'Caption King', description: 'Win 5 rounds of Caption Chaos.', icon: 'fa-crown', unlocked: false, reward: 500, requirement: { field: 'wins', threshold: 5 } },
  { id: 'ach_drama_addict', title: 'Drama Addict', description: 'Survive 100% meltdown levels.', icon: 'fa-masks-theater', unlocked: false, reward: 250, requirement: { field: 'totalMeltdowns', threshold: 10 } },
  { id: 'ach_meme_lord', title: 'Meme Lord', description: 'Perform 10 remixes in Meme Roulette.', icon: 'fa-magic-wand-sparkles', unlocked: false, reward: 300, requirement: { field: 'totalRemixes', threshold: 10 } },
  { id: 'ach_streak_master', title: 'Streak Master', description: 'Maintain a 7-day streak.', icon: 'fa-fire-alt', unlocked: false, reward: 1000, requirement: { field: 'streak', threshold: 7 } },
  { id: 'ach_accuracy_ace', title: 'Accuracy Ace', description: '90%+ accuracy (min 20 attempts).', icon: 'fa-crosshairs', unlocked: false, reward: 750, requirement: { field: 'accuracy', threshold: 90 } },
];

const DAILY_MISSIONS: Mission[] = [
  { id: 'm_daily_captions', title: 'Caption Spammer', description: 'Submit 5 captions today', target: 5, current: 0, reward: 100, xpReward: 200, completed: false, icon: 'fa-keyboard', field: 'dailyCaptions' },
  { id: 'm_daily_wrong_wins', title: 'Wrongfully Winning', description: 'Win 2 rounds of Wrong Answers', target: 2, current: 0, reward: 150, xpReward: 300, completed: false, icon: 'fa-trophy', field: 'dailyWrongAnswerWins' },
  { id: 'm_daily_relatable', title: 'Mood Expert', description: 'React to 10 RelatableAF posts', target: 10, current: 0, reward: 80, xpReward: 150, completed: false, icon: 'fa-face-grin-tears', field: 'dailyRelatableReactions' },
];

const INITIAL_LEADERBOARD: BelievedLie[] = [
  { id: 'l1', statement: "The first webcam was invented to watch a coffee pot.", beliefCount: 450, totalViews: 500, author: 'Techie99' },
  { id: 'l2', statement: "Strawberries aren't actually berries, but bananas are.", beliefCount: 380, totalViews: 420, author: 'FruitFacts' },
  { id: 'l3', statement: "A cloud can weigh more than a million pounds.", beliefCount: 310, totalViews: 400, author: 'WeatherBot' },
];

const getTodayStr = () => new Date().toISOString().split('T')[0];
const getYesterdayStr = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().split('T')[0];
};

const App: React.FC = () => {
  const [showIntro, setShowIntro] = useState(true);
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [user, setUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('lolverse_user');
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        ...parsed,
        believedLiesLeaderboard: parsed.believedLiesLeaderboard || INITIAL_LEADERBOARD,
        achievements: parsed.achievements || COMPREHENSIVE_ACHIEVEMENTS,
        missions: parsed.missions || DAILY_MISSIONS
      };
    }
    return {
      id: 'user_123',
      username: 'ChaosGamer42',
      avatar: 'https://picsum.photos/seed/funny/200',
      bio: 'Here for the laughs, stayed for the chaos 🤡',
      laughs: 1240,
      wins: 0,
      streak: 1,
      missionStreak: 0,
      lastMissionDate: "",
      accuracy: 0,
      totalAttempts: 0,
      totalCaptions: 0,
      totalRemixes: 0,
      totalMeltdowns: 0,
      dailyCaptions: 0,
      dailyWrongAnswerWins: 0,
      dailyRelatableReactions: 0,
      followers: 124,
      following: 89,
      level: 1,
      exp: 0,
      badges: ['Early Jester'],
      submittedLies: 0,
      believedLiesLeaderboard: INITIAL_LEADERBOARD,
      achievements: COMPREHENSIVE_ACHIEVEMENTS,
      missions: DAILY_MISSIONS
    };
  });

  useEffect(() => {
    // Capture the PWA install prompt
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  useEffect(() => {
    localStorage.setItem('lolverse_user', JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    let updated = false;
    let rewardLaughs = 0;
    let rewardXP = 0;
    let newBadges = [...user.badges];

    const newAchievements = user.achievements.map(ach => {
      if (ach.unlocked) return ach;
      if (ach.requirement) {
        const val = user[ach.requirement.field] as number;
        if (val >= ach.requirement.threshold) {
          updated = true;
          audio.playWin();
          rewardLaughs += ach.reward;
          rewardXP += ach.reward * 2;
          if (!newBadges.includes(ach.title)) newBadges.push(ach.title);
          return { ...ach, unlocked: true };
        }
      }
      return ach;
    });

    if (updated) {
      setUser(prev => ({ 
        ...prev, 
        achievements: newAchievements,
        laughs: prev.laughs + rewardLaughs,
        exp: prev.exp + rewardXP,
        badges: newBadges
      }));
    }
  }, [user.wins, user.totalCaptions, user.totalRemixes, user.totalMeltdowns]);

  if (showIntro) {
    return <IntroScreen onComplete={() => setShowIntro(false)} />;
  }

  return (
    <HashRouter>
      <Layout user={user}>
        <Routes>
          <Route path="/" element={<CaptionChaos user={user} setUser={setUser} />} />
          <Route path="/soundboard" element={<Soundboard user={user} setUser={setUser} />} />
          <Route path="/wrong-answers" element={<WrongAnswers user={user} setUser={setUser} />} />
          <Route path="/hot-takes" element={<HotTakes user={user} setUser={setUser} />} />
          <Route path="/relatable" element={<RelatableAF user={user} setUser={setUser} />} />
          <Route path="/fake-facts" element={<FakeFacts user={user} setUser={setUser} />} />
          <Route path="/blur-it" element={<BlurIt user={user} setUser={setUser} />} />
          <Route path="/overreact" element={<Overreact user={user} setUser={setUser} />} />
          <Route path="/roulette" element={<MemeRoulette user={user} setUser={setUser} />} />
          <Route path="/profile" element={<ProfileView user={user} setUser={setUser} />} />
          <Route path="/download" element={<DownloadView installPrompt={installPrompt} />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
};

export default App;
