
export enum GameMode {
  CAPTION_CHAOS = 'CAPTION_CHAOS',
  WRONG_ANSWERS = 'WRONG_ANSWERS',
  FAKE_FACTS = 'FAKE_FACTS',
  OVERREACT = 'OVERREACT',
  RELATABLE_AF = 'RELATABLE_AF',
  HOT_TAKES = 'HOT_TAKES',
  BLUR_IT = 'BLUR_IT',
  MEME_ROULETTE = 'MEME_ROULETTE',
  SOUNDBOARD = 'SOUNDBOARD'
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  reward: number;
  requirement?: {
    field: keyof UserProfile;
    threshold: number;
  };
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  target: number;
  current: number;
  reward: number;
  xpReward: number;
  completed: boolean;
  icon: string;
  field: keyof UserProfile;
}

export interface BelievedLie {
  id: string;
  statement: string;
  beliefCount: number;
  totalViews: number;
  author: string;
}

export interface UserProfile {
  id: string;
  username: string;
  avatar: string;
  bio: string;
  laughs: number;
  wins: number;
  streak: number;
  missionStreak: number;
  lastMissionDate: string;
  accuracy: number;
  totalAttempts: number;
  totalCaptions: number;
  totalRemixes: number;
  totalMeltdowns: number;
  dailyCaptions: number;
  dailyWrongAnswerWins: number;
  dailyRelatableReactions: number;
  followers: number;
  following: number;
  level: number;
  exp: number;
  badges: string[];
  achievements: Achievement[];
  missions: Mission[];
  submittedLies: number;
  believedLiesLeaderboard: BelievedLie[];
}

export interface Caption {
  id: string;
  userId: string;
  username: string;
  text: string;
  votes: number;
}

export interface RelatablePost {
  id: string;
  text: string;
  reactions: {
    same: number;
    whyMe: number;
    noWay: number;
  };
}

export interface FakeFact {
  id: string;
  statement: string;
  isReal: boolean;
  explanation: string;
}

export interface WrongAnswer {
  id: string;
  text: string;
  votes: number;
}

export interface WrongAnswerGame {
  id: string;
  question: string;
  answers: WrongAnswer[];
}
