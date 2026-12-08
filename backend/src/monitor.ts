import fs from 'node:fs'
import path from 'node:path';
import type { Device, Status } from './types';
import { runCheck } from './checks';
import { saveCheck, lastStatusOf, cleanup } from './db';
import { sendAlert } from './alert';


export function loadDevices(): Device[] {
    const file = path.join(__dirname, '..', 'config', 'device.json');
    return JSON.parse(fs.readFileSync(file, 'utf-8')) as Device[];
}

async function checkAll(devices: Device[]) {
    //All Gerätes prüfen
    const results = await Promise.all(devices.map(runCheck));

    for (const r of results) {
        const previous: Status | null = lastStatusOf(r.device);
        saveCheck(r);

        // Alarm nur bei Statuswechsel
        if (previous && previous !== r.status) {
            const msg = 
                r.status === 'down'
                ? `AUSFALL: ${r.device} ist nicht erreichbar (${r.ts})`
                : `WIEDER ONLINE: ${r.device} (${r.latencyMs} ms)`;
            void sendAlert(msg);
        }
    }
}

export function startMonitor(intervalSec: number) {
    const devices = loadDevices();
    console.log(`Ueberwache ${devices.length} Geräte, Interval ${intervalSec}s`);

    const tick = () => checkAll(devices).catch((e) => console.error('Check-Fehler:', e));
    void tick();
    setInterval(tick, intervalSec * 1000);
    setInterval(() => cleanup(30), 24 * 60 *60 * 1000); //täglich aufräumen
}

