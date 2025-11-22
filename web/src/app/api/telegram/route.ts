import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const revalidate = 0;

export async function POST(request: NextRequest) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    return NextResponse.json(
      {
        ok: false,
        error:
          'Telegram credentials missing. Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID environment variables.',
      },
      { status: 400 },
    );
  }

  const body = await request.json().catch(() => null);
  const message: string = body?.message ?? 'Test update from Agentic Monitor.';

  const telegramResponse = await fetch(
    `https://api.telegram.org/bot${token}/sendMessage`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        disable_web_page_preview: true,
      }),
      cache: 'no-store',
    },
  );

  if (!telegramResponse.ok) {
    const errorPayload = await telegramResponse.json().catch(() => null);
    return NextResponse.json(
      {
        ok: false,
        error:
          errorPayload?.description ??
          `Telegram API responded with status ${telegramResponse.status}`,
      },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true });
}
