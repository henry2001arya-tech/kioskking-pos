import React, {
  useEffect,
  useRef,
  useState,
  useCallback
} from 'react'
import {
  getLeaderboard,
  getCustomer,
  saveCustomerScore,
  saveGameScore,
} from "../services/gameService";
import GameContainer from "../components/GameContainer";
export default function Game({
  onExit
})
 {
  const [score, setScore] = useState(0)
  
  const [playerName, setPlayerName] =useState('')

  const [playerPhone, setPlayerPhone] = useState('')

  const [birthDay, setBirthDay] = useState('')

  const [birthMonth, setBirthMonth] = useState('')

  const [saving, setSaving] = useState(false)

  const [leaderboard, setLeaderboard] = useState([])
  const [customerExists, setCustomerExists] = useState(false)
  const [saveError, setSaveError] = useState('')

  const [customerUid, setCustomerUid] = useState(null)
  const [gamePhase, setGamePhase] = useState("playing");
  const finalScoreRef = useRef(0);
  useEffect(() => {
    initializeGame();
  }, []);

  async function initializeGame() {
    try {
      const leaderboardData = await getLeaderboard();
      setLeaderboard(leaderboardData.leaderboard || []);
  
      const customerData = await getCustomer();
      setCustomerUid(customerData.uid);
  
      setCustomerExists(customerData.registered);
    } catch (err) {
      console.error(err);
    }
  }


async function handleSaveScore(){
  const day = Number(birthDay)
  const month = Number(birthMonth)
  
  if (
    !playerName ||
    !playerPhone ||
    !birthDay ||
    !birthMonth
  ){
    alert('Please fill all fields')
    return
  }
  
  if(playerPhone.length !== 10){
    alert('Please enter valid 10 digit mobile number')
    return
  }
  
  if(
    !Number.isInteger(day) ||
    day < 1 ||
    day > 31
  ){
    alert('Please enter valid birth day')
    return
  }
  
  if(
    !Number.isInteger(month) ||
    month < 1 ||
    month > 12
  ){
    alert('Please enter valid birth month')
    return
  }
  setSaving(true)
  
  try {

    await saveCustomerScore({
      name: playerName,
      phone: playerPhone,
      birthDay,
      birthMonth,
    });
    
    const response = await saveGameScore({
      customerUid,
      score: finalScoreRef.current,
    });
    
    setLeaderboard(response.leaderboard || []);
    setGamePhase("leaderboard");
  
  }
  catch (err) {

    console.error(err);
  
    setSaveError(
      err.message || "Phone number is already registered"
    );
  
  }
  finally{
    setSaving(false)
  }
}
async function saveExistingCustomer(finalScore) {
  try {
    const response = await saveGameScore({
      customerUid,
      score: finalScore,
    });

    setScore(finalScore);

    setLeaderboard(response.leaderboard || []);

    setGamePhase("leaderboard");
  } catch (err) {
    console.error(err);
  }
}
const handleLeaderboard = useCallback(async (result) => {

  const finalScore = result.score || 0;

  finalScoreRef.current = finalScore;

  setScore(finalScore);

  if (customerExists) {
    await saveExistingCustomer(finalScore);
  } else {
    setGamePhase("register");
  }
}, [customerExists]);
if (gamePhase === "playing") {
  return (
    <GameContainer
      onLeaderboard={handleLeaderboard}
    />
  );
}
return (
  <div className="min-h-screen bg-[#fff7f0] p-3 pb-10 md:p-8">

    <div className="mx-auto max-w-5xl">
    {gamePhase === "register" && (
  <div className="min-h-screen bg-[#fff7f0] flex items-center justify-center p-4">

    <div className="w-full max-w-lg rounded-[32px] bg-white shadow-2xl overflow-hidden">

      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-red-500 p-8 text-center text-white">

        <p className="text-sm font-bold tracking-[0.25em] uppercase">
          KIOSKKING GAME ZONE
        </p>

        <h1 className="mt-3 text-4xl font-black">
          Great Game!
        </h1>

        <p className="mt-2 text-orange-100">
          Save your score and win rewards.
        </p>

      </div>

      {/* Score */}
      <div className="px-8 pt-8">

        <div className="rounded-3xl bg-black text-white p-6 text-center">

          <p className="text-sm uppercase tracking-widest text-orange-300">
            Your Score
          </p>

          <h2 className="mt-2 text-6xl font-black text-orange-400">
            {score}
          </h2>

        </div>

      </div>

      {/* Form */}
      <div className="p-8 space-y-5">

        <div>

          <label className="block text-sm font-bold mb-2">
            Full Name
          </label>

          <input
            type="text"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            placeholder="Enter your name"
            className="w-full rounded-2xl border border-gray-300 px-4 py-4 focus:border-orange-500 focus:outline-none"
          />

        </div>

        <div>

          <label className="block text-sm font-bold mb-2">
            Mobile Number
          </label>

          <input
            type="tel"
            maxLength={10}
            value={playerPhone}
            onChange={(e) => {
              setPlayerPhone(e.target.value);
              setSaveError("");
            }}
            placeholder="10 digit mobile number"
            className="w-full rounded-2xl border border-gray-300 px-4 py-4 focus:border-orange-500 focus:outline-none"
          />

        </div>

        <div className="grid grid-cols-2 gap-4">

          <div>

            <label className="block text-sm font-bold mb-2">
              Birth Day
            </label>

            <input
              type="number"
              value={birthDay}
              onChange={(e) => setBirthDay(e.target.value)}
              placeholder="DD"
              className="w-full rounded-2xl border border-gray-300 px-4 py-4 focus:border-orange-500 focus:outline-none"
            />

          </div>

          <div>

            <label className="block text-sm font-bold mb-2">
              Birth Month
            </label>

            <input
              type="number"
              value={birthMonth}
              onChange={(e) => setBirthMonth(e.target.value)}
              placeholder="MM"
              className="w-full rounded-2xl border border-gray-300 px-4 py-4 focus:border-orange-500 focus:outline-none"
            />

          </div>

        </div>

        {saveError && (
          <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-red-600 text-sm">
            {saveError}
          </div>
        )}

        <button
          onClick={handleSaveScore}
          disabled={saving}
          className="w-full rounded-2xl bg-orange-500 py-4 text-lg font-black text-white hover:bg-orange-600 transition disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save & Get Rewards"}
        </button>

      </div>

    </div>

  </div>
)}
    {gamePhase === "leaderboard" && (
      <>
        <div className="rounded-[28px] bg-gradient-to-r from-orange-500 to-red-500 p-5 text-white shadow-2xl md:p-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

            <div>

              <p className="text-sm font-semibold uppercase tracking-widest opacity-80">
                KIOSKKING GAME ZONE
              </p>

              <h1 className="mt-2 text-3xl font-black md:text-6xl">
                Leaderboard
              </h1>
              <p className="mt-3 text-sm opacity-90 md:text-lg">
                Beat the high score while waiting for your order.
              </p>

            </div>


            <div className="rounded-3xl bg-white/20 p-4 backdrop-blur md:p-6">

              <p className="text-sm font-semibold uppercase opacity-80">
                Current Champion
              </p>

              <h2 className="mt-2 text-4xl font-black md:text-5xl">
              {leaderboard[0]?.highest_score || 0}
              </h2>

              <p className="mt-2 text-lg font-semibold">
              {leaderboard[0]?.name || 'No Player Yet'}
              </p>
              
            </div>

          </div>

        </div>


        <div className="mt-6 rounded-[28px] bg-black p-4 text-white shadow-2xl md:p-6">

          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

            <div>

              <p className="text-sm font-bold uppercase tracking-widest text-orange-400">
                KIOSKKING MINI GAME
              </p>

              <h2 className="mt-2 text-3xl font-black md:text-5xl">
                Slice Frenzy
              </h2>

              <p className="mt-3 text-sm text-gray-300 md:text-lg">
                Slice as many foods as you can while avoiding bombs.
              </p>

            </div>


            <div className="grid grid-cols-3 gap-3">

              <div className="rounded-2xl bg-white/10 p-4 text-center">

                <p className="text-xs uppercase tracking-widest text-gray-400">
                  Score
                </p>

                <p className="mt-1 text-3xl font-black text-orange-400">
                  {score}
                </p>

              </div>


              <div className="rounded-2xl bg-white/10 p-4 text-center">

                <p className="text-xs uppercase tracking-widest text-gray-400">
                  Best
                </p>

                <p className="mt-1 text-3xl font-black text-yellow-400">
                {leaderboard[0]?.highest_score || 0}
                </p>

              </div>

            </div>

          </div>

          </div>
          </>
          )}
      
          {gamePhase === "menu" && (
            <div className="flex h-[70vh] items-center justify-center">
              <button
                onClick={() => setGamePhase("playing")}
                className="rounded-xl bg-orange-500 px-10 py-5 text-2xl font-bold text-white"
              >
                Start Slice Frenzy
              </button>
            </div>
          )}
          
         
          {gamePhase === "leaderboard" && (
          <div className="mt-6 rounded-[28px] bg-white p-4 shadow-2xl md:p-6">

          <div className="flex items-center justify-between border-b pb-4">

            <div>

              <h2 className="text-2xl font-black text-gray-900 md:text-3xl">
                Top Players
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Updated live from KIOSKKING gameplay.
              </p>

            </div>

          </div>


          <div className="mt-6 space-y-4">

          {leaderboard.map((player, index) => (

              <div
              key={index}
                className="flex flex-col gap-4 rounded-[24px] border border-gray-100 bg-gray-50 p-4 md:flex-row md:items-center md:justify-between"
              >

                <div className="flex items-center gap-3">

                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-black text-xl font-black text-white">
                  {index + 1}
                  </div>

                  <div>

                    <h3 className="text-xl font-black text-gray-900">
                      {player.name}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      
                    </p>

                  </div>

                </div>


                <div className="flex items-center gap-3">

                  <div className="rounded-2xl bg-orange-100 px-4 py-3 text-center">

                    <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
                      Score
                    </p>

                    <p className="mt-1 text-2xl font-black text-orange-950">
                    {player.highest_score}
                    </p>

                  </div>

                </div>

              </div>
            ))}

          </div>
          <div className="mt-8 flex justify-center">
            <button
              onClick={onExit}
              className="rounded-2xl bg-orange-500 px-10 py-4 text-lg font-black text-white hover:bg-orange-600 transition"
            >
              Back to Menu
            </button>
          </div>

          </div>

      )}
      </div>

    </div>
    )
  }



