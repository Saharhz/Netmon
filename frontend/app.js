// Holt den Status vom Backend (/api/status) und zeichnet die Karten.
async function load() {
  try {
    const res = await fetch('/api/status');
    const data = await res.json();
    const grid = document.getElementById('grid');
    grid.innerHTML = '';
    let down = 0;

    for (const d of data) {
      if (d.status === 'down') down++;

      const el = document.createElement('div');
      el.className = 'card ' + d.status;

      const name = document.createElement('div');
      name.className = 'name';
      name.textContent = d.device;

      const badge = document.createElement('div');
      badge.className = 'badge';
      badge.textContent = d.status === 'up' ? 'ONLINE' : 'OFFLINE';

      const meta = document.createElement('div');
      meta.className = 'meta';
      const lat = d.latencyMs != null ? d.latencyMs + ' ms' : '-';
      const up = d.uptime != null ? d.uptime + ' %' : '-';
      meta.textContent = 'Antwort: ' + lat + ' | Verfügbarkeit: ' + up;

      const time = document.createElement('div');
      time.className = 'meta';
      time.textContent = 'Zuletzt: ' + new Date(d.ts).toLocaleString('de-DE');

      el.append(name, badge, meta, time);
      grid.appendChild(el);
    }

    const s = document.getElementById('summary');
    s.textContent = down === 0 ? 'Alle Systeme online' : down + ' Gerät(e) offline';
    s.style.color = down === 0 ? 'var(--up)' : 'var(--down)';
  } catch (e) {
    document.getElementById('summary').textContent = 'Fehler beim Laden';
  }
}

load();
setInterval(load, 5000);
