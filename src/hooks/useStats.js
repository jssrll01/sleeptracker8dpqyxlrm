import { useMemo } from 'react';
import { useSettings } from '../context/SettingsContext';
import { useData } from '../context/DataContext';
import { useExtras } from '../context/ExtrasContext';
import { ACHIEVEMENTS } from '../data/content';
import { compare, nightsOf, streaks } from '../utils/stats';
import { score, circDiff } from '../utils/sleep';
import { minsOf } from '../utils/time';

export function useGoal() {
  const { s } = useSettings();
  return useMemo(() => ({ hours: s.goalHours, bedMin: s.bedMin, wakeMin: s.wakeMin }), [s.goalHours, s.bedMin, s.wakeMin]);
}

export function useAchievements() {
  const { sessions } = useData();
  const { x } = useExtras();
  const goal = useGoal();
  return useMemo(() => {
    const ns = nightsOf(sessions);
    const wk = compare(sessions, goal, 7).cur;
    const c = {
      count: ns.length, naps: sessions.length - ns.length,
      longest: streaks(sessions, x.freezes).longest,
      best: ns.reduce((m, s) => Math.max(m, score(s, goal).total), 0),
      dreams: sessions.filter((s) => s.dream && String(s.dream).trim()).length,
      onGoal: ns.filter((s) => circDiff(minsOf(s.bed), goal.bedMin) <= 30).length,
      backedUp: (x.lastBackup || 0) > 0, consistency: wk.consistency || 0,
      debtFree: wk.n >= 5 && wk.debt === 0,
      challenges: Object.keys(x.challenges || {}).length
    };
    return { c, list: ACHIEVEMENTS.map((a) => ({ ...a, done: !!a.test(c) })) };
  }, [sessions, x.freezes, x.lastBackup, x.challenges, goal]);
}
