import { NextResponse } from 'next/server';

interface Game {
  id: number;
  name: string;
  first_release_date: number;
  platforms: { name: string }[];
}

let cachedGames: { [key: string]: Game[] } | null = null;
let cacheTimestamp: number | null = null;

export async function GET() {
  const now = new Date();
  const cacheKey = `${now.getFullYear()}-${now.getMonth()}`;

  if (cachedGames && cacheTimestamp && cacheTimestamp === now.getMonth()) {
    return NextResponse.json(cachedGames);
  }

  const authResponse = await fetch(`${process.env.NEXT_PUBLIC_URL}/api/igdb/auth`);
  if (!authResponse.ok) {
    const errorText = await authResponse.text();
    return NextResponse.json({ error: `Failed to authenticate with IGDB: ${errorText}` }, { status: 500 });
  }
  const { accessToken } = await authResponse.json();

  if (!accessToken) {
    return NextResponse.json({ error: 'Failed to get access token' }, { status: 500 });
  }

  const clientId = process.env.TWITCH_CLIENT_ID;
  if (!clientId) {
    return NextResponse.json({ error: 'Twitch client ID not configured' }, { status: 500 });
  }

  const getGames = async (yearsAgo: number) => {
    const year = now.getFullYear() - yearsAgo;
    const month = now.getMonth() + 1;
    const startDate = Math.floor(new Date(`${year}-${month}-01`).getTime() / 1000);
    const endDate = Math.floor(new Date(year, month, 0).getTime() / 1000);

    const response = await fetch('https://api.igdb.com/v4/games', {
      method: 'POST',
      headers: {
        'Client-ID': clientId,
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'text/plain',
      },
      body: `fields name, first_release_date, platforms.name; where first_release_date >= ${startDate} & first_release_date < ${endDate}; limit 50;`,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Failed to fetch games for ${yearsAgo} years ago: ${errorText}`);
      return [];
    }

    return response.json();
  };

  const [games7YearsAgo, games10YearsAgo] = await Promise.all([
    getGames(7),
    getGames(10),
  ]);

  const games = {
    games7YearsAgo,
    games10YearsAgo,
  };

  cachedGames = games;
  cacheTimestamp = now.getMonth();

  return NextResponse.json(games);
}
