import React, {
  useEffect,
  useRef,
  useState
} from 'react'
import { useNavigate } from 'react-router-dom'
import { io } from 'socket.io-client'
import api from '../api'


export default function Kitchen(){

  const [orders,setOrders] =
    useState([])

  const [readyToday,setReadyToday] =
    useState([])
  
  const previousCount =
    useRef(0)
    const socketRef = useRef(null)

    const [
      socketConnected,
      setSocketConnected
    ] = useState(false)   
    const navigate = useNavigate()

    const [showLogin,setShowLogin] =
      useState(false)

    const [user] = useState(
      JSON.parse(
        localStorage.getItem('user')
      ) || null
    )
  async function loadOrders(){

    try{

      const response =
        await api.get('/orders/pending')

      const data = response.data

      // CONFIRMED ONLY

      const cookingOrders =
        data.filter(
          order =>
            order.order_status === 'confirmed'
        )

      // READY TODAY

      const today =
        new Date()
          .toISOString()
          .split('T')[0]

      const readyOrders =
        data.filter(order => {

          const orderDate =
            new Date(order.created_at)
              .toISOString()
              .split('T')[0]

          return (

        (
            order.order_status === 'ready' ||

            order.order_status === 'completed'
        )

        &&

        orderDate === today
        )
        })

      // SOUND FOR NEW ORDER

      if(
        cookingOrders.length >
        previousCount.current
      ){

        new Audio(
          '/notification.mp3'
        ).play()
      }

      previousCount.current =
        cookingOrders.length

      setOrders(cookingOrders)

      setReadyToday(readyOrders)

    }catch(err){

      console.error(err)
    }
  }

  async function markReady(id){

    try{

      await api.post(
        `/orders/${id}/ready`
      )

      loadOrders()

    }catch(err){

      console.error(err)
    }
  }

  useEffect(()=>{

    const socket = io(
      api.defaults.baseURL
    )
  
    socketRef.current = socket
  
    socket.on(
      'connect',
      ()=>{
  
        console.log(
          'KITCHEN SOCKET CONNECTED'
        )
  
        setSocketConnected(true)
  
        socket.emit(
          'join-pos'
        )
  
        loadOrders()
      }
    )
  
    socket.on(
      'order-updated',
      ()=>{
  
        console.log(
          'KITCHEN EVENT RECEIVED'
        )
  
        loadOrders()
      }
    )
  
    socket.on(
      'disconnect',
      ()=>{
  
        console.log(
          'KITCHEN SOCKET DISCONNECTED'
        )
  
        setSocketConnected(false)
      }
    )
  
    return ()=>{
  
      socket.disconnect()
    }
  
  },[])
  useEffect(()=>{

    loadOrders()
  
  },[])
  useEffect(()=>{

    if(socketConnected){
      return
    }
  
    console.log(
      'KITCHEN FALLBACK ENABLED'
    )
  
    const interval =
      setInterval(()=>{
  
        console.log(
          'KITCHEN FALLBACK POLLING'
        )
  
        loadOrders()
  
      },5000)
  
    return ()=>clearInterval(interval)
  
  },[
    socketConnected
  ])

  return (

    <div className="min-h-screen bg-[#111827] text-white p-4">

      {/* HEADER */}

    <div className="mb-5 rounded-3xl bg-[#1F2937] p-4">

      <div className="flex items-center justify-between">

        <div>

          <h1 className="text-2xl font-bold md:text-4xl">
            KIOSKKING Kitchen
          </h1>

          <p className="mt-1 text-sm text-gray-400 md:text-base">
            Live Kitchen Queue
          </p>

        </div>

    <div className="flex items-center gap-2">

      <div className="rounded-xl bg-red-500 px-3 py-2 text-center">

        <p className="text-[10px] uppercase">
          New
        </p>

        <h2 className="text-lg font-bold">
          {orders.length}
        </h2>

      </div>

      <div className="rounded-xl bg-green-600 px-3 py-2 text-center">

        <p className="text-[10px] uppercase">
          Ready
        </p>

        <h2 className="text-lg font-bold">
          {readyToday.length}
        </h2>

      </div>

      {user && (

        <div className="relative">

          <button
            onClick={() =>
              setShowLogin(!showLogin)
            }
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500 text-white"
          >
            👤
          </button>

          {showLogin && (

            <div className="absolute right-0 top-12 z-50 w-64 rounded-2xl bg-white p-4 text-black shadow-2xl">

              <p className="font-bold">
                {user.full_name}
              </p>

              <p className="text-sm text-gray-500">
                {user.role}
              </p>

              <div className="my-3 border-t" />

              <button
                onClick={() => {

                  localStorage.removeItem('token')
                  localStorage.removeItem('user')
                  localStorage.removeItem('terminalCode')

                  navigate('/login')
                }}
                className="w-full rounded-xl bg-red-500 p-3 text-white"
              >
                Logout
              </button>

            </div>

          )}

        </div>

      )}

    </div>

  </div>

</div>

      {/* CONTENT */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* ACTIVE ORDERS */}

        <div>

          <h2 className="mb-4 text-2xl font-bold">
            Cooking Queue
          </h2>

          <div className="space-y-4">

            {
              orders.length === 0 && (

                <div className="rounded-3xl bg-[#1F2937] p-8 text-center text-gray-400">

                  No Active Orders

                </div>
              )
            }

            {
              orders.map(order => (

                <div
                  key={order.id}
                  className="rounded-3xl bg-[#1F2937] p-5 shadow-lg"
                >

                  <div className="flex items-center justify-between">

                    <div>

                      <h2 className="text-4xl font-bold text-orange-400">

                        TOKEN #{order.token_number}

                      </h2>

                      <p className="mt-2 text-gray-400">

                        {
                          new Date(order.created_at)
                            .toLocaleTimeString(
                              'en-IN',
                              {
                                hour:'2-digit',
                                minute:'2-digit'
                              }
                            )
                        }

                      </p>

                    </div>

                    <div className="rounded-2xl bg-yellow-500 px-4 py-2 text-black font-bold">

                      COOKING

                    </div>

                  </div>

                  <div className="my-5 border-t border-gray-700"></div>

                  <div className="space-y-3">

                    {
                      order.items?.map(
                        (item,index)=>(

                        <div
                          key={index}
                          className="flex justify-between text-xl"
                        >

                          <p>
                            {item.name}
                          </p>

                          <p className="font-bold">
                            x{item.qty}
                          </p>

                        </div>
                      ))
                    }

                  </div>

                  <button
                    onClick={()=>
                      markReady(order.id)
                    }
                    className="mt-6 w-full rounded-2xl bg-green-600 py-4 text-2xl font-bold active:scale-95"
                  >

                    READY

                  </button>

                </div>
              ))
            }

          </div>

        </div>

        {/* READY TODAY */}

        <div>

          <h2 className="mb-4 text-2xl font-bold">
            Ready Today
          </h2>

          <div className="space-y-4">

            {
              readyToday.length === 0 && (

                <div className="rounded-3xl bg-[#1F2937] p-8 text-center text-gray-400">

                  No Ready Orders

                </div>
              )
            }

            {
              readyToday.map(order => (

                <div
                  key={order.id}
                  className="rounded-3xl bg-[#1F2937] p-5"
                >

                  <div className="flex items-center justify-between">

                    <div>

                      <h2 className="text-3xl font-bold text-green-400">

                        TOKEN #{order.token_number}

                      </h2>

                      <p className="mt-2 text-gray-400">

                        {
                            order.order_status === 'completed'
                                ? 'DELIVERED'
                                : 'READY'
                            }
                      </p>

                    </div>

                    <div className="rounded-2xl bg-green-600 px-4 py-2 font-bold">

                     {
                            order.order_status === 'completed'
                                ? 'DELIVERED'
                                : 'DONE'
                            }

                    </div>

                  </div>

                </div>
              ))
            }

          </div>

        </div>

      </div>

    </div>
  )
}