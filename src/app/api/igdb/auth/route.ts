import { NextResponse } from 'next/server';

let accessToken: string | null = null;
let tokenExpiresAt: number | null = null;

export async function GET() {
  if (accessToken && tokenExpiresAt && Date.now() < tokenExpiresAt) {
    return NextResponse.json({ accessToken });
  }

  const clientId = process.env.TWITCH_CLIENT_ID;
  const clientSecret = process.env.TWITCH_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return NextResponse.json({ error: 'Twitch client ID or secret not configured' }, { status: 500 });
  }

  const response = await fetch('https://id.twitch.tv/oauth2/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: `client_id=${clientId}&client_secret=${clientSecret}&grant_type=client_credentials`,
  });

  if (!response.ok) {
    const errorText = await response.text();
    return NextResponse.json({ error: `Failed to get access token: ${errorText}` }, { status: response.status });
  }

  const data = await response.json();
  accessToken = data.access_token;
  tokenExpiresAt = Date.now() + data.expires_in * 1000;

  return NextResponse.json({ accessToken });
}
