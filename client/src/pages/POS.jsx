
import React,{
  useEffect,
  useMemo,
  useState,
  useRef
} from 'react'

import { createPortal } from 'react-dom'

import { io } from 'socket.io-client'
import { useNavigate } from 'react-router-dom'
import { db } from '../db/indexeddb'
import { syncOrders } from '../services/syncService'

import api from '../api'

export default function POS(){
const navigate = useNavigate()
const [selectedPage,setSelectedPage]=useState('POS')
const [products,setProducts] = useState([])
const [categories,setCategories] = useState(['All'])
const [selectedCategory,setSelectedCategory]=useState('All')
const [paymentMethod,setPaymentMethod]=useState('UPI')
const [splitPayment,setSplitPayment] =
  useState(false)
const [loadingRewards, setLoadingRewards] = useState(false)
const [salesOrders, setSalesOrders] = useState([])
const [splitAmounts,setSplitAmounts] =
  useState({
    cash:'',
    upi:'',
    card:''
  })
  const [showKeypad,setShowKeypad] =
  useState(false)

const [keypadMethod,setKeypadMethod] =
  useState(null)

const [keypadValue,setKeypadValue] =
  useState('')
  
const [cart,setCart] =
  useState(()=>{

    const savedCart =
      localStorage.getItem(
        'posCart'
      )

    return savedCart
      ? JSON.parse(savedCart)
      : []
  })
const [orders,setOrders]=useState([])
const [rewards,setRewards]=useState([])
const [pendingOrders,setPendingOrders]=useState([])
const [readyOrders,setReadyOrders]=useState([])
const [kitchenMode,setKitchenMode]=useState(null)
const [now,setNow]=useState(Date.now())
const socketRef = useRef(null)
const notificationSound = useRef(
  new Audio('/kioskking_bell.mp3')
)
const [salesSummary,setSalesSummary] =
  useState({

    total_orders:0,

    total_sales:0,

    cash_total:0,

    upi_total:0,

    card_total:0
  })

const [
  socketConnected,
  setSocketConnected
] = useState(false)

const [showPending,setShowPending] =
  useState(false)

const [showReady,setShowReady] =
  useState(false)

 const todayDate =
  new Date().toISOString().split('T')[0]

 const [selectedDate,setSelectedDate] = useState(todayDate)
 const selectedDateRef = useRef(todayDate)

 useEffect(() => {
  selectedDateRef.current = selectedDate
 }, [selectedDate])

 const [success,setSuccess]=useState(false)
 const [isProcessing,setIsProcessing]=useState(false)
 const [pressedProduct, setPressedProduct] = useState(null)
 const [terminalCode,setTerminalCode] =
  useState(
    localStorage.getItem('terminalCode') || ''
  )

const [terminals,setTerminals] =
  useState([])
   const [user,setUser] = useState(

      JSON.parse(
        localStorage.getItem('user')
      ) || null
    )
const [showLogin,setShowLogin] =
  useState(false)
  async function loadMenu(){

  try {

    const response =
      await api.get('/menu')

    const data = response.data
    if(data){

      const allProducts = []

      const categoryNames = ['All']

      Object.entries(data).forEach(
        ([categoryName, items]) => {

          categoryNames.push(categoryName)

          items.forEach(item => {

            allProducts.push({
              id: item.id,
              name: item.name,
              category: categoryName,
              price: Number(item.price),
            
              is_available:
                item.is_available,
            
              is_archived:
                item.is_archived
            })
          })
        }
      )

      setProducts(allProducts)

      setCategories(categoryNames)
    }

  } catch(err){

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
        'POS SOCKET CONNECTED'
      )
  
      setSocketConnected(true)
  
      socket.emit(
        'join-pos'
      )
    }
  )
  
  socket.on(
    'order-updated',
    ({ order }) => {
  
      if(!order){
        return
      }
  
      const incoming =
        mapSocketOrder(order)
  
      setOrders(prev => {
  
        const exists =
          prev.some(
            o =>
              o.localId ===
              incoming.localId
          )
  
          if(!exists){

            notificationSound.current.currentTime = 0
          
            notificationSound.current.play().catch(() => {})
          
            return [
              incoming,
              ...prev
            ]
          }
  
        return prev.map(o =>
          o.localId ===
          incoming.localId
            ? incoming
            : o
        )
      })
      
      refreshOrderQueues()
      refreshSalesFromSocket(order)
    }
  )
  socket.on(
    'disconnect',
    ()=>{
  
      console.log(
        'POS SOCKET DISCONNECTED'
      )
  
      setSocketConnected(false)
    }
  )
  socket.on(
    'menu-refresh',
    () => {
  
      console.log(
        'POS MENU REFRESH'
      )
  
      loadMenu()
  
    }
  )
  
  return ()=>{
  
    socket.disconnect()
  }
  
  },[])

useEffect(()=>{

  loadOrders()

  loadSettings()

  syncOrders()

  loadTerminals()

  loadMenu()

  loadRewards()
},[])
useEffect(() => {

  loadSalesSummary()

  loadOrders(selectedDate)
    .then(data => {
      setSalesOrders(data || [])
    })

}, [selectedDate])

useEffect(() => {

  if(kitchenMode === null){
    return
  }

  refreshOrderQueues()

}, [kitchenMode])
useEffect(()=>{

  const interval =
    setInterval(()=>{

      setNow(
        Date.now()
      )

    },1000)

  return () =>
    clearInterval(interval)

},[])
useEffect(()=>{

  localStorage.setItem(
    'posCart',
    JSON.stringify(cart)
  )

},[
  cart
])

useEffect(()=>{

  if(kitchenMode === null){
    return
  }

  if(socketConnected){
    return
  }

  console.log(
    'FALLBACK MODE ENABLED'
  )

  const interval = setInterval(()=>{

    console.log(
      'POS FALLBACK POLLING'
    )

    loadOrders()

    refreshOrderQueues()

  },5000)

  return ()=>clearInterval(interval)

},[
  kitchenMode,
  socketConnected
])

 /*async function loadOrders(){
  const data=await db.orders.toArray()
  setOrders(data.reverse())
 }*/

  async function loadTerminals(){

    try{
  
     const response =
        await api.get('/terminals')

      const data = response.data
      if(data){
  
        console.log(data)
  
        setTerminals(data)
      }
  
    }catch(err){
  
      console.error(err)
    }
  }
  function mapSocketOrder(order){

    return {
  
      localId:
        order.local_id,
  
      orderNumber:
        order.order_number,
  
      tokenNumber:
        order.token_number,
  
      orderSource:
        order.order_source,
  
      items:
        order.items || [],
  
      total:
        Number(order.total_amount),
  
      payment:
        order.payment_method,
  
      payments:
        order.payments || [],
  
      order_status:
        order.order_status,
  
      createdAt:
        order.created_at,
  
      synced:true
    }
  }
async function loadPendingOrders(){
   if(!localStorage.getItem('token')){
    return
  }

  try{

    const response =
      await api.get('/orders/pending')

    const data = response.data

    if(data){

      const pendingOnly =
      data.filter(order => {

        if(
          order.order_status !==
          'payment_pending'
        ){
          return false
        }

        const ageSeconds =
          Math.floor(
            (
              Date.now() -
              new Date(order.created_at)
            ) / 1000
          )

        return ageSeconds < 300

      })

setPendingOrders(pendingOnly)
    }

  }catch(err){

    console.error(err)
  }
}
async function loadReadyOrders(){
  if(!localStorage.getItem('token')){
    return
  }

  try{

    if(kitchenMode === null){
      return
    }

    const response =
  await api.get('/orders/pending')

const data = response.data

      let readyOnly = []

      if (kitchenMode === true) {

        readyOnly = data.filter(
          order =>
            order.order_status === 'confirmed' ||
            order.order_status === 'ready'
        )
      
      } else {
      
        readyOnly = data.filter(
          order =>
            order.order_status === 'confirmed'
        )
      
      }

      setReadyOrders(readyOnly)
    }

  catch(err){

    console.error(err)
  }
}
async function refreshOrderQueues(){

  await Promise.all([

    loadPendingOrders(),

    loadReadyOrders()

  ])

}
async function loadSettings() {

  try {

    const response = await api.get('/settings')

    const data = response.data
    if (
      !data ||
      typeof data !== 'object' ||
      Array.isArray(data)
    ) {
      throw new Error('Invalid settings response')
    }

    setKitchenMode(
      Boolean(data.kitchen_mode)
    )

  } catch (err) {

    console.error('Failed to load settings:', err)

    // Safe default
    setKitchenMode(false)

  }

}
function getTodayInterval() {

  const start = new Date()
  start.setHours(0, 0, 0, 0)

  const end = new Date(start)
  end.setDate(end.getDate() + 1)

  return {
    from: start.toISOString(),
    to: end.toISOString()
  }
}
async function loadOrders(date) {
  console.trace('LOAD ORDERS CALLED', date)
  try {

    let from
    let to

    if (date) {

      const start = new Date(`${date}T00:00:00`)

      const end = new Date(start)
      end.setDate(end.getDate() + 1)

      from = start.toISOString()
      to = end.toISOString()

    } else {

      const interval = getTodayInterval()

      from = interval.from
      to = interval.to
    }

    // ONLINE ONLY
    const response = await api.get(
      `/orders?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`
    )
    
    console.log(
      '🔥 ORDERS API RESPONSE:',
      response.data.map(order => ({
        token: order.token_number,
        source: order.order_source,
        status: order.order_status
      }))
    )
    
    const backendOrders = response.data.map(order => {
    
      return {
        id: order.id,
        localId: order.local_id ?? order.id,
        orderNumber: order.order_number,
        tokenNumber: order.token_number,
        items: order.items || [],
        total: Number(order.total_amount),
        payment: order.payment_method,
        payments: order.payments || [],
        order_status: order.order_status,
        payment_status: order.payment_status,
        createdAt: order.created_at,
        orderSource: order.order_source,
        synced: true
      }
    })
    backendOrders.sort(
      (a, b) =>
        new Date(b.createdAt) -
        new Date(a.createdAt)
    )

    // Normal Orders screen
    if (!date) {
      setOrders(backendOrders)
    }

    // Sales selected date
    return backendOrders

  } catch (err) {

    console.error(err)

    if (!date) {
      setOrders([])
    }

    return []
  }
  }
  async function loadSalesSummary(){

    try{
  
      const response =
        await api.get(
          `/sales/summary?fromDate=${selectedDate}&toDate=${selectedDate}`
        )
  
      setSalesSummary(
        response.data
      )
  
    }catch(err){
  
      console.error(err)
    }
  }
  async function loadRewards() {

    setLoadingRewards(true);
  
    try {
  
      const response = await api.get("/game/rewards");
  
      setRewards(response.data.rewards || []);
  
    } catch (err) {
  
      console.error("Failed to load rewards:", err);
  
    } finally {
  
      setLoadingRewards(false);
  
    }
  
  }
  async function refreshSalesFromSocket(order) {

    const selected =
      selectedDateRef.current
  
    const orderDate =
      new Date(order.created_at)
        .toISOString()
        .split('T')[0]
  
    // Only update Sales if this order
    // belongs to the selected date
    if (orderDate !== selected) {
      return
    }
  
    // Update individual orders immediately
    const incoming =
      mapSocketOrder(order)
  
    setSalesOrders(prev => {
  
      const exists =
        prev.some(
          o =>
            o.localId ===
            incoming.localId
        )
  
      if (!exists) {
        return [
          incoming,
          ...prev
        ]
      }
  
      return prev.map(o =>
        o.localId === incoming.localId
          ? incoming
          : o
      )
    })
  
    // Refresh calculated totals
    await loadSalesSummary()
  }
  const handleGiveReward = async (customer_uid) => {

    const confirmed = window.confirm(
      "Are you sure you want to give this reward?"
    );
  
    if (!confirmed) return;
  
    try {
  
      await api.post(`/rewards/${customer_uid}`);
  
      await loadRewards();
  
    } catch (err) {
  
      console.error(err);
  
      alert(
        err.response?.data?.error ||
        "Failed to give reward"
      );
  
    }
  
  };
async function markReady(id){

  try{

   await api.post(
  `/orders/${id}/ready`
)
await Promise.all([
  loadOrders(),
  refreshOrderQueues()
])

  }catch(err){

    console.error(err)
  }
}
async function deliverOrder(id){

  try{

    await api.post(
      `/orders/${id}/complete`
    )

    await Promise.all([

      loadOrders(),

      refreshOrderQueues()

    ])

  }catch(err){

    console.error(err)
  }
}
const filteredProducts = useMemo(() => {

  return products.filter(item => {

    if(item.is_archived){
      return false
    }

    if(
      selectedCategory !== 'All' &&
      item.category !== selectedCategory
    ){
      return false
    }

    return true

  })

},[
  products,
  selectedCategory
])
const addToCart = (product) => {

  setCart(prev => {

    const existing = prev.find(
      i => i.id === product.id
    )

    if(existing){

      return prev.map(i =>

        i.id === product.id
          ? {
              ...i,
              qty: i.qty + 1
            }
          : i
      )
    }

    return [
      {
        ...product,
        qty: 1
      },
      ...prev
    ]
  })
}
const handleProductClick = (product) => {
  if (!product.is_available) return

  // Add immediately
  addToCart(product)

  // Show visual feedback
  setPressedProduct(product.id)

  // Remove feedback after animation
  setTimeout(() => {
    setPressedProduct(null)
  }, 180)
}
const increaseQty = (id) => {

  setCart(prev =>

    prev.map(item =>

      item.id === id
        ? {
            ...item,
            qty: item.qty + 1
          }
        : item
    )
  )
}

const decreaseQty = (id) => {

  setCart(prev =>

    prev
      .map(item =>

        item.id === id
          ? {
              ...item,
              qty: item.qty - 1
            }
          : item
      )
      .filter(item => item.qty > 0)
  )
}
 const total=cart.reduce(
  (a,b)=>a+(b.price*b.qty),
  0
 )
 const splitPaid =
  Number(splitAmounts.cash || 0) +
  Number(splitAmounts.upi || 0) +
  Number(splitAmounts.card || 0)
  const filteredOrders = salesOrders.filter(order => {

  if(!order.createdAt) return false

  const orderDate =
    new Date(order.createdAt)
      .toISOString()
      .split('T')[0]

  const validStatus =

    order.order_status === 'confirmed' ||

    order.order_status === 'completed'

  return (
    orderDate === selectedDate &&
    validStatus
  )
})

const filteredSales =
  filteredOrders.reduce(
    (sum,order)=>sum + order.total,
    0
  )

const filteredItemsSold =
  filteredOrders.reduce(
    (sum,order)=>

      sum +

      (order.items || []).reduce(
        (itemSum,item)=>
          itemSum + item.qty,
        0
      ),

    0
  )
const todayOrders = orders.filter(order => {

  if (!order.createdAt) return false

  const today =
    new Date().toISOString().split('T')[0]

  const orderDate =
    new Date(order.createdAt)
      .toISOString()
      .split('T')[0]

  return orderDate === today
})

 async function confirmPayment(id){

  try{

    await api.post(
      `/orders/${id}/confirm-payment`
    )

    await Promise.all([
      loadOrders(),
      refreshOrderQueues()
    ])

  }catch(err){

    console.error(err)
  }
}
async function cancelPayment(id){

  try{

    await api.post(
      `/orders/${id}/cancel`
    )

    loadPendingOrders()

  }catch(err){

    console.error(err)
  }
}

const completeOrder = async () => {
  if(splitPayment){

    const splitPaid =
  
      Number(splitAmounts.cash || 0) +
  
      Number(splitAmounts.upi || 0) +
  
      Number(splitAmounts.card || 0)
  
    if(splitPaid !== total){
  
      alert(
        `Payment total ₹${splitPaid} must equal ₹${total}`
      )
  
      return
    }
  }
  if (!cart.length || isProcessing) return

  setIsProcessing(true)

  try {
    let finalPaymentMethod =
      paymentMethod.toLowerCase()

    if(splitPayment){

      const activeMethods = []

      if(Number(splitAmounts.cash) > 0){
        activeMethods.push('cash')
      }

      if(Number(splitAmounts.upi) > 0){
        activeMethods.push('upi')
      }

      if(Number(splitAmounts.card) > 0){
        activeMethods.push('card')
      }

      if(activeMethods.length === 1){

        finalPaymentMethod =
          activeMethods[0]

      }else{

        finalPaymentMethod =
          'split'
      }
    }
    
    const response =
    await api.post(
      '/orders',
      {
        localId:`STAFF-${Date.now()}`,
        paymentMethod:
        finalPaymentMethod,

        items:cart.map(item => ({
          menu_item_id:item.id,
          qty:item.qty
        })),

        payments:
    splitPayment
      ? [

          ...(splitAmounts.cash
            ? [{
                payment_type:'cash',
                amount:Number(splitAmounts.cash)
              }]
            : []),

          ...(splitAmounts.upi
            ? [{
                payment_type:'upi',
                amount:Number(splitAmounts.upi)
              }]
            : []),

          ...(splitAmounts.card
            ? [{
                payment_type:'card',
                amount:Number(splitAmounts.card)
              }]
            : [])

        ]
      : [
          {
            payment_type:
              paymentMethod.toLowerCase(),

            amount:
              total
          }
        ],

        source:'staff',

        storeId:1,

        terminalId:1,

        userId:user?.id || 1
      }
    )
  const data = response.data

      if(!data.success){

        alert('Order creation failed')

        setIsProcessing(false)

        return
      }
      await Promise.all([
        loadOrders(),
        refreshOrderQueues()
      ])

      setCart([])

      localStorage.removeItem(
        'posCart'
      )
      setSplitPayment(false)

      setSplitAmounts({
        cash:'',
        upi:'',
        card:''
      })

      setShowKeypad(false)

      setKeypadMethod(null)

      setKeypadValue('')
      setSuccess(true)

      setTimeout(()=>{
        setSuccess(false)
      },1200)

    } catch(err){

      console.error(err)

    } finally {

      setIsProcessing(false)
    }
  }
  const getOrderItemCount = (order) =>
    order.items?.reduce(
      (sum, item) => sum + Number(item.qty || 0),
      0
    ) || 0

  const getOrderTotal = (order) =>
    order.items?.reduce(
      (sum, item) =>
        sum +
        Number(item.price || 0) *
        Number(item.qty || 0),
      0
    ) || 0
  return (
 <div className="min-h-screen w-screen overflow-hidden bg-[#111827] md:p-6">
  
  <div className="flex h-screen w-screen overflow-hidden bg-[#f5f5f5] md:rounded-[32px] flex-col md:flex-row">

   <div className="flex flex-1 flex-col overflow-hidden">

    <div className="min-h-[11vh] bg-orange-500 px-3 py-2 text-white">

     <div className="flex items-center justify-between">

      <div className="flex items-center gap-2">

      <img
        src="/logo.png"
        alt="KIOSKKING"
        className="h-11 w-11 object-contain"
      />

      <h1
        className="text-large font-bold md:text-2xl"
      >
        KIOSKKING POS
      </h1>

    </div>

  <div className="ml-auto flex flex-col items-end">

  
<div className="flex items-center gap-3">

  <button
    onClick={() =>
      setShowPending(!showPending)
    }
    className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-white text-black"
  >
    🔔

    {pendingOrders.length > 0 && (
      <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs text-white">
        {pendingOrders.length}
      </span>
    )}
  </button>

  <button
    onClick={() =>
      setShowReady(!showReady)
    }
    className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-white text-white"
  >
    🍔

    {readyOrders.length > 0 && (
      <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-black text-xs text-white">
        {readyOrders.length}
      </span>
    )}
  </button>

        {user && (
        <div className="relative">

          <button
            onClick={() =>
              setShowLogin(!showLogin)
            }
            className={`flex h-11 w-11 items-center justify-center rounded-xl text-white ${
              navigator.onLine
                ? 'bg-green-500'
                : 'bg-gray-500'
            }`}
          >
            👤
          </button>

          {showLogin && (

            <div className="absolute right-0 top-14 z-50 w-72 rounded-2xl bg-white p-4 text-black shadow-2xl">

              <p className="font-bold">
                {user.full_name}
              </p>

              <p className="text-sm text-gray-500">
                {user.role}
              </p>

              <div className="my-3 border-t" />

              {user.permissions?.dashboard && (
                <button className="mb-2 w-full rounded-xl bg-gray-100 p-3 text-left">
                  Dashboard
                </button>
              )}

              {user.permissions?.pos && (
                <button
                  onClick={() => {
                    setSelectedPage('POS')
                    setShowLogin(false)
                  }}
                  className="mb-2 w-full rounded-xl bg-gray-100 p-3 text-left"
                >
                  POS
                </button>
              )}

              {user.permissions?.inventory && (
                <button className="mb-2 w-full rounded-xl bg-gray-100 p-3 text-left">
                  Inventory
                </button>
              )}

              {user.permissions?.kitchen && (
                <button className="mb-2 w-full rounded-xl bg-gray-100 p-3 text-left">
                  Kitchen
                </button>
              )}
              {user.permissions?.rewards && (
                <button
                  onClick={() => {
                    setSelectedPage('Rewards')
                    setShowLogin(false)
                  }}
                  className="mb-2 w-full rounded-xl bg-yellow-100 p-3 text-left"
                >
                  🏆 Rewards
                </button>
              )}

              <div className="my-3 border-t" />

              <button
                className="mb-2 w-full rounded-xl bg-blue-100 p-3 text-left"
              >
                Change Password
              </button>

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
     <div className="mt-2 grid grid-cols-3 gap-2">
        {
        [
          'POS',
        
          ...(user ? ['Orders'] : []),
        
          ...(user?.permissions?.dashboard
            ? ['Sales']
            : []),
      
        ].map(tab => (
          <button
          key={tab}
          onClick={()=>setSelectedPage(tab)}
          className={`rounded-xl py-2 ${
              selectedPage===tab
                ? 'bg-white text-orange-500'
                : 'bg-white/20 text-white'
            }`}
          
          >
          
          {tab} </button>
          
      ))}
     </div>
    </div>

    <div className="flex-1 overflow-y-auto p-3 pb-[32vh] md:pb-3">
      {
  showPending && (

    <div className="relative z-30 mb-4 rounded-3xl bg-yellow-50 p-4">
        <h2 className="mb-4 text-xl font-bold">
        Pending Payments
      </h2>

      <div className="space-y-3">

        {

          pendingOrders.length === 0 && (

            <p className="text-sm text-gray-500">
              No pending payments
            </p>
          )
        }

        {

          pendingOrders.map(order=>(
            <div
              key={order.id}
              className="rounded-2xl bg-white p-4 shadow"
            >

              <div className="flex items-center justify-between">

                <div>

                <div className="flex justify-between">
                <div>
                <p className="text-xl font-bold text-orange-500">
                  TOKEN #{order.token_number}
                </p>

                  <p className="text-sm text-blue-600">
                    {getOrderItemCount(order)} Items
                  </p>
                </div>

                <p className="text-lg font-bold text-green-600">
                  ₹{getOrderTotal(order)}
                </p>
              </div>
              <p className="text-sm font-bold text-red-500">

              {
                  (() => {

                    const remaining =
                      Math.max(
                        0,
                        300 -
                        Math.floor(
                          (
                            now -
                            new Date(
                              order.created_at
                            ).getTime()
                          ) / 1000
                        )
                      )

                    const minutes =
                      Math.floor(
                        remaining / 60
                      )

                    const seconds =
                      remaining % 60

                    return remaining <= 0
                      ? '⏰ Payment Expired'
                      : `${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')} left`

                  })()
                  }

                  </p>
                  <p className="text-sm text-gray-500">
                  {order.payment_method}
                </p>

                <div className="mt-3 space-y-1">

                {
                order.items?.map((item,index)=>(

                  <div
                    key={index}
                    className="flex justify-between text-sm"
                  >

                    <p>
                      {item.name} x {item.qty}
                    </p>

                    <p>
                      ₹{item.price * item.qty}
                    </p>

                  </div>
                ))

                }

                  </div>

                </div>

                <div className="flex gap-2">               
                {
                  order.order_status === 'payment_pending' && (

                    <>
                      <button
                        disabled={
                          (
                            now -
                            new Date(order.created_at).getTime()
                          ) >= 300000
                        }
                        onClick={()=>
                          cancelPayment(order.id)
                        }
                        className={`rounded-xl px-4 py-2 text-white ${
                          (
                            now -
                            new Date(order.created_at).getTime()
                          ) >= 300000
                            ? 'bg-gray-300 cursor-not-allowed'
                            : 'bg-red-500'
                        }`}
                      >
                        Cancel
                      </button>

                      <button
                      disabled={
                        (
                          now -
                          new Date(order.created_at).getTime()
                        ) >= 300000
                      }
                      onClick={()=>
                        confirmPayment(order.id)
                      }
                      className={`rounded-xl px-4 py-2 text-white ${
                        (
                          now -
                          new Date(order.created_at).getTime()
                        ) >= 300000
                          ? 'bg-gray-300 cursor-not-allowed'
                          : 'bg-green-600'
                      }`}
                    >
                      Confirm
                    </button>
                    </>
                  )
                }

                {
                  !kitchenMode &&
                  order.order_status === 'confirmed' && (

                    <button
                      onClick={() => markReady(order.id)}
                      className="rounded-xl bg-green-600 px-4 py-2 text-white"
                    >
                      Ready
                    </button>
                  )
                }

               {
                (
                  order.order_status === 'ready' ||

                  (
                    !kitchenMode &&
                    order.order_status === 'confirmed'
                  )
                ) && (

                  <button
                    onClick={() => deliverOrder(order.id)}
                    className="mt-4 w-full rounded-xl bg-black px-4 py-3 text-white active:scale-95"
                  >
                    Delivered
                  </button>
                )
              }
              </div>
              </div>

            </div>
          ))
        }

      </div>

    </div>
  )}
{
  showReady && (

    <div className="relative z-30 mb-4 rounded-3xl bg-green-50 p-4">
      <h2 className="mb-4 text-xl font-bold">
        Ready For Pickup
      </h2>

      <div className="space-y-3">

        {

          readyOrders.length === 0 && (

            <p className="text-sm text-gray-500">
              No ready orders
            </p>
          )
        }

        {

          readyOrders.map(order=>(

            <div
              key={order.id}
              className="rounded-2xl bg-white p-4 shadow"
            >

            <div className="flex justify-between">
              <div>
                <p className="font-bold">
                  TOKEN #{order.token_number}
                </p>

                <p className="text-sm text-blue-600">
                  {getOrderItemCount(order)} Items
                </p>
              </div>

              <p className="text-lg font-bold text-green-600">
                ₹{getOrderTotal(order)}
              </p>
            </div>

              <div className="mt-3 space-y-1">

                {
                  order.items?.map((item,index)=>(

                    <div
                      key={index}
                      className="flex justify-between text-sm"
                    >

                      <p>
                        {item.name} x {item.qty}
                      </p>

                      <p>
                        ₹{item.price * item.qty}
                      </p>

                    </div>
                  ))
                }

              </div>

              <button
                onClick={() => deliverOrder(order.id)}
                className="mt-4 w-full rounded-xl bg-black px-4 py-3 text-white active:scale-95"
              >
                Delivered
              </button>
            </div>
          ))
        }

      </div>

    </div>
  )
}

    {selectedPage === 'POS' && (

<div className="flex h-full flex-col">

  {/* Fixed Categories */}
  <div className="mb-4 flex shrink-0 gap-2 overflow-x-auto">

    {categories.map(cat => (

      <button
        key={cat}
        onClick={() => setSelectedCategory(cat)}
        className={`whitespace-nowrap rounded-full px-4 py-2 ${
          selectedCategory === cat
            ? 'bg-orange-500 text-white'
            : 'bg-white'
        }`}
      >
        {cat}
      </button>

    ))}

  </div>

  {/* Scrollable Products */}
  <div className="flex-1 overflow-y-auto pb-4">

    <div className="grid grid-cols-2 gap-3">

      {filteredProducts.map(product => (

          <button
            key={product.id}
            disabled={!product.is_available}
            onClick={() => handleProductClick(product)}
            className={`
              rounded-2xl
              p-4
              text-left
              shadow
              select-none
              touch-manipulation
              transition-all
              duration-150

              ${
                !product.is_available
                  ? 'bg-red-50 opacity-70'
                  : pressedProduct === product.id
                    ? 'bg-orange-500 text-white scale-[0.96] shadow-inner'
                    : 'bg-white active:scale-[0.96]'
              }
            `}
            >

          <p className="font-bold">
            {product.name}
          </p>
          {
            !product.is_available && (

              <span
                className="
                  mt-1
                  inline-block
                  rounded-full
                  bg-red-100
                  px-2
                  py-1
                  text-xs
                  font-bold
                  text-red-600
                "
              >
                OUT OF STOCK
              </span>

            )
          }

          <div className="mt-2 flex justify-between">

            <span className="font-bold text-orange-500">
              ₹{product.price}
            </span>

            <span
            className={`
              rounded-xl
              px-2
              text-white

              ${
                product.is_available
                  ? 'bg-orange-500'
                  : 'bg-gray-400'
              }
            `}
          >
            {
              product.is_available
                ? '+'
                : '✕'
            }
          </span>

          </div>

        </button>

      ))}

    </div>

  </div>

</div>
)}

{user && selectedPage === 'Orders' && (

<div className="space-y-5">

  {todayOrders.length === 0 ? (

    <div className="rounded-3xl bg-white p-6 text-center shadow-sm">
      <p className="text-gray-400">
        No orders today
      </p>
    </div>

  ) : (

    todayOrders.map((order) => (

      <div
        key={order.localId}
        className="rounded-[28px] bg-white p-5 shadow-sm"
      >

        {/* Header */}
        <div className="flex items-start justify-between">

          <div>

          <div className="flex items-center gap-2">

          <h2 className="text-2xl font-bold text-black">
            TOKEN #{order.tokenNumber}
          </h2>

          {order.orderSource === 'kiosk' && (
            <span
              title="Customer App Order"
              className="text-lg"
            >
              📱
            </span>
          )}
          </div>

            <p className="mt-1 text-sm text-gray-400">

              {
                new Date(order.createdAt)
                  .toLocaleString('en-IN', {
                    day:'2-digit',
                    month:'2-digit',
                    year:'numeric',
                    hour:'2-digit',
                    minute:'2-digit'
                  })
              }

            </p>

          </div>

          <div className="text-right">

          <div>

          {
            order.payments?.length > 0 ? (

              <div className="flex flex-wrap justify-end gap-1">

                {order.payments.map(
                  (payment,index)=>(
                    <span
                      key={index}
                      className="rounded-full bg-green-100 px-2 py-1 text-xs text-green-700"
                    >
                      {payment.payment_type.toUpperCase()} ₹{payment.amount}
                    </span>
                  )
                )}

              </div>

            ) : (

              <p className="font-bold text-green-600">
                {order.payment}
              </p>

            )
          }

        </div>
   <div
      className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-bold text-white

      ${
        order.order_status === 'confirmed'
          ? 'bg-green-600'

        : order.order_status === 'cancelled'
          ? 'bg-red-500'

        : order.order_status === 'payment_pending'
          ? 'bg-yellow-500'

        : order.order_status === 'expired'
          ? 'bg-gray-500'

        : 'bg-blue-500'
      }
    `}
  >

    {order.order_status}

  </div>

</div>
        </div>

        {/* Divider */}
        <div className="my-5 border-t border-gray-200"></div>

        {/* Items */}
        <div className="space-y-3">

          {order.items?.map((item,index)=>(

            <div
              key={index}
              className="flex items-center justify-between"
            >

              <p className="text-lg text-black">
                {item.name} x {item.qty}
              </p>

              <p className="text-lg font-medium text-black">
                ₹{item.price * item.qty}
              </p>

            </div>

          ))}

        </div>

        {/* Divider */}
        <div className="my-5 border-t border-gray-200"></div>

        {/* Total */}
        <div className="flex items-center justify-between">

          <p className="text-2xl font-bold">
            Total
          </p>

          <p className="text-2xl font-bold">
            ₹{order.total}
          </p>

        </div>

      </div>

    ))
  )}

</div>
)}

    {(user?.role === 'manager' || user?.role === 'admin') && selectedPage === 'Sales' && (
  <div className="space-y-4">

    <div className="w-full max-w-full overflow-hidden rounded-3xl bg-white p-3 md:p-4 shadow-sm">
      <label className="mb-2 block text-sm font-medium text-gray-600">
        Select Date For History
      </label>

      <input
        type="date"
        value={selectedDate}
        onChange={(e) =>
          setSelectedDate(e.target.value)
        }
        className="block w-full max-w-full appearance-none rounded-2xl border border-gray-200 bg-white px-3 py-2 text-sm md:px-4 md:py-3 md:text-base outline-none overflow-hidden"
      />
    </div>

    <div className="rounded-3xl bg-white p-5 shadow-sm">
      <p className="text-sm text-gray-500">
        Sales for {selectedDate}
      </p>

      <h2 className="mt-2 text-3xl md:text-4xl font-bold text-orange-500">
        ₹{salesSummary.total_sales}
      </h2>
    </div>
    <div className="grid grid-cols-3 gap-3">

        <div className="rounded-3xl bg-green-100 p-4">
          <p className="text-sm text-gray-500">
            Cash
          </p>

          <h3 className="mt-2 text-l font-bold">
            ₹{salesSummary.cash_total}
          </h3>
        </div>

        <div className="rounded-3xl bg-blue-100 p-4">
          <p className="text-sm text-gray-500">
            UPI
          </p>

          <h3 className="mt-2 text-l font-bold">
            ₹{salesSummary.upi_total}
          </h3>
        </div>

        <div className="rounded-3xl bg-purple-100 p-4">
          <p className="text-sm text-gray-500">
            Card
          </p>

          <h3 className="mt-2 text-l font-bold">
            ₹{salesSummary.card_total}
          </h3>
        </div>

      </div>
    <div className="grid grid-cols-2 gap-3 md:gap-4">

      <div className="rounded-3xl bg-orange-100 p-4 md:p-5">
        <p className="text-sm text-gray-500">
          Items Sold
        </p>

        <h3 className="mt-2 text-2xl md:text-3xl font-bold">
          {filteredItemsSold}
        </h3>
      </div>

      <div className="rounded-3xl bg-green-100 p-4 md:p-5">
        <p className="text-sm text-gray-500">
          Orders
        </p>

        <h3 className="mt-2 text-2xl md:text-3xl font-bold">
          {filteredOrders.length}
        </h3>
      </div>

    </div>

    <div className="rounded-3xl bg-white p-5 shadow-sm">

      <div className="mb-4 flex items-center justify-between">

        <h3 className="text-lg font-bold">
          Orders Summary
        </h3>

        <span className="text-sm text-gray-400">
          {filteredOrders.length} Orders
        </span>

      </div>

      <div className="space-y-3">

        {filteredOrders.length === 0 ? (

          <p className="text-sm text-gray-400">
            No orders found
          </p>

        ) : (

          filteredOrders.map((order) => (

            <div
              key={order.localId}
              className="rounded-2xl border border-gray-100 p-4"
            >

              <div className="flex items-center justify-between">

                <div>

                  <p className="font-bold">
                    {order.localId}
                  </p>

                  <p className="text-xs text-gray-400">
                    {
                      new Date(order.createdAt)
                        .toLocaleString('en-IN', {
                          dateStyle:'medium',
                          timeStyle:'short'
                        })
                    }
                  </p>

                </div>

                <div className="text-right">

                  <p className="font-bold text-orange-500">
                    ₹{order.total}
                  </p>

                  {
                  order.payments?.length > 0 ? (

                    <div className="flex justify-end gap-1 overflow-x-auto whitespace-nowrap">

                      {order.payments.map(
                        (payment,index)=>(
                          <span
                            key={index}
                            className="rounded-full bg-green-100 px-2 py-1 text-[10px] text-green-700"
                          >
                            {payment.payment_type.toUpperCase()} ₹{payment.amount}
                          </span>
                        )
                      )}

                    </div>

                  ) : (

                    <p className="text-xs text-gray-500">
                      {order.payment}
                    </p>

                  )
                }

                </div>

              </div>

            </div>
          ))
        )}

      </div>

    </div>

  </div>
    )}
    {selectedPage === "Rewards" && (

      <div className="space-y-4">

        {/* Header */}

        <div className="flex items-center justify-between rounded-3xl bg-white p-5 shadow-sm">

          <div>

              <h2 className="text-2xl font-bold">
                  🏆 Rewards
              </h2>

              <p className="text-sm text-gray-500">
                  Top 5 Slice Frenzy Players
              </p>

          </div>

          <div className="flex items-center gap-3">

                  <button
                  onClick={loadRewards}
                  className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500 text-white hover:bg-orange-600"
                  title="Refresh Rewards"
              >
                  🔄
              </button>
              <button
                  onClick={() => setSelectedPage("POS")}
                  className="h-11 w-11 rounded-xl bg-red-500 text-xl font-bold text-white hover:bg-red-600"
                  title="Close"
              >
                  ✕
              </button>

          </div>

      </div>

        {/* Table Header */}

        <div className="hidden lg:grid grid-cols-10 rounded-2xl bg-orange-500 px-5 py-3 font-semibold text-white">

          <div className="col-span-3">Customer</div>

          <div className="col-span-2 text-center">Highest</div>

          <div className="col-span-2 text-center">Last Reward</div>

          <div className="col-span-1 text-center">Claimed</div>

          <div className="col-span-2 text-center">Action</div>

        </div>
        {loadingRewards ? (

        <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
            Loading rewards...
        </div>

        ) : rewards.length === 0 ? (

        <div className="rounded-2xl bg-white p-10 text-center text-gray-500 shadow-sm">
            No rewards available.
        </div>

        ) : (
        rewards.map((player) => (
          <div
            key={player.customer_uid}
            className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm hover:shadow-md transition"
          >

           
           {/* Desktop */}
        <div className="hidden lg:flex items-center gap-4">

          <div className="w-56">
              <div className="font-semibold truncate">
                  {player.name || "Guest"}
              </div>

              <div className="text-xs text-gray-500">
                  📱 {player.phone || "-"}
              </div>
          </div>

          <div className="w-28 text-center font-bold text-orange-600">
              🏆 {player.highest_score}
          </div>

          <div className="w-32 text-center font-semibold">
              🎯 {player.last_reward_score}
          </div>

          <div className="w-24 text-center">
              ⭐ {player.reward_count}
          </div>

          <div className="flex-1 flex justify-end">

              <button
                  disabled={!player.eligible}
                  onClick={() => handleGiveReward(player.customer_uid)}
                  className={`w-40 rounded-xl py-2 font-semibold text-white transition ${
                      player.eligible
                          ? "bg-orange-500 hover:bg-orange-600"
                          : "bg-green-600 cursor-default"
                  }`}
              >
                  {player.eligible
                      ? "🎁 Give Reward"
                      : "✅ Reward Given"}
              </button>

          </div>

          </div> 
        {/* Mobile */}
        <div className="space-y-3 lg:hidden">

<div className="flex items-center justify-between">

    <div>

        <div className="font-semibold">
            {player.name || "Guest"}
        </div>

        <div className="text-sm text-gray-500">
            📱 {player.phone || "-"}
        </div>

    </div>

    {player.eligible ? (

        <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
            Eligible
        </span>

    ) : (

        <span className="rounded-full bg-gray-200 px-3 py-1 text-xs font-bold text-gray-700">
            Reward Given
        </span>

    )}

</div>

<div className="grid grid-cols-3 text-center">

    <div>

        <p className="text-xs text-gray-500">
            Highest
        </p>

        <p className="font-bold">
            🏆 {player.highest_score}
        </p>

    </div>

    <div>

        <p className="text-xs text-gray-500">
            Last Reward
        </p>

        <p className="font-bold">
            🎯 {player.last_reward_score}
        </p>

    </div>

    <div>

        <p className="text-xs text-gray-500">
            Claimed
        </p>

        <p className="font-bold">
            ⭐ {player.reward_count}
        </p>

    </div>

</div>

{player.eligible && (

    <div className="rounded-xl bg-green-50 p-3 text-center">

        <p className="text-sm font-semibold text-green-700">
            +
            {player.highest_score - player.last_reward_score}
            {" "}New High Score
        </p>

    </div>

)}

<button
    disabled={!player.eligible}
    onClick={() => handleGiveReward(player.customer_uid)}
    className={`w-full rounded-xl py-3 font-semibold text-white ${
        player.eligible
            ? "bg-orange-500 hover:bg-orange-600"
            : "bg-green-600"
    }`}
>
    {player.eligible
        ? "🎁 Give Reward"
        : "✅ Reward Given"}
</button>

</div>
          </div>

        )))}
      

      </div>

      )}
   </div> 
   </div>
      <div className="fixed bottom-0 left-0 right-0 z-10 flex h-[32vh] flex-col rounded-t-3xl bg-white p-3 shadow-2xl md:relative md:h-full md:w-[380px] md:min-w-[380px] md:mr-6">
    <div className="flex items-center justify-between">
     <h3 className="font-bold">
      Current Bill
     </h3>

     <p className="text-2xl font-bold text-orange-500">
      ₹{total}
     </p>
    </div>

    <div className="mt-4 flex-1 md:flex-none md:max-h-[52vh] space-y-2 overflow-y-auto pb-2">
     {cart.map(item=>(
     <div
  key={item.id}
  className="flex w-full items-center gap-2 overflow-hidden rounded-2xl bg-gray-50 p-2"
>

  <div className="min-w-0 flex-1">

    <p className="truncate text-sm font-medium">
      {item.name}
    </p>

    <p className="text-xs text-gray-500">
      ₹{item.price} each
    </p>

  </div>

  <div className="flex items-center gap-1">

    <button
      onClick={() => decreaseQty(item.id)}
      className="flex h-7 w-7 items-center justify-center rounded-full bg-red-500 text-sm text-white"
    >
      -
    </button>

    <span className="w-5 text-center text-sm font-bold">
      {item.qty}
    </span>

    <button
      onClick={() => increaseQty(item.id)}
      className="flex h-7 w-7 items-center justify-center rounded-full bg-green-600 text-sm text-white"
    >
      +
    </button>

  </div>

  <div className="w-[70px] text-right">

    <p className="text-sm font-bold text-orange-500">
      ₹{item.price * item.qty}
    </p>

  </div>

</div>
     ))}
    </div>

    <div className="mt-4 grid grid-cols-4 gap-2">

  {(splitPayment
    ? [
        `UPI ₹${splitAmounts.upi || 0}`,
        `Cash ₹${splitAmounts.cash || 0}`,
        `Card ₹${splitAmounts.card || 0}`,
        '✕'
      ]
    : [
        'UPI',
        'Cash',
        'Card',
        'Split'
      ]
  ).map((method) => {

    return (
      <button
        key={method}
        onClick={() => {

          if(!splitPayment){

            if(method === 'Split'){

              setSplitPayment(true)
            
              setPaymentMethod('')
            
              return
            }

            setPaymentMethod(method)
            return
          }

          if(method === '✕'){

            setSplitPayment(false)

            setSplitAmounts({
              cash:'',
              upi:'',
              card:''
            })

            setShowKeypad(false)

            setKeypadMethod(null)

            setKeypadValue('')
          
            return
          }

          const paymentType =
            method.includes('UPI')
              ? 'upi'
              : method.includes('Cash')
              ? 'cash'
              : 'card'

          setKeypadMethod(
            paymentType
          )

          setKeypadValue(
            splitAmounts[paymentType] || ''
          )

          setShowKeypad(true)

        }}
        className={`rounded-xl py-2 transition ${
          !splitPayment
            ? paymentMethod === method
              ? 'bg-green-500 text-white'
              : 'bg-gray-100'
            : (
                (method.includes('Cash') && Number(splitAmounts.cash) > 0) ||
                (method.includes('UPI') && Number(splitAmounts.upi) > 0) ||
                (method.includes('Card') && Number(splitAmounts.card) > 0)
              )
              ? 'bg-green-500 text-white'
              : 'bg-gray-100'
        }`}
      >
        {method}
      </button>
    )

  })}

</div>
{
  showKeypad &&
    createPortal(

    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50">

      <div className="w-72 rounded-2xl bg-white p-4">

        <div className="mb-3 text-center text-3xl font-bold">

          ₹{keypadValue || 0}

        </div>

        <div className="grid grid-cols-3 gap-2">

          {[1,2,3,4,5,6,7,8,9,0,'⌫']
            .map(key => (

            <button
              key={key}
              onClick={() => {

                if(key === '⌫'){

                  setKeypadValue(
                    prev =>
                    prev.slice(0,-1)
                  )

                  return
                }

                const nextValue =
                `${keypadValue}${key}`

              if(
                Number(nextValue) > total
              ){
                return
              }

              setKeypadValue(
                String(
                  Number(nextValue)
                )
              )
              }}
              className="rounded-xl bg-gray-100 p-3 text-xl"
            >
              {key}
            </button>

          ))}

        </div>

        <div className="mt-3 flex gap-2">

          <button
            onClick={()=>{
              setShowKeypad(false)
            }}
            className="flex-1 rounded-xl bg-red-500 py-3 text-white"
          >
            Cancel
          </button>

          <button
            onClick={()=>{

              const amount =
                parseInt(
                  keypadValue || 0,
                  10
                )

              if(amount <= 0){

                alert(
                  'Enter valid amount'
                )

                return
              }

              if(amount > total){
                return
              }

              const remaining =
                total - amount
              if(
                keypadMethod === 'cash'
              ){

                setSplitAmounts({
                  cash:amount,
                  upi:remaining,
                  card:''
                })

              }else if(
                keypadMethod === 'upi'
              ){

                setSplitAmounts({
                  cash:remaining,
                  upi:amount,
                  card:''
                })

              }else{

                setSplitAmounts({
                  cash:'',
                  upi:remaining,
                  card:amount
                })

              }

              setShowKeypad(false)

            }}
            className="flex-1 rounded-xl bg-green-600 py-3 text-white"
          >
            Save
          </button>

        </div>

      </div>

    </div>,
     document.body
  )
}
    <button
    onClick={completeOrder}
    disabled={
      !cart.length ||
      isProcessing ||
      (
        splitPayment &&
        splitPaid !== total
      )
    }    className={`mt-4 w-full rounded-2xl py-3 font-bold text-white transition ${
      cart.length && !isProcessing
        ? 'bg-green-600'
        : 'bg-gray-300 cursor-not-allowed'
    }`}
    >
    {isProcessing
      ? 'Processing...'
      : 'Complete Billing'}
</button>

    {success && (
     <div className="mt-3 rounded-2xl bg-green-100 py-3 text-center text-green-700">
      Billing completed successfully
     </div>
    )}
   </div>
  </div>
 </div>
 )
}
