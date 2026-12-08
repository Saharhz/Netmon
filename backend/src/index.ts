import fs from 'node:fs';
import path from 'node:path';
import {startMonitor} from './monitor';
import {startServer} from './server';


const envFile = path.join(__dirname, '..', '.env');
if (fs.existsSync(envFile)) {
    for (const line of fs.readFileSync(envFile, 'utf-8').split(/\r?\n/)) {
        const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
        if (m && !line.trim().startsWith('#') && process.env[m[1]] === undefined) {
            process.env[m[1]] = m[2];
        }
    }
}

const port = Number(process.env.PORT ?? 3000);
const interval = Number(process.env.CHECK_INTERVAL_SEC ?? 30);

startMonitor(interval);
startServer(port)

