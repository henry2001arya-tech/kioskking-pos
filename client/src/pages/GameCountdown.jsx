import React, {
    useEffect,
    useState
  } from 'react'

export default function GameCountdown({ onComplete }) {

  const [count, setCount] = useState(3)

  useEffect(() => {
    if (count <= 0) {
      const timer = setTimeout(() => {
        onComplete();
      }, 500);
  
      return () => clearTimeout(timer);
    }
  
    const timer = setTimeout(() => {
      setCount(prev => prev - 1);
    }, 800);
  
    return () => clearTimeout(timer);
  }, [count]);
  return (

   <div className="min-h-screen bg-gradient-to-br from-orange-500 via-red-500 to-orange-600 flex flex-col items-center justify-center overflow-hidden">

  <div className="animate-bounce text-8xl">
    🥟
  </div>

  <h1 className="mt-8 text-4xl font-black text-white">
    Catch The Momo
  </h1>

  <p className="mt-3 text-white/90 text-xl">
    Get Ready...
  </p>

  <div
    key={count}
    className="
      mt-10
      text-[160px]
      font-black
      text-white
      animate-countdown
      select-none
    "
  >
    {count > 0 ? count : 'GO!'}
  </div>

  <div className="mt-12 rounded-3xl bg-white/15 backdrop-blur-lg px-8 py-5">

    <h2 className="text-lg font-bold text-white">
      💡 Tip
    </h2>

    <p className="mt-2 text-white/90">
      Catch 🥟 Momos
    </p>

    <p className="text-white/90">
      Avoid 💣 Bombs
    </p>

  </div>

</div>
  )

}