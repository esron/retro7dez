"use client";

import { useEffect, useState } from 'react';
import { Tabs } from '@/components/Tabs';

interface Game {
  id: number;
  name: string;
  first_release_date: number;
  platforms: { name: string }[];
}

interface Games {
  games7YearsAgo: Game[];
  games10YearsAgo: Game[];
}

const GameCard = ({ game }: { game: Game }) => {
  const releaseDate = new Date(game.first_release_date * 1000);
  const formattedDate = releaseDate.toLocaleDateString('pt-BR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="border rounded-lg p-4 bg-gray-100 dark:bg-gray-800">
      <h3 className="font-bold text-lg">{game.name}</h3>
      <p className="text-sm text-gray-500 dark:text-gray-300">{formattedDate}</p>
    </div>
  );
};

const GamesByPlatform = ({ games }: { games: Game[] }) => {
  const groupedGames = games.reduce((acc, game) => {
    game.platforms?.forEach(platform => {
      if (!acc[platform.name]) {
        acc[platform.name] = [];
      }
      acc[platform.name].push(game);
    });
    return acc;
  }, {} as Record<string, Game[]>);

  return (
    <div>
      {Object.entries(groupedGames).map(([platform, games]) => (
        <div key={platform} className="mb-8">
          <h3 className="text-xl font-semibold mb-4 text-black dark:text-zinc-50">{platform}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {games.map(game => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default function Home() {
  const [games, setGames] = useState<Games | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchGames = async () => {
      try {
        const response = await fetch('/api/igdb/games');
        if (!response.ok) {
          throw new Error('Failed to fetch games');
        }
        const data = await response.json();
        setGames(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchGames();
  }, []);

  const now = new Date();
  const year7 = now.getFullYear() - 7;
  const year10 = now.getFullYear() - 10;
  const month = now.toLocaleString('pt-BR', { month: 'long' });

  const tabs = games ? [
    {
      label: `Lançamentos de 7 anos atrás (${month} de ${year7})`,
      content: <GamesByPlatform games={games.games7YearsAgo} />,
    },
    {
      label: `Lançamentos de 10 anos atrás (${month} de ${year10})`,
      content: <GamesByPlatform games={games.games10YearsAgo} />,
    },
  ] : [];

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex min-h-screen w-full max-w-3xl flex-col items-center gap-8 py-16 px-8 bg-white dark:bg-black sm:items-start">
        <h1 className="text-4xl font-bold tracking-tight text-black dark:text-zinc-50">
          Retro7Dez
        </h1>

        {loading && <p>Carregando jogos...</p>}
        {error && <p className="text-red-500">{error}</p>}

        {games && <Tabs tabs={tabs} />}
      </main>
    </div>
  );
}
