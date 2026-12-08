import { execFile } from 'node:child_process';
import net from 'node:net';
import os from 'node:os';
import { Device, CheckResult } from './types';

// ICMP-Ping ueber das System-Kommando (funktioniert ohne Root-Rechte)
function pingArgs(host: string): string[] {
  switch (os.platform()) {
    case 'win32':  return ['-n', '1', '-w', '2000', host];
    case 'darwin': return ['-c', '1', '-W', '2000', host];
    default:       return ['-c', '1', '-W', '2', host];
  }
}

function checkPing(host: string): Promise<number | null> {
  return new Promise((resolve) => {
    const start = Date.now();
    execFile('ping', pingArgs(host), { timeout: 4000 }, (err) => {
      resolve(err ? null : Date.now() - start);
    });
  });
}

// TCP-Port-Check mit dem net-Modul
function checkTcp(host: string, port: number): Promise<number | null> {
  return new Promise((resolve) => {
    const start = Date.now();
    const socket = new net.Socket();
    const finish = (ok: boolean) => {
      socket.destroy();
      resolve(ok ? Date.now() - start : null);
    };
    socket.setTimeout(2000);
    socket.once('connect', () => finish(true));
    socket.once('timeout', () => finish(false));
    socket.once('error', () => finish(false));
    socket.connect(port, host);
  });
}

export async function runCheck(device: Device): Promise<CheckResult> {
  const latency =
    device.type === 'tcp'
      ? await checkTcp(device.host, device.port ?? 80)
      : await checkPing(device.host);

  return {
    device: device.name,
    status: latency === null ? 'down' : 'up',
    latencyMs: latency,
    ts: new Date().toISOString(),
  };
}

