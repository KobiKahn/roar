import AsyncStorage from '@react-native-async-storage/async-storage';

import { getRankForXp } from './progression.js';

const USER_PROGRESS_KEY = 'roar:userProgress:v2';
const LEGACY_USER_PROGRESS_KEY = 'roar:userProgress';
const NIGHT_MODE_KEY = 'roar:isNightMode';
let memoryProgress = null;
let memoryNightMode = true;

export const defaultUserProgress = {
  totalSessions: 0,
  streak: 0,
  xp: 0,
  rank: 'Fox',
  bestHz: null,
  averageHz: null,
  selectedLanguage: 'english',
  history: [],
};

function createDefaultUserProgress() {
  return {
    ...defaultUserProgress,
  };
}

function normalizeProgress(progress = {}) {
  const xp = Number(progress.xp ?? progress.lifetimeXP) || 0;
  const progressFields = { ...progress };

  delete progressFields.lifetimeXP;
  delete progressFields.monthlyXP;
  delete progressFields.currentRank;
  delete progressFields.currentSeason;

  return {
    ...createDefaultUserProgress(),
    ...progressFields,
    xp,
    streak: Number(progress.streak) || 0,
    totalSessions: Number(progress.totalSessions) || 0,
    bestHz: typeof progress.bestHz === 'number' ? progress.bestHz : null,
    averageHz: typeof progress.averageHz === 'number' ? progress.averageHz : null,
    selectedLanguage: progress.selectedLanguage || defaultUserProgress.selectedLanguage,
    history: Array.isArray(progress.history) ? progress.history : [],
    rank: getRankForXp(xp),
  };
}

export async function getUserProgress() {
  let storedProgress = null;

  try {
    storedProgress = await AsyncStorage.getItem(USER_PROGRESS_KEY);
  } catch (error) {
    return memoryProgress || createDefaultUserProgress();
  }

  if (!storedProgress) {
    return createDefaultUserProgress();
  }

  try {
    return normalizeProgress(JSON.parse(storedProgress));
  } catch (error) {
    return createDefaultUserProgress();
  }
}

export async function saveUserProgress(progress) {
  const normalizedProgress = normalizeProgress(progress);

  memoryProgress = normalizedProgress;

  try {
    await AsyncStorage.setItem(USER_PROGRESS_KEY, JSON.stringify(normalizedProgress));
  } catch (error) {
    return normalizedProgress;
  }

  return normalizedProgress;
}

export async function updateUserProgress(updates) {
  const currentProgress = await getUserProgress();
  const nextUpdates = typeof updates === 'function' ? updates(currentProgress) : updates;

  return saveUserProgress({
    ...currentProgress,
    ...nextUpdates,
  });
}

export async function resetUserProgress() {
  memoryProgress = null;

  try {
    await AsyncStorage.removeItem(USER_PROGRESS_KEY);
    await AsyncStorage.removeItem(LEGACY_USER_PROGRESS_KEY);
  } catch (error) {
    return createDefaultUserProgress();
  }

  return createDefaultUserProgress();
}

export async function getNightModePreference() {
  try {
    const storedPreference = await AsyncStorage.getItem(NIGHT_MODE_KEY);

    if (storedPreference === null) {
      return memoryNightMode;
    }

    return storedPreference === 'true';
  } catch (error) {
    return memoryNightMode;
  }
}

export async function saveNightModePreference(isNightMode) {
  memoryNightMode = isNightMode;

  try {
    await AsyncStorage.setItem(NIGHT_MODE_KEY, isNightMode ? 'true' : 'false');
  } catch (error) {
    return isNightMode;
  }

  return isNightMode;
}
