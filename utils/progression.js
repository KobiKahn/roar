export const XP_REWARDS = {
  basicExercise: 10,
  intermediateExercise: 15,
  advancedExercise: 20,
  dailyTraining: 20,
  voiceSample: 5,
  streakBonus: 10,
};

export const RANKS = [
  { name: 'Fox', minXp: 0, maxXp: 200 },
  { name: 'Panther', minXp: 200, maxXp: 500 },
  { name: 'Wolf', minXp: 500, maxXp: 1000 },
  { name: 'Bear', minXp: 1000, maxXp: 1500 },
  { name: 'Rhino', minXp: 1500, maxXp: 2000 },
  { name: 'Lion', minXp: 2000, maxXp: 3000 },
  { name: 'Dragon', minXp: 3000, maxXp: Infinity },
];

export function getRankForXp(xp = 0) {
  const safeXp = Math.max(0, Number(xp) || 0);

  return RANKS.find((rank) => safeXp >= rank.minXp && safeXp < rank.maxXp)?.name || 'Dragon';
}

export function getRankProgress(xp = 0) {
  const safeXp = Math.max(0, Number(xp) || 0);
  const rankIndex = RANKS.findIndex((rank) => safeXp >= rank.minXp && safeXp < rank.maxXp);
  const currentRank = RANKS[rankIndex === -1 ? RANKS.length - 1 : rankIndex];
  const nextRank = RANKS[Math.min(rankIndex + 1, RANKS.length - 1)];

  if (!Number.isFinite(currentRank.maxXp)) {
    return {
      currentRank,
      nextRank: null,
      progress: 1,
      xpIntoRank: safeXp - currentRank.minXp,
      xpNeeded: 0,
    };
  }

  const xpIntoRank = safeXp - currentRank.minXp;
  const xpNeeded = currentRank.maxXp - currentRank.minXp;

  return {
    currentRank,
    nextRank,
    progress: Math.min(1, Math.max(0, xpIntoRank / xpNeeded)),
    xpIntoRank,
    xpNeeded,
  };
}

export function addXp(progress, amount) {
  const earnedXp = Number(amount) || 0;
  const xp = Math.max(0, (Number(progress?.xp) || 0) + earnedXp);
  const rank = getRankForXp(xp);

  return {
    ...progress,
    xp,
    rank,
  };
}

export function getExerciseXp(difficulty = 'Beginner') {
  if (difficulty === 'Advanced') {
    return XP_REWARDS.advancedExercise;
  }

  if (difficulty === 'Intermediate') {
    return XP_REWARDS.intermediateExercise;
  }

  return XP_REWARDS.basicExercise;
}

export function calculateAverageHz(history = []) {
  const hzValues = history
    .map((item) => item.hz)
    .filter((hz) => typeof hz === 'number' && Number.isFinite(hz));

  if (!hzValues.length) {
    return null;
  }

  return Math.round(hzValues.reduce((total, hz) => total + hz, 0) / hzValues.length);
}

export function calculateBestHz(history = []) {
  const hzValues = history
    .map((item) => item.hz)
    .filter((hz) => typeof hz === 'number' && Number.isFinite(hz));

  if (!hzValues.length) {
    return null;
  }

  return Math.min(...hzValues);
}
