// Telegram-Alarmierung. Ohne Token/Chat-ID wird nur in die Konsole geschrieben.
export async function sendAlert(message: string): Promise<void> {
  console.log(`[ALERT] ${message}`);

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text: message }),
    });
    if (!res.ok) console.error('Telegram-Fehler:', res.status);
  } catch (e) {
    console.error('Telegram nicht erreichbar:', (e as Error).message);
  }
}
