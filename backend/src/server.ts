import express, { Request, Response, NextFunction } from 'express';
import path from 'node:path';
import { latestStatus, history, uptimePercent } from './db';

// Einfacher Passwortschutz (HTTP Basic Auth)
function basicAuth(req: Request, res: Response, next: NextFunction) {
  const user = process.env.DASH_USER;
  const pass = process.env.DASH_PASS;
  if (!user || !pass) return next(); // kein Schutz konfiguriert

  const header = req.headers.authorization ?? '';
  const [scheme, encoded] = header.split(' ');
  if (scheme === 'Basic' && encoded) {
    const [u, p] = Buffer.from(encoded, 'base64').toString().split(':');
    if (u === user && p === pass) return next();
  }
  res.set('WWW-Authenticate', 'Basic realm="NetMon"').status(401).send('Login erforderlich');
}

export function startServer(port: number) {
  const app = express();
  app.use(basicAuth);

  // Frontend (statische Dateien) aus dem Ordner frontend/
  app.use(express.static(path.join(__dirname, '..', '..', 'frontend')));

  // REST-API
  app.get('/api/status', (_req, res) => {
    const rows = latestStatus() as { device: string }[];
    res.json(rows.map((r) => ({ ...r, uptime: uptimePercent(r.device) })));
  });

  app.get('/api/history/:device', (req, res) => {
    res.json(history(req.params.device, 50));
  });

  // Nur lokal lauschen: Zugriff von aussen nur ueber Nginx (HTTPS)
  const host = process.env.HOST ?? '127.0.0.1';
  app.listen(port, host, () => console.log(`Dashboard: http://${host}:${port}`));
}
