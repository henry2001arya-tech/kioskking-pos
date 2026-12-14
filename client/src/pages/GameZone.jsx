import React, { useEffect, useState } from 'react';

import {
  Trophy,
  Medal,
  Gift,
  Clock,
  Play,
  ArrowLeft
} from 'lucide-react';

import { getGameDashboard } from '../api/gameApi';

export default function GameZone({
  onPlay,
  onBack,
}) {

  const [dashboard, setDashboard] = useState({
    bestScore: 0,
    championName: 'KIOSKKING',
    championScore: 0,
  });

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    try {
      const data = await getGameDashboard();
      console.log("Dashboard API:", data);

      setDashboard({
        bestScore: data.bestScore,
        championName: data.championName,
        championScore: data.championScore,
      });
    } catch (err) {
      console.error('Failed to load game dashboard:', err);
    }
  }

  return (
    <div className="min-h-screen bg-[#fff8f1]">

      {/* Header */}
      <div className="sticky top-0 bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center px-4 py-4">

          <button
            onClick={onBack}
            className="mr-4 rounded-xl p-2 hover:bg-gray-100"
          >
            <ArrowLeft />
          </button>

          <div>
            <h1 className="text-4xl font-black text-orange-500">
              🎮 Game Zone
            </h1>
          </div>

        </div>
      </div>

      <div className="mx-auto max-w-xl p-5">

        {/* Main Game Card */}

        <div className="rounded-3xl bg-white p-6 shadow-xl">

          <div className="text-center">

            <h2 className="mt-3 text-3xl font-black">
              Slice Frenzy
            </h2>

          </div>

          {/* Stats */}

          <div className="mt-8 grid grid-cols-2 gap-4">

            <div className="rounded-2xl bg-yellow-50 p-4">

              <div className="flex items-center gap-2 text-yellow-600">
                <Trophy size={20} />
                <span className="font-bold">Champion</span>
              </div>

              <div className="mt-2 text-xl font-black">
                {dashboard.championName}
              </div>

              <div className="text-lg font-bold text-orange-500">
                {dashboard.championScore}
              </div>

            </div>

            <div className="rounded-2xl bg-blue-50 p-4">

              <div className="flex items-center gap-2 text-blue-600">
                <Medal size={20} />
                <span className="font-bold">
                  Your Best
                </span>
              </div>

              <div className="mt-3 text-3xl font-black">
                {dashboard.bestScore}
              </div>

            </div>

            <div className="rounded-2xl bg-green-50 p-4">

              <div className="flex items-center gap-2 text-green-600">
                <Gift size={20} />
                <span className="font-bold">
                  Reward
                </span>
              </div>

              <div className="mt-2 font-black">
              🎁 Claim at the counter
              </div>

            </div>

            <div className="rounded-2xl bg-orange-50 p-4">

              <div className="flex items-center gap-2 text-orange-600">
                <Clock size={20} />
                <span className="font-bold">
                  Duration
                </span>
              </div>

              <div className="mt-3 text-3xl font-black">
                60s
              </div>

            </div>

          </div>

          {/* Play */}

          <button
            onClick={onPlay}
            className="mt-8 flex w-full items-center justify-center gap-3 rounded-2xl bg-orange-500 py-4 text-xl font-black text-white hover:bg-orange-600"
          >
            <Play size={24} />
            PLAY NOW
          </button>

        </div>

        {/* Coming Soon */}

        <div className="mt-8 rounded-3xl bg-white p-6 shadow">

          <h3 className="text-xl font-black">
            🚀 Coming Soon
          </h3>

          <div className="mt-5 space-y-3">

            <div className="rounded-xl bg-gray-100 p-4">
              🍔 Burger Builder
            </div>

            <div className="rounded-xl bg-gray-100 p-4">
              🍕 Pizza Slice
            </div>

            <div className="rounded-xl bg-gray-100 p-4">
              🥤 Shake Master
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}