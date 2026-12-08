export type Device = {
  name: string;
  host: string;
  type: 'ping' | 'tcp';
  port?: number;
};

export type Status = 'up' | 'down';

export type CheckResult = {
  device: string;
  status: Status;
  latencyMs: number | null;
  ts: string;
};
