import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;
const OPENSKY_BASE = 'https://opensky-network.org/api';

app.use(cors());

// Serve the built Vite frontend
app.use(express.static(path.join(__dirname, '..', 'dist')));

// Proxy endpoint
app.get('/api/opensky/*', async (req, res) => {
  const openskyPath = req.path.replace('/api/opensky', '');
  const url = `${OPENSKY_BASE}${openskyPath}`;

  try {
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(25000),
    });

    if (!response.ok) {
      const retryAfter = response.headers.get(
        'X-Rate-Limit-Retry-After-Seconds'
      );
      if (retryAfter)
        res.setHeader('X-Rate-Limit-Retry-After-Seconds', retryAfter);
      res.status(response.status).json({ error: response.statusText });
      return;
    }

    const data = await response.json();
    res.setHeader('Cache-Control', 'public, max-age=8');
    res.json(data);
  } catch {
    res.status(502).json({ error: 'Upstream request failed' });
  }
});

// SPA fallback
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, '..', 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Proxy server running on http://localhost:${PORT}`);
});
