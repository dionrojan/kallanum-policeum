import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export interface PersistentStats {
  totalMatchesCompleted: number;
  totalRoundsPlayed: number;
  policeSuccessCount: number;
  thiefEscapeCount: number;
  topPlayers: Record<
    string,
    {
      name: string;
      gamesPlayed: number;
      gamesWon: number;
      totalScore: number;
      bestScore: number;
    }
  >;
  updatedAt: string;
}

const DEFAULT_STATS: PersistentStats = {
  totalMatchesCompleted: 0,
  totalRoundsPlayed: 0,
  policeSuccessCount: 0,
  thiefEscapeCount: 0,
  topPlayers: {},
  updatedAt: new Date().toISOString(),
};

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../data');
const STATS_FILE = path.join(DATA_DIR, 'stats.json');

export class StatsStore {
  private stats: PersistentStats = { ...DEFAULT_STATS, topPlayers: {} };
  private initialized = false;

  async init(): Promise<void> {
    if (this.initialized) return;
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      const raw = await fs.readFile(STATS_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<PersistentStats>;
      this.stats = {
        ...DEFAULT_STATS,
        ...parsed,
        topPlayers: parsed.topPlayers ?? {},
      };
    } catch {
      this.stats = { ...DEFAULT_STATS, topPlayers: {} };
    }
    this.initialized = true;
  }

  getStats(): PersistentStats {
    return this.stats;
  }

  async recordRoundOutcome(policeSucceeded: boolean): Promise<void> {
    await this.init();
    this.stats.totalRoundsPlayed += 1;
    if (policeSucceeded) {
      this.stats.policeSuccessCount += 1;
    } else {
      this.stats.thiefEscapeCount += 1;
    }
    this.stats.updatedAt = new Date().toISOString();
    await this.persist();
  }

  async recordMatchCompleted(
    standings: Array<{ name: string; totalScore: number; rank: number }>,
  ): Promise<void> {
    await this.init();
    this.stats.totalMatchesCompleted += 1;
    for (const entry of standings) {
      const key = entry.name.trim().toLowerCase();
      if (!key) continue;
      const prev = this.stats.topPlayers[key] ?? {
        name: entry.name.trim(),
        gamesPlayed: 0,
        gamesWon: 0,
        totalScore: 0,
        bestScore: 0,
      };
      prev.name = entry.name.trim();
      prev.gamesPlayed += 1;
      if (entry.rank === 1) prev.gamesWon += 1;
      prev.totalScore += entry.totalScore;
      prev.bestScore = Math.max(prev.bestScore, entry.totalScore);
      this.stats.topPlayers[key] = prev;
    }
    this.stats.updatedAt = new Date().toISOString();
    await this.persist();
  }

  private async persist(): Promise<void> {
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      const tmp = `${STATS_FILE}.tmp`;
      await fs.writeFile(tmp, JSON.stringify(this.stats, null, 2), 'utf-8');
      await fs.rename(tmp, STATS_FILE);
    } catch (err) {
      console.error('Failed to persist stats:', err);
    }
  }
}
