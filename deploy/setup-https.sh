#!/usr/bin/env bash
# Nginx + selbstsigniertes Zertifikat + Firewall fuer NetMon (Ubuntu/Debian)
# Aufruf: sudo ./setup-https.sh [hostname] [server-ip]
set -euo pipefail

HOST="${1:-netmon.firma.local}"
IP="${2:-}"
SSL_DIR=/etc/nginx/ssl

[ "$(id -u)" -eq 0 ] || { echo "Bitte mit sudo ausfuehren"; exit 1; }

echo "[1/5] Pakete installieren"
apt-get update -y
apt-get install -y nginx openssl ufw

echo "[2/5] Selbstsigniertes Zertifikat erstellen (365 Tage)"
mkdir -p "$SSL_DIR"
SAN="DNS:${HOST}"
[ -n "$IP" ] && SAN="${SAN},IP:${IP}"
openssl req -x509 -nodes -newkey rsa:2048 -days 365 \
  -keyout "$SSL_DIR/netmon.key" -out "$SSL_DIR/netmon.crt" \
  -subj "/C=DE/O=Firma GmbH/CN=${HOST}" \
  -addext "subjectAltName=${SAN}"
chmod 600 "$SSL_DIR/netmon.key"

echo "[3/5] Nginx-Konfiguration einrichten"
DIR="$(cd "$(dirname "$0")" && pwd)"
sed "s/netmon.firma.local/${HOST}/g" "$DIR/netmon.conf" > /etc/nginx/sites-available/netmon
ln -sf /etc/nginx/sites-available/netmon /etc/nginx/sites-enabled/netmon
rm -f /etc/nginx/sites-enabled/default

echo "[4/5] Konfiguration testen und Nginx neu laden"
nginx -t
systemctl enable nginx
systemctl reload nginx || systemctl restart nginx

echo "[5/5] Firewall (ufw): nur SSH, HTTP, HTTPS"
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw deny 3000/tcp
ufw --force enable
ufw status verbose

echo
echo "Fertig. Aufruf: https://${HOST}"
echo "Tipp: Hostname in /etc/hosts bzw. im DNS auf die Server-IP zeigen lassen."
