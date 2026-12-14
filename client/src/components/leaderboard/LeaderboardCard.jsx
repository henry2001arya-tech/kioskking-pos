import React from "react";
import { Trophy, Medal, ArrowLeft } from "lucide-react";

export default function LeaderboardCard({
  leaderboard = [],
  me = {},
  onBack,
}) {
  const isInTopFive = leaderboard.some(
    (player) => player.rank === me.rank
  );

  return (
    <div className="space-y-6">

      {/* Header */}

      <div className="rounded-[28px] bg-gradient-to-r from-orange-500 to-red-500 p-6 text-white shadow-2xl">

        <div className="flex items-center gap-4">

          <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-white/20">
            <Trophy size={34} />
          </div>

          <div>

            <p className="text-sm font-semibold uppercase tracking-widest opacity-80">
              KIOSKKING GAME ZONE
            </p>

            <h1 className="mt-1 text-4xl font-black">
              Leaderboard
            </h1>

            <p className="mt-2 text-sm opacity-90">
              Top players waiting for their order.
            </p>

          </div>

        </div>

      </div>

      {/* Top Players */}

      <div className="rounded-[28px] bg-white p-6 shadow-2xl">

        <div className="flex items-center gap-3">

          <Medal
            size={28}
            className="text-orange-500"
          />

          <div>

            <h2 className="text-2xl font-black">
              Top 5 Players
            </h2>

            <p className="text-sm text-gray-500">
              Highest scores
            </p>

          </div>

        </div>

        <div className="mt-6 space-y-4">

          {leaderboard.length === 0 && (

            <div className="rounded-2xl border border-dashed border-gray-300 p-8 text-center">

              <p className="font-semibold text-gray-500">
                No scores available yet.
              </p>

            </div>

          )}

          {leaderboard.map((player, index) => {

            const highlight =
              player.rank === me.rank;

            return (

              <div
                key={player.rank || index}
                className={`flex items-center justify-between rounded-2xl border p-4 transition

                ${
                  highlight
                    ? "border-orange-400 bg-orange-50"
                    : "border-gray-200 bg-gray-50"
                }`}
              >

                <div className="flex items-center gap-4">

                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl font-black text-white

                    ${
                      index === 0
                        ? "bg-yellow-500"
                        : index === 1
                        ? "bg-gray-500"
                        : index === 2
                        ? "bg-orange-500"
                        : "bg-black"
                    }`}
                  >
                    {index + 1}
                  </div>

                  <div>

                    <h3 className="text-lg font-black text-gray-900">
                      {player.name}
                    </h3>

                    {highlight && (

                      <p className="text-sm font-semibold text-orange-600">
                        You
                      </p>

                    )}

                  </div>

                </div>

                <div className="text-right">

                  <p className="text-xs font-bold uppercase tracking-widest text-gray-500">
                    Score
                  </p>

                  <p className="text-3xl font-black text-orange-600">
                    {player.highest_score ?? player.score}
                  </p>

                </div>

              </div>

            );
          })}

        </div>

      </div>

      {/* Your Score */}

      {!isInTopFive && (

        <div className="rounded-[28px] border-2 border-orange-400 bg-white p-6 shadow-xl">

          <h2 className="text-2xl font-black text-gray-900">
            Your Score
          </h2>

          <div className="mt-5 grid grid-cols-3 gap-4">

            <div className="rounded-2xl bg-orange-50 p-4 text-center">

              <p className="text-xs font-bold uppercase tracking-widest text-orange-600">
                Rank
              </p>

              <p className="mt-2 text-3xl font-black text-orange-600">
                #{me.rank || "-"}
              </p>

            </div>

            <div className="rounded-2xl bg-orange-50 p-4 text-center">

              <p className="text-xs font-bold uppercase tracking-widest text-orange-600">
                Score
              </p>

              <p className="mt-2 text-3xl font-black text-orange-600">
                {me.score || 0}
              </p>

            </div>

            <div className="rounded-2xl bg-orange-50 p-4 text-center">

              <p className="text-xs font-bold uppercase tracking-widest text-orange-600">
                Best
              </p>

              <p className="mt-2 text-3xl font-black text-orange-600">
                {me.highestScore || me.score || 0}
              </p>

            </div>

          </div>

        </div>

      )}

      {/* Back */}

      <button
        onClick={onBack}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-black py-4 text-lg font-black text-white transition hover:bg-gray-800"
      >
        <ArrowLeft size={22} />
        Back To Menu
      </button>

    </div>
  );
}