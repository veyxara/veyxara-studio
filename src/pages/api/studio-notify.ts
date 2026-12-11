import type { APIRoute } from 'astro';

export const prerender = false;

const escapeMarkdown = (value: string): string =>
  value.replace(/([_*`\[])/g, '\\$1');

export const POST: APIRoute = async ({ request }) => {
  try {
    const { title, action = 'Notificación', url = '' } = await request.json();

    if (!title) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Falta el título' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const token = import.meta.env.TELEGRAM_BOT_TOKEN || process.env.TELEGRAM_BOT_TOKEN;
    const chatId = import.meta.env.TELEGRAM_CHAT_ID || process.env.TELEGRAM_CHAT_ID;

    if (!token || !chatId) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Faltan variables de entorno de Telegram' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const safeAction = escapeMarkdown(String(action));
    const safeTitle = escapeMarkdown(String(title));
    const safeUrl = escapeMarkdown(String(url));

    const text =
      `🔔 *VEYXARA STUDIO*\n\n` +
      `📌 *Acción:* ${safeAction}\n` +
      `🖼️ *Imagen:* ${safeTitle}\n` +
      (safeUrl ? `🔗 *Enlace:* ${safeUrl}\n` : '') +
      `⏰ *Fecha:* ${new Date().toLocaleString('es-CO', { timeZone: 'America/Bogota' })}`;

    const tgRes = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'Markdown',
      }),
    });

    if (!tgRes.ok) {
      const tgError = await tgRes.text();
      console.error('[Telegram API Error]', tgError);
      return new Response(
        JSON.stringify({ ok: false, error: tgError }),
        { status: 502, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ ok: true }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ ok: false, error: err instanceof Error ? err.message : 'Error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};