import 'dotenv/config';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';

interface StoredMatchRecord {
  id: number;
  summary: string;
  mode: 'ai' | 'pvp';
  difficulty: 'easy' | 'medium' | 'hard';
  modeLabel: string;
  moves: number;
  winner: 'X' | 'O' | 'draw';
  outcomeLabel: string;
  time: string;
  createdAt: string;
}

interface StoredLeaderboard {
  totals: {
    X: number;
    O: number;
    draw: number;
    totalGames: number;
  };
  matches: StoredMatchRecord[];
}

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const MAX_STORED_MATCHES = 100;

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DATA_FILE = path.resolve(DATA_DIR, 'leaderboard.json');

const DEFAULT_DATA: StoredLeaderboard = {
  totals: { X: 0, O: 0, draw: 0, totalGames: 0 },
  matches: [],
};

let memoryStore: StoredLeaderboard = loadStoreFromDisk();

function loadStoreFromDisk(): StoredLeaderboard {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      return structuredClone(DEFAULT_DATA);
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredLeaderboard>;
    const totals = parsed.totals ?? DEFAULT_DATA.totals;
    const matches = Array.isArray(parsed.matches) ? parsed.matches : [];
    return {
      totals: {
        X: Number.isFinite(totals.X) && totals.X >= 0 ? totals.X : 0,
        O: Number.isFinite(totals.O) && totals.O >= 0 ? totals.O : 0,
        draw: Number.isFinite(totals.draw) && totals.draw >= 0 ? totals.draw : 0,
        totalGames:
          Number.isFinite(totals.totalGames) && totals.totalGames >= 0
            ? totals.totalGames
            : 0,
      },
      matches: matches.slice(0, MAX_STORED_MATCHES),
    };
  } catch {
    return structuredClone(DEFAULT_DATA);
  }
}

function saveStoreToDisk(nextStore: StoredLeaderboard): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpFile = `${DATA_FILE}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(nextStore, null, 2), 'utf8');
    fs.renameSync(tmpFile, DATA_FILE);
  } catch {
    // Keep serving from memory if filesystem is read-only
  }
}

function sanitizePlayerName(input: unknown, fallback: string): string {
  if (typeof input !== 'string') return fallback;
  const cleaned = input.replace(/[\r\n\t<>]/g, ' ').trim().slice(0, 20);
  return cleaned || fallback;
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(express.json({ limit: '64kb' }));

  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SyntaxError && 'body' in err) {
      res.status(400).json({ error: 'Invalid JSON request body.' });
      return;
    }
    next(err);
  });

  // Health probe for Cloud Run / production uptime checks
  app.get('/api/health', (_req: Request, res: Response) => {
    res.status(200).json({
      status: 'ok',
      app: 'TIC TAC TOE – Ultimate Gaming App',
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  });

  // Shared global scoreboard & recent matches
  app.get('/api/leaderboard', (_req: Request, res: Response) => {
    res.status(200).json({
      totals: memoryStore.totals,
      matches: memoryStore.matches.slice(0, 25),
    });
  });

  // Record a completed round with strict schema validation
  app.post('/api/matches', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Request body must be a JSON object.' });
      return;
    }

    const mode = body.mode === 'ai' || body.mode === 'pvp' ? body.mode : null;
    const difficulty =
      body.difficulty === 'easy' ||
      body.difficulty === 'medium' ||
      body.difficulty === 'hard'
        ? body.difficulty
        : 'medium';
    const winner =
      body.winner === 'X' || body.winner === 'O' || body.winner === 'draw'
        ? body.winner
        : null;
    const moves =
      typeof body.moves === 'number' &&
      Number.isInteger(body.moves) &&
      body.moves >= 1 &&
      body.moves <= 9
        ? body.moves
        : null;

    if (!mode || !winner || moves === null) {
      res.status(400).json({ error: 'Invalid match result payload.' });
      return;
    }

    const playerXName = sanitizePlayerName(body.playerXName, 'Player X');
    const playerOName = sanitizePlayerName(body.playerOName, 'Player O');
    const modeLabel = mode === 'ai' ? `vs AI (${difficulty})` : 'Two Player';
    const summary =
      winner === 'draw'
        ? `${playerXName} tied with ${playerOName}`
        : winner === 'X'
          ? `${playerXName} defeated ${playerOName}`
          : `${playerOName} defeated ${playerXName}`;
    const outcomeLabel = winner === 'draw' ? 'Draw' : `${winner} Won`;
    const now = new Date();

    const record: StoredMatchRecord = {
      id: Date.now(),
      summary,
      mode,
      difficulty,
      modeLabel,
      moves,
      winner,
      outcomeLabel,
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      createdAt: now.toISOString(),
    };

    const nextStore: StoredLeaderboard = {
      totals: {
        X: memoryStore.totals.X + (winner === 'X' ? 1 : 0),
        O: memoryStore.totals.O + (winner === 'O' ? 1 : 0),
        draw: memoryStore.totals.draw + (winner === 'draw' ? 1 : 0),
        totalGames: memoryStore.totals.totalGames + 1,
      },
      matches: [record, ...memoryStore.matches].slice(0, MAX_STORED_MATCHES),
    };

    memoryStore = nextStore;
    saveStoreToDisk(nextStore);

    res.status(201).json({
      record,
      totals: nextStore.totals,
      matches: nextStore.matches.slice(0, 25),
    });
  });

  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  const distDir = path.resolve(process.cwd(), 'dist');
  const distIndexHtml = path.resolve(distDir, 'index.html');
  const lifecycle = process.env.npm_lifecycle_event ?? '';
  const useProdStatic =
    process.env.NODE_ENV === 'production' ||
    (lifecycle !== 'dev' && fs.existsSync(distIndexHtml));

  if (useProdStatic) {
    app.use(
      '/assets',
      express.static(path.resolve(distDir, 'assets'), {
        maxAge: '7d',
        immutable: true,
      })
    );
    app.use(
      express.static(distDir, {
        maxAge: '1d',
        index: false,
      })
    );
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(distIndexHtml);
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const server = app.listen(PORT, HOST, () => {
    console.log(
      `NAMM GAME / TIC TAC TOE server listening on http://${HOST}:${PORT} (${useProdStatic ? 'production' : 'development'})`
    );
  });

  const shutdown = () => {
    server.close(() => {
      process.exit(0);
    });
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
