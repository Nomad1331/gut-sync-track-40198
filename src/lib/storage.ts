import { PoopLog, UserStats, LeaderboardEntry } from "@/types/poop";

const STORAGE_KEY = "poop_logs";
const USERNAME_KEY = "poop_username";

export const getUsername = (): string => {
  const stored = localStorage.getItem(USERNAME_KEY);
  if (stored) return stored;
  
  // Generate a random username
  const adjectives = ["Royal", "Swift", "Mighty", "Golden", "Noble"];
  const nouns = ["Throne", "King", "Queen", "Champion", "Master"];
  const username = `${adjectives[Math.floor(Math.random() * adjectives.length)]}${nouns[Math.floor(Math.random() * nouns.length)]}${Math.floor(Math.random() * 1000)}`;
  
  localStorage.setItem(USERNAME_KEY, username);
  return username;
};

export const setUsername = (username: string): void => {
  localStorage.setItem(USERNAME_KEY, username);
};

export const getLogs = (): PoopLog[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
};

export const saveLogs = (logs: PoopLog[]): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
};

export const addLog = (log: Omit<PoopLog, "id">): PoopLog => {
  const logs = getLogs();
  const newLog = {
    ...log,
    id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
  };
  logs.unshift(newLog);
  saveLogs(logs);
  return newLog;
};

export const getStats = (): UserStats => {
  const logs = getLogs();
  const now = Date.now();
  const todayStart = new Date().setHours(0, 0, 0, 0);
  const weekStart = now - 7 * 24 * 60 * 60 * 1000;

  const todayLogs = logs.filter(log => log.timestamp >= todayStart);
  const weekLogs = logs.filter(log => log.timestamp >= weekStart);

  const bristolCounts: Record<number, number> = {};
  let totalSatisfaction = 0;
  let totalDuration = 0;

  logs.forEach(log => {
    bristolCounts[log.bristolType] = (bristolCounts[log.bristolType] || 0) + 1;
    totalSatisfaction += log.satisfaction;
    totalDuration += log.duration;
  });

  const mostCommonBristol = Object.entries(bristolCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 4;

  // Calculate streak
  let streak = 0;
  const sortedLogs = [...logs].sort((a, b) => b.timestamp - a.timestamp);
  let currentDate = new Date().setHours(0, 0, 0, 0);
  
  for (const log of sortedLogs) {
    const logDate = new Date(log.timestamp).setHours(0, 0, 0, 0);
    if (logDate === currentDate || logDate === currentDate - 24 * 60 * 60 * 1000) {
      if (logDate < currentDate) {
        currentDate = logDate;
        streak++;
      }
    } else {
      break;
    }
  }

  return {
    totalLogs: logs.length,
    todayCount: todayLogs.length,
    weekCount: weekLogs.length,
    averageDuration: logs.length > 0 ? Math.round(totalDuration / logs.length) : 0,
    mostCommonBristol: parseInt(mostCommonBristol as string),
    averageSatisfaction: logs.length > 0 ? totalSatisfaction / logs.length : 0,
    currentStreak: streak,
  };
};

export const getLeaderboard = (): LeaderboardEntry[] => {
  // Only show real user data
  const currentUser = getUsername();
  const userStats = getStats();
  
  if (userStats.totalLogs === 0) {
    return [];
  }
  
  return [
    { username: currentUser, count: userStats.totalLogs, rank: 1 }
  ];
};
