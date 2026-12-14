import React, {
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react'
import {
  ShoppingCart,
  ClipboardList,
  Plus,
  Minus,
  ArrowLeft
} from 'lucide-react'
import { io } from 'socket.io-client'
import { getCustomerUID }
from '../utils/customer'

import GameZone from './GameZone'
import GameCountdown from './GameCountdown'
import Game from './Game'
const API_BASE =
  import.meta.env.DEV
    ? `http://${window.location.hostname}:4000`
    : import.meta.env.VITE_API_URL
const UPI_ID = '0795475A0240671.bqr@kotak'
export default function CustomerMenu(){

const [screen,setScreen] = useState('menu')

const notifiedReadyOrders =
useRef(new Set())
const bellRef = useRef(null)
const socketRef = useRef(null)
const [
  socketConnected,
  setSocketConnected
] = useState(false)
const [
  creatingOrder,
  setCreatingOrder
] = useState(false)
const [paymentMethod,setPaymentMethod] =
  useState('UPI')
const [showGamePrompt,setShowGamePrompt] =
  useState(false)
const [timeLeft,setTimeLeft] =
useState(300)
const [customerName, setCustomerName] =
  useState('')

const [bestScore, setBestScore] =
  useState(0)

const [gameEnabled, setGameEnabled] =
  useState(true)
const [kioskOrderingEnabled, setKioskOrderingEnabled] =
  useState(true)

const [welcomeBack, setWelcomeBack] =
  useState(false)
const [showWelcome, setShowWelcome] =
  useState(false)
const [
  orderCreatedAt,
  setOrderCreatedAt
] = useState(null)
const [showReceiptPopup, setShowReceiptPopup] =
  useState(false)

const [animateReceipt, setAnimateReceipt] =
  useState(false)
const [orderId,setOrderId] =
useState(null)
const [tokenNumber,setTokenNumber] =
useState(null)
const [currentOrder,setCurrentOrder] =
  useState(null)
const [orders,setOrders] =
  useState([])
const [
  orderReadyNotification,
  setOrderReadyNotification
] = useState(false)
const [showIOSPaymentApps,setShowIOSPaymentApps] =
  useState(false)

const [iosPaymentData,setIOSPaymentData] =
  useState(null)
const [orderStatus,setOrderStatus] =
useState(null)
const [products,setProducts] =
  useState([])

const [categories,setCategories] =
  useState(['All'])

const [selectedCategory,setSelectedCategory] =
  useState('All')
const [errorMessage,setErrorMessage] =
  useState('')
  const [cart,setCart] =
  useState(()=>{

    const savedCart =
      localStorage.getItem(
        'customerCart'
      )

    return savedCart
      ? JSON.parse(savedCart)
      : []
  })
  
  useEffect(()=>{

    getCustomerUID()
  
    loadMenu()
  
    loadCustomerProfile()
    
    loadSettings()
  
  },[])
  useEffect(() => {

    const menuSocket = io(API_BASE)
  
    menuSocket.on('connect', () => {
  
    })
  
    menuSocket.on('menu-refresh', () => {
      loadMenu()
    })
  
    menuSocket.on('settings-refresh', () => {
      loadSettings()
    })
  
    return () => {
      menuSocket.disconnect()
    }
  
  }, [])
useEffect(()=>{

  if(screen === 'orders'){

    loadOrders()

  }

},[screen])
useEffect(()=>{

  bellRef.current =
    new Audio('/kioskking_bell.mp3')

},[])
useEffect(()=>{

  localStorage.setItem(
    'customerCart',
    JSON.stringify(cart)
  )

},[
  cart
])

useEffect(()=>{

  async function restoreOrder(){

    const savedOrderId =
      localStorage.getItem(
        'activeOrderId'
      )

    if(!savedOrderId){
      return
    }

    try{

      const response = await fetch(
      `${API_BASE}/customer/order/${savedOrderId}?customer_uid=${getCustomerUID()}`
      )

     const currentOrder =
        await response.json()

      const activeOrderId =
        currentOrder?.id || orderId

      if(!activeOrderId){
        return
      }

      setOrderStatus(
        currentOrder.order_status
      )
      setOrderId(currentOrder.id)

      setOrderCreatedAt(
        currentOrder.created_at
      )

      setTokenNumber(
        currentOrder.token_number
      )
      setCurrentOrder(
        currentOrder
      )

      setOrderStatus(
        currentOrder.order_status
      )
      if(
        currentOrder.order_status ===
        'expired'
      ){
      
        clearActiveOrder()
      
        setScreen('expired')
      
        return
      }

      setPaymentMethod(
        currentOrder.payment_method
      )
      if(
        currentOrder.order_status ===
        'confirmed'
      ){

        const receiptSeen =
          localStorage.getItem(
            `receiptSeen-${currentOrder.id}`
          )

        const gameDecision =
          localStorage.getItem(
            `gameDecision-${currentOrder.id}`
          )

        if(!receiptSeen){

          loadReceipt(currentOrder.id)

        }
        else if(
          !gameDecision &&
          gameEnabled
        ){
        
          setShowGamePrompt(true)
        
        }
        else{
        
          setShowGamePrompt(false)
        
        }
      }

     if(
  currentOrder.order_status ===
  'payment_pending'
){

  const createdTime =
    new Date(
      currentOrder.created_at
    ).getTime()

  const now = Date.now()

  const elapsedSeconds =
    Math.floor(
      (now - createdTime) / 1000
    )

  const remaining =
    Math.max(
      300 - elapsedSeconds,
      0
    )

  setTimeLeft(remaining)

  setScreen('paymentWaiting')

  if(remaining <= 0){

    setScreen('expired')
  }
}

    }catch(err){

      console.error(err)
    }
  }

  restoreOrder()

},[gameEnabled])
useEffect(()=>{

  if(!orderCreatedAt){
    return
  }

  const interval =
    setInterval(()=>{

      const elapsedSeconds =
        Math.floor(
          (
            Date.now() -
            new Date(
              orderCreatedAt
            )
          ) / 1000
        )

      const remaining =
        Math.max(
          300 - elapsedSeconds,
          0
        )

      setTimeLeft(
        remaining
      )

      if(
        remaining <= 0 &&
        orderStatus ===
        'payment_pending'
      ){
      
        clearActiveOrder()
      
        setScreen('expired')
      }

    },1000)

  return () =>
    clearInterval(interval)

},[
  orderCreatedAt,
  orderStatus
])
function openReceiptPopup(order){
  console.log('RECEIPT ORDER', order)
  setCurrentOrder(order)

  setShowReceiptPopup(true)

  setAnimateReceipt(false)

  setTimeout(() => {
    setAnimateReceipt(true)
  },100)
}
async function loadReceipt(orderId){

  try{

    const response =
      await fetch(
        `${API_BASE}/customer/order/${orderId}/receipt?customer_uid=${getCustomerUID()}`
      )

    const receipt =
      await response.json()

    openReceiptPopup(receipt)

  }catch(err){

    console.error(err)
  }
}
function closeReceiptPopup(){
localStorage.setItem(
  `receiptSeen-${currentOrder.id}`,
  'yes'
)

  setShowReceiptPopup(false)

  setAnimateReceipt(false)

  setTimeout(() => {

    if(gameEnabled){
  
      setShowGamePrompt(true)
  
    } else {
  
      setScreen('menu')
  
    }
  
  },300)
}
async function syncCurrentOrder(){

  if(!orderId){
    return
  }

  try{

    const response = await fetch(
      `${API_BASE}/customer/order/${orderId}?customer_uid=${getCustomerUID()}`
    )

    const currentOrder =
      await response.json()

    if(!currentOrder){
      return
    }

    setOrderStatus(
      currentOrder.order_status
    )

    setOrders(prev =>

      prev.map(order =>

        Number(order.id) ===
        Number(currentOrder.id)

          ? {
              ...order,
              order_status:
                currentOrder.order_status
            }

          : order
      )
    )

    if(
      currentOrder.order_status ===
      'confirmed'
    ){

      setShowIOSPaymentApps(false)
      setIOSPaymentData(null)

      const receiptSeen =
        localStorage.getItem(
          `receiptSeen-${currentOrder.id}`
        )

      const gameDecision =
        localStorage.getItem(
          `gameDecision-${currentOrder.id}`
        )

      if(!receiptSeen){

        loadReceipt(currentOrder.id)

      }
      else if(
        !gameDecision &&
        gameEnabled
      ){
      
        setShowGamePrompt(true)
      
      }
      else{

        setShowGamePrompt(false)

      }
    }

  }catch(err){

    console.error(err)

  }
}

useEffect(()=>{

  if(!orderId){
    return
  }

  const socket = io(API_BASE)

  socketRef.current = socket

  socket.on('connect',async()=>{

  console.log(
    'SOCKET CONNECTED'
  )

  setSocketConnected(true)

  await syncCurrentOrder()

  socket.emit(
    'join-order',
    {
      orderId
    }
  )
})


socket.on(
  'order-updated',
  (data)=>{
    const status =
      data.status
   setOrders(prev =>

  prev.map(order =>

    Number(order.id) === Number(data.orderId)

      ? {
          ...order,
          order_status: status
        }

      : order
  )
)
    setOrderStatus(status)

  if(status === 'confirmed'){
    
      setShowIOSPaymentApps(false)
      setIOSPaymentData(null)
  
      syncCurrentOrder()
      setOrderStatus('confirmed')
    }
    if(status === 'ready'){

      setOrderReadyNotification(true)

      bellRef.current?.play()

      navigator.vibrate?.([300,100,300])

      localStorage.removeItem(
        'activeOrderId'
      )
    }
    if(status === 'completed'){

  setOrderReadyNotification(true)

  bellRef.current?.play()

  navigator.vibrate?.([300,100,300])

  localStorage.removeItem(
    'activeOrderId'
  )
}

    if(status === 'cancelled'){

      localStorage.removeItem(
        'activeOrderId'
      )

      setScreen('cancelled')
    }

    if(status === 'expired'){

      clearActiveOrder()
    
      setScreen('expired')
    }
  }
)
  return ()=>{
    setSocketConnected(false)
    socket.disconnect()
  }

},[orderId])
useEffect(()=>{

  if(
    !orderId ||
    socketConnected
  ){
    return
  }
  const interval = setInterval(async()=>{

    try{

      const response = await fetch(

      `${API_BASE}/customer/order/${orderId}?customer_uid=${getCustomerUID()}`
      )

      const currentOrder =
      await response.json()
      
         
        

      if(currentOrder){

  if(

  (
    currentOrder.order_status === 'ready' ||

    currentOrder.order_status === 'completed'
  ) &&

  !notifiedReadyOrders.current.has(
    currentOrder.id
  )
  )
    {
  notifiedReadyOrders.current.add(
    currentOrder.id
  )
  setOrderReadyNotification(true)
  setOrderStatus(
    currentOrder.order_status
  )
  localStorage.removeItem(
    'activeOrderId'
  )
  bellRef.current?.play()


      navigator.vibrate?.([300,100,300])

    }
    else if(
      currentOrder.order_status === 'confirmed'
    ){
    
      setShowIOSPaymentApps(false)
      setIOSPaymentData(null)
    
      setScreen('menu')
    
      setOrderStatus('confirmed')
    
      setCurrentOrder(currentOrder)
    
      const receiptSeen =
        localStorage.getItem(
          `receiptSeen-${currentOrder.id}`
        )
    
      const gameDecision =
        localStorage.getItem(
          `gameDecision-${currentOrder.id}`
        )
    
      if(!receiptSeen){
    
        loadReceipt(currentOrder.id)
    
        return
      }
    
      if(
        !gameDecision &&
        gameEnabled
      ){
    
        setShowGamePrompt(true)
    
        return
      }
    
      setShowGamePrompt(false)
    }

else if(
  currentOrder.order_status === 'cancelled'
){

  localStorage.removeItem(
    'activeOrderId'
  )

  setOrderId(null)

  setOrderCreatedAt(null)

  setTokenNumber(null)

  setCurrentOrder(null)

  setOrderStatus(null)

  setScreen('cancelled')
}
else if(
  currentOrder.order_status === 'expired'
){

  clearActiveOrder()

  setScreen('expired')
}
}

}catch(err){

  console.error(err)
}
  },5000)

  return ()=>clearInterval(interval)

},[
  orderId,
  socketConnected
])


useEffect(()=>{

  if(
    screen !== 'cancelled' &&
    screen !== 'expired'
  ){
    return
  }

  const timer = setTimeout(()=>{

    setCart([])

    clearActiveOrder()

    setScreen('menu')
  },5000)

  return ()=>clearTimeout(timer)

},[screen])

async function createOrder(paymentType){

  setErrorMessage('')
  if(creatingOrder){
  return
}

setCreatingOrder(true)
  try{

    const response = await fetch(
      `${API_BASE}/orders`,
      {
        method:'POST',

        headers:{
          'Content-Type':'application/json'
        },

        body:JSON.stringify({

        customer_uid:getCustomerUID(),

        localId:`LOCAL-${Date.now()}`,

        items:cart.map(item=>({

          menu_item_id:item.id,

          qty:item.qty
        })),

        payments:[
          {
            payment_type:
              paymentType.toLowerCase(),

            amount:
              totalAmount
          }
        ],

        source:'kiosk',

        storeId:1,

        terminalId:1
      })
      }
    )

    const data = await response.json()

    if(data.success){

      const orderAmount =
        totalAmount
    
      setCart([])
    
      localStorage.removeItem(
        'customerCart'
      )
    
      localStorage.removeItem(
        'gamePlayed'
      )
    
      setOrderId(data.orderId)
      localStorage.setItem(
        'activeOrderId',
        data.orderId
      )

      setTokenNumber(
        data.tokenNumber
      )

      setOrderStatus(
        'payment_pending'
      )
      
      setPaymentMethod(
        paymentType
      )
      
      setOrderCreatedAt(
        data.createdAt
      )
      
      const remaining =
        Math.max(
          300 -
          Math.floor(
            (
              Date.now() -
              new Date(data.createdAt)
            ) / 1000
          ),
          0
        )
      
      setTimeLeft(
        remaining
      )
      
      setScreen(
        'paymentWaiting'
      )

      if(paymentType === 'UPI'){

        setTimeout(() => {

          openUPIPayment(
            orderAmount,
            data.orderId,
            data.tokenNumber
          )

        },300)

      }

      setCreatingOrder(false)
    }
    else{

      setErrorMessage(
        data.error ||
        'Unable to create order'
      )
    
      setCreatingOrder(false)
    }

  }catch(err){

    setErrorMessage(
      'Server unavailable. Please try again.'
    )
  
    setCreatingOrder(false)
  }
}
function openUPIPayment(
  amount,
  orderId,
  tokenNumber
){

  const isIOS =
    /iPad|iPhone|iPod/.test(
      navigator.userAgent
    )

  const upiUrl =
    `upi://pay?pa=${UPI_ID}` +
    `&pn=KIOSKKING` +
    `&am=${amount}` +
    `&cu=INR` +
    `&tn=Token-${tokenNumber}`

    if(isIOS){

      setIOSPaymentData({
        amount,
        orderId,
        tokenNumber
      })
    
      setShowIOSPaymentApps(true)
    
      return
    }

  window.location.href = upiUrl
}
function openIOSUPIApp(app){

  if(!iosPaymentData){
    return
  }

  const {
    amount,
    orderId,
    tokenNumber
  } = iosPaymentData

  const upiParams =
    `pa=${UPI_ID}` +
    `&pn=KIOSKKING` +
    `&am=${amount}` +
    `&cu=INR` +
    `&tn=Token-${tokenNumber}`

  let url = ''

  if(app === 'gpay'){

    url =
      `gpay://upi/pay?${upiParams}`
  }

  if(app === 'phonepe'){

    url =
      `phonepe://pay?${upiParams}`
  }

  if(app === 'paytm'){

    url =
      `paytmmp://pay?${upiParams}`
  }

      setShowIOSPaymentApps(false);
      window.location.href = url;

}
async function loadOrders(){

  try{

    const response =
      await fetch(
        `${API_BASE}/customer/orders?customer_uid=${getCustomerUID()}`
      )

    const data =
      await response.json()

    setOrders(data)

  }catch(err){

    console.error(err)
  }
}
async function loadCustomerProfile(){

  try{

    const uid = getCustomerUID()
    const activeOrderId =
      localStorage.getItem(
        'activeOrderId'
      )

    if(activeOrderId){

      console.log(
        'SKIP WELCOME - ACTIVE ORDER',
        activeOrderId
      )

      return
    }

    const response =
  await fetch(
    `${API_BASE}/game/customer/${uid}`
  )

    const data =
      await response.json()

    if(
      data.exists &&
      data.customer?.name
    ){

      setWelcomeBack(true)
      console.log(
        'SHOWING WELCOME'
      )
      setShowWelcome(true)

      setTimeout(() => {

        setShowWelcome(false)

      }, 3000)

      setCustomerName(
        data.customer.name
      )

      setBestScore(
        data.customer.highest_score || 0
      )

    }

  }catch(err){

    console.error(err)

  }

}
async function loadSettings() {

  try {

    const response = await fetch(
      `${API_BASE}/settings`
    )

    if (!response.ok) {
      throw new Error(
        `Failed to load settings (${response.status})`
      )
    }
    const data = await response.json()

    if (
      !data ||
      typeof data !== 'object' ||
      Array.isArray(data)
    ) {
      throw new Error(
        'Invalid settings response'
      )
    }

    setKioskOrderingEnabled(
      Boolean(data.kiosk_ordering_enabled)
    )

    setGameEnabled(
      Boolean(data.game_enabled)
    )

  } catch (err) {

    console.error(
      'Failed to load settings:',
      err
    )

    // Safe defaults
    setKioskOrderingEnabled(false)
    setGameEnabled(false)

  }

}    async function loadMenu(){

    try{

      const response = await fetch(
        `${API_BASE}/menu`
      )

      if(response.ok){

        const data = await response.json()

        const allProducts = []

        const categoryNames = ['All']
        //console.log('MENU API DATA:', data)
        Object.entries(data).forEach(
          ([categoryName,items])=>{
            

            if (
                categoryName &&
                categoryName !== 'null' &&
                categoryName !== 'undefined'
              ) {
                categoryNames.push(categoryName)
              }

            items.forEach(item=>{
              
              allProducts.push({
                id:item.id,
                name:item.name,
                category:categoryName,
                price:Number(item.price),
              
                is_available:
                  item.is_available,
              
                is_archived:
                  item.is_archived,
              
                image:item.image_url
                  ? `${API_BASE}${item.image_url}`
                  : 'https://images.unsplash.com/photo-1504674900247-0877df9cc836'
              })
            })
          }
        )

        setProducts(allProducts)

        setCategories(categoryNames)
      }

    }catch(err){

      console.error(err)
    }
  }

  const getQty = (productId) => {

    const item =
      cart.find(
        p => p.id === productId
      )
  
    return item
      ? item.qty
      : 0
  }

  const filteredProducts = useMemo(()=>{

    return products.filter(item =>

      !item.is_archived &&
    
      (
        selectedCategory === 'All' ||
        item.category === selectedCategory
      )
    )

  },[
    products,
    selectedCategory
  ])

  const addToCart = (product)=>{

    setCart(prev=>{

      const existing = prev.find(
        item => item.id === product.id
      )

      if (existing) {

        if (existing.qty >= 20) {
          setErrorMessage("Maximum 20 quantities allowed for a single item.");
          return prev;
        }
      
        setErrorMessage("");
      
        return prev.map(item =>
          item.id === product.id
            ? {
                ...item,
                qty: item.qty + 1
              }
            : item
        );
      }

      return [
        ...prev,
        {
          ...product,
          qty:1
        }
      ]
    })
  }

  const increaseQty = (id) => {

    setCart(prev => {
  
      const item = prev.find(i => i.id === id);
  
      if (item && item.qty >= 20) {
        setErrorMessage("Maximum 20 allowed don't play with me.");
        return prev;
      }
  
      setErrorMessage("");
  
      return prev.map(item =>
        item.id === id
          ? {
              ...item,
              qty: item.qty + 1
            }
          : item
      );
    });
  };

  const decreaseQty = (id)=>{
    setErrorMessage("");
    setCart(prev=>

      prev
        .map(item=>

          item.id === id
            ? {
                ...item,
                qty:item.qty - 1
              }
            : item
        )
        .filter(item=>item.qty > 0)
    )
  }

  const totalItems = cart.reduce(
    (sum,item)=>sum + item.qty,
    0
  )

  const totalAmount = cart.reduce(
    (sum,item)=>
      sum + (item.price * item.qty),
    0
  )

  function clearActiveOrder() {

    localStorage.removeItem(
      'activeOrderId'
    )
  
    setOrderId(null)
  
    setTokenNumber(null)
  
    setCurrentOrder(null)
  
    setOrderCreatedAt(null)
  
    setOrderStatus(null)
  
    setTimeLeft(300)
  
    notifiedReadyOrders.current.clear()
  }
  const minutes =
    Math.floor(timeLeft / 60)

  const seconds =
    timeLeft % 60

    if (screen === 'game-zone') {

      return (
        <GameZone
          bestScore={bestScore}
          championName="KIOSKKING"
          championScore={1250}
          onBack={() => {
            setScreen('menu')
          }}
          onPlay={() => {
            setScreen('game')
          }}
        />
      )
    
    }

  if(screen === 'game'){

    return(
      <Game
      onExit={() => {
        setScreen('menu')
      }}
    />
    )
  }
  if(screen === 'orders'){
    const readyOrder = orders.find(
      order => order.order_status === 'ready'
    )
  return(

    <div className="min-h-screen bg-[#fff8f1] p-4">

      <div className="mx-auto max-w-7xl">

        <button
          onClick={() => setScreen('menu')}
          className="mb-5"
        >
          <ArrowLeft />
        </button>

        <h1 className="text-3xl font-black">
          My Orders
        </h1>
        
          
          {
            readyOrder && (
          
              <div className="mt-4 rounded-3xl border-2 border-green-500 bg-green-50 p-4">
          
                <h2 className="font-black text-green-700">
                  🍔 Token #{readyOrder.token_number} Ready
                </h2>
          
                <p className="mt-1 text-green-600">
                  Please collect your order from counter
                </p>
          
              </div>
          
            )
          }
       <div className="mt-6 space-y-4">

  {
    orders.length === 0 && (

      <div className="rounded-3xl bg-white p-6 shadow">

        No Orders Found

      </div>

    )
  }

  {
    orders.map(order => (

      <div
        key={order.id}
        className="rounded-3xl bg-white p-6 shadow"
      >

        <div className="flex items-center justify-between">

          <div>

          <h2 className="text-xl font-black text-orange-500">
            Token #{order.token_number || '--'}
          </h2>

          </div>

          <div>

            {
              order.order_status === 'completed'
                ? '✅ Completed'
                : order.order_status === 'ready'
                ? '🟢 Ready'
                : order.order_status === 'confirmed'
                ? '🟠 Preparing'
                : order.order_status === 'cancelled'
                ? '❌ Cancelled'
                : order.order_status === 'expired'
                ? '⌛ Expired'
                : '⏳ Payment Pending'
            }
          </div>

        </div>

        <div className="mt-4 space-y-2">

          {
            (order.items || []).map(item => (

              <div
                key={item.name}
                className="flex justify-between"
              >

                <span>
                  {item.name}
                </span>

                <span>
                  x{item.qty}
                </span>

              </div>

            ))
          }

        </div>

        <div className="mt-4 border-t pt-4 flex justify-between">

          <span>
            Payment
          </span>

          <span>
            {order.payment_method}
          </span>

        </div>

        <div className="mt-2 flex justify-between font-black">

          <span>
            Total
          </span>

          <span>
            ₹{order.total_amount}
          </span>

        </div>

      </div>

    ))
  }

</div>

      </div>

    </div>
  )
}

  if(screen === 'cart'){

    return(

      <div className="min-h-screen bg-[#fff8f1] p-4 pb-40">

        <div className="mx-auto max-w-7xl">

          <button
            onClick={()=>setScreen('menu')}
            className="mb-5"
          >
            <ArrowLeft />
          </button>

          <h1 className="text-3xl font-black">
            Your Cart
          </h1>

          <div className="mt-6 space-y-4">

            {
              cart.map(item=>(

                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-3xl bg-white p-4 shadow-lg"
                >

                  <div className="flex gap-4">

                    <img
                      src={item.image}
                      alt=""
                      className="h-20 w-20 rounded-2xl object-cover"
                    />

                    <div>

                      <h3 className="text-lg font-black">
                        {item.name}
                      </h3>

                      <p className="mt-1 font-bold text-orange-500">
                        ₹{item.price}
                      </p>

                    </div>

                  </div>

                  <div className="flex items-center gap-3">

                    <button
                      onClick={()=>decreaseQty(item.id)}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-200"
                    >
                      <Minus size={16} />
                    </button>

                    <span className="w-5 text-center font-black">
                      {item.qty}
                    </span>

                    <button
                      onClick={()=>increaseQty(item.id)}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-500 text-white"
                    >
                      <Plus size={16} />
                    </button>

                  </div>

                </div>
              ))
            }

          </div>

        <div className="mt-6 rounded-3xl bg-white p-5 shadow-xl">

          <div className="flex items-center justify-between text-2xl font-black">

            <p>Total</p>

            <p className="text-orange-500">
              ₹{totalAmount}
            </p>
        </div>
        {
  errorMessage && (

    <div className="
      mt-4
      rounded-2xl
      border
      border-red-200
      bg-red-50
      p-3
      text-center
      font-semibold
      text-red-700
    ">

      {errorMessage}

    </div>

  )
}
<div className="mt-6 space-y-3">

<button
  disabled={
  totalAmount <= 0 ||
  creatingOrder
}
  onClick={() => {

    createOrder('UPI')

  }}
  className={`w-full rounded-2xl py-4 text-lg font-black text-white transition-all ${
    creatingOrder
      ? 'pointer-events-none bg-orange-300 opacity-40'
      : 'bg-orange-500'
  }`}
>
  {
    creatingOrder
      ? 'Creating Order...'
      : 'Pay Using UPI'
  }
</button>

<button
  disabled={
    totalAmount <= 0 ||
    creatingOrder
  }
  onClick={() => {

    createOrder('Cash')

  }}
  className={`w-full rounded-2xl py-4 text-lg font-black text-white transition-all ${
    creatingOrder
      ? 'pointer-events-none bg-gray-500 opacity-40'
      : 'bg-black'
  }`}
>
  {
    creatingOrder
      ? 'Creating Order...'
      : 'Pay At Counter'
  }
</button>
</div>

            
</div>
      
          </div>

        </div>
    )
  }

  

if(screen === 'cancelled'){

  return(

    <div className="min-h-screen bg-[#fff8f1] flex items-center p-4">

      <div className="mx-auto w-full max-w-7xl">

        <div className="rounded-3xl bg-white p-8 shadow-xl text-center">

          <h1 className="text-4xl font-black text-red-500">

            Order Cancelled

          </h1>

          <p className="mt-4 text-gray-500">

            Please contact counter staff.

          </p>

        </div>

      </div>

    </div>
  )
}

if(screen === 'expired'){

  return(

    <div className="min-h-screen bg-[#fff8f1] flex items-center p-4">

      <div className="mx-auto w-full max-w-7xl">

        <div className="rounded-3xl bg-white p-8 shadow-xl text-center">

          <h1 className="text-4xl font-black text-red-500">

            Order Expired

          </h1>

          <p className="mt-4 text-gray-500">

            Payment was not completed in time.

          </p>

          <button

            onClick={()=>{

              setScreen('menu')

              setTimeLeft(300)
              localStorage.setItem(
              'lastOrderItems',
              JSON.stringify(cart)
            )

              setCart([])
            }}

            className="mt-8 w-full rounded-2xl bg-black py-4 text-lg font-black text-white"
          >
            Order Again
          </button>

        </div>

      </div>

    </div>
  )
}
if (!kioskOrderingEnabled) {

  return (

    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-6">

      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 text-center max-w-md">

        <div className="text-6xl mb-4">
          🚫
        </div>

        <h1 className="text-3xl font-bold text-white">
          Self Ordering Disabled
        </h1>

        <p className="text-zinc-400 mt-4">
          Please place your order at the counter.
        </p>

      </div>

    </div>

  )

}
  return(

    <div className="min-h-screen bg-[#fff8f1] pb-36">
      {
  showIOSPaymentApps && (

    <div className="
      fixed
      inset-0
      z-[99999]
      flex
      items-center
      justify-center
      bg-black/50
    ">

      <div className="
        w-[320px]
        rounded-3xl
        bg-white
        p-6
        text-center
      ">

        <h2 className="text-2xl font-black">
          Choose UPI App
        </h2>

        <p className="mt-2 text-gray-500">
          Select your payment app
        </p>

        <div className="mt-5 space-y-3">

          <button
            onClick={() =>
              openIOSUPIApp('gpay')
            }
            className="w-full rounded-2xl bg-blue-500 py-4 text-white font-bold"
          >
            Google Pay
          </button>

          <button
            onClick={() =>
              openIOSUPIApp('phonepe')
            }
            className="w-full rounded-2xl bg-purple-600 py-4 text-white font-bold"
          >
            PhonePe
          </button>

          <button
            onClick={() =>
              openIOSUPIApp('paytm')
            }
            className="w-full rounded-2xl bg-sky-500 py-4 text-white font-bold"
          >
            Paytm
          </button>

        </div>

      </div>

    </div>
  )
}
      {showWelcome && (

      <div
        onClick={() => {

          setShowWelcome(false)

        }}
        className="
          fixed
          inset-0
          z-[99999]
          flex
          items-center
          justify-center
          bg-black/30
          backdrop-blur-sm
        "
      >

      <div className="
        rounded-3xl
        bg-white
        px-10
        py-8
        text-center
        shadow-2xl
      ">

      <div className="text-6xl">
        👋
      </div>

      <h2 className="mt-4 text-3xl font-black text-green-600">
        Welcome Back
      </h2>

      <p className="mt-2 text-2xl font-bold">
        {customerName}
      </p>

      <p className="mt-4 text-lg text-orange-500 font-bold">
        🏆 Best Score: {bestScore}
      </p>

      </div>

    </div>

  )}
    {showReceiptPopup && (

    <div className="
    fixed
    inset-0
    z-[9999]
    flex
    justify-center
    items-start
    bg-transparent
    backdrop-blur-sm
    overflow-hidden
    ">

      <div
      className={`
        absolute
        top-8
        left-1/2
        -translate-x-1/2

        w-[290px]

        ${
          animateReceipt
            ? 'translate-y-0 opacity-100 scale-100'
            : '-translate-y-[800px] opacity-0 scale-90'
        }

        transition-all
        duration-[1800ms]
        ease-out
      `}
    >

        <div className="overflow-hidden rounded-[40px] bg-white shadow-[0_20px_80px_rgba(0,0,0,0.3)]">

          {/* Header */}

        <div className="bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 p-2 text-center text-white">

            {/* Replace with your logo */}

          <img
              src="/logo.png"
              alt="KIOSKKING"
              className="mx-auto h-16 w-auto object-contain"
            />
            
            <p className="mt-2 text-sm">
              Bill Receipt
            </p>

          </div>

          {/* Token */}

          <div className="p-3 max-h-[75vh] overflow-y-auto">

            <div className="rounded-2xl bg-orange-50 border border-orange-100 p-2 text-center">

              <p className="text-sm font-bold uppercase text-orange-500">
                Token Number
              </p>

              <h1 className="mt-2 text-xl font-black text-orange-500">
                {tokenNumber}
              </h1>

            </div>
            {/* Items */}

            <div className="mt-5">

              <h3 className="mb-3 text-lg font-black">
                Order Items
              </h3>

              {currentOrder?.items?.map((item,index)=>(
                <div
                  key={index}
                  className="mb-3 flex justify-between rounded-2xl bg-gray-50 p-3"
                >

                  <div>

                    <div className="font-semibold">
                      {item.name}
                    </div>

                    <div className="text-sm text-gray-500">
                      Qty {item.qty}
                    </div>

                  </div>

                  <div className="font-bold">
                    ₹{item.price}
                  </div>

                </div>
              ))}

            </div>

            {/* Bill */}
            
            <div className="mt-5 rounded-3xl bg-gradient-to-r from-orange-50 to-pink-50 p-5">

              <div className="flex justify-between">

              <span>Amount Before GST</span>

              <span>
              ₹{
                (
                  Number(currentOrder?.total_amount || 0) / 1.05
                ).toFixed(2)
              }
              </span>

              </div>

              <div className="mt-2 flex justify-between">

              <span>GST (5%)</span>

              <span>
              ₹{
                (
                  Number(currentOrder?.total_amount || 0) -
                  (
                    Number(currentOrder?.total_amount || 0) / 1.05
                  )
                ).toFixed(2)
              }
              </span>

              </div>

              <div className="mt-2 flex justify-between">

                <span>Round Off</span>

                <span>
                  ₹0.00
                </span>

              </div>

              <hr className="my-4" />

              <div className="flex justify-between text-2xl font-black text-green-600">

                <span>Total</span>

                <span>
                  ₹{currentOrder?.total_amount || 0}
                </span>

              </div>

            </div>

            {/* GST */}

            <div className="mt-5 rounded-2xl border border-gray-200 p-4">

              <p className="text-xs uppercase text-gray-500">
                GSTIN
              </p>

              <p className="mt-1 font-bold">
                05ANPPC0839H1Z4
              </p>

            </div>

            {/* Buttons */}

            <div className="mt-6 grid grid-cols-1 gap-3">
              <button
                onClick={closeReceiptPopup}
                className="rounded-2xl bg-green-500 py-4 font-bold text-white hover:bg-green-600"
              >
                Continue
              </button>

            </div>

          </div>

        </div>

      </div>

    </div>

    )}
   
      <div className="sticky top-0 z-50 bg-white shadow-md">

        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">

          <div>

            <h1 className="text-3xl font-black text-orange-500">
              KIOSKKING
            </h1>
          
            <p className="text-sm text-gray-500">
              Delicious Food & Drinks
            </p>
            

          </div>

          <div className="flex items-center gap-3">
           <button
            onClick={() =>{
              setScreen('orders')
              setOrderReadyNotification(false)
            }}
            className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-white text-black shadow"
          >
            <ClipboardList size={20} />

            {
              orderReadyNotification && (

                <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs text-white">

                  1

                </span>

              )
            }
          </button>

          <button
            onClick={()=>setScreen('cart')}
            className="relative"
          >

            <div className="rounded-full bg-orange-500 p-3 text-white">
              <ShoppingCart />
            </div>

            {
              screen === 'menu' &&
              totalItems > 0 && (

                <div className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-black text-xs font-bold text-white">
                  {totalItems}
                </div>
              )
            }

          </button>

        </div>

        </div>

</div>

{
  screen === 'paymentWaiting' &&
  orderStatus === 'payment_pending' && (

    <div className="mx-auto mt-4 max-w-7xl rounded-3xl bg-orange-100 px-5 py-5 text-center shadow">

      <h2 className="text-2xl font-black text-orange-600">
        Waiting For Payment
      </h2>

      <div className="mt-3 flex items-center justify-center gap-3">

        <span className="text-lg font-semibold text-gray-700">
          Token
        </span>

        <span className="rounded-xl bg-orange-500 px-4 py-2 text-3xl font-black text-white shadow-md">
          #{tokenNumber}
        </span>

      </div>

      <p className="mt-3 text-gray-700">
        {
          paymentMethod === 'UPI'
            ? 'Complete payment using any UPI app'
            : 'Please pay at counter'
        }
      </p>

      {/* Keep your original countdown */}
      <p className="mt-5 text-4xl font-black text-black">
        {String(minutes).padStart(2,'0')}:
        {String(seconds).padStart(2,'0')}
      </p>

    </div>

  )
}

{
  
  orderStatus === 'confirmed' &&
  gameEnabled &&
  showGamePrompt && (
    <div className=" fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 backdrop-blur-sm ">
      <div className=" w-[320px] rounded-3xl bg-white p-6 text-center shadow-2xl ">

      <h2 className="text-2xl font-bold text-green-600">
        Payment Confirmed ✅
      </h2>

      <p className="mt-2 text-gray-500">
        Your order is being prepared 🍔
      </p>

      <p className="mt-5 text-sm font-medium text-orange-500">
        Would you like to play game while waiting? 🎮
      </p>

      <div className="mt-5 flex gap-3">

        <button
        onClick={() => {

            if(!currentOrder){
              return
            }

            localStorage.setItem(
              `gameDecision-${currentOrder.id}`,
              'skipped'
            )

            setShowGamePrompt(false)

            setScreen('menu')

          }}
          className="flex-1 rounded-2xl bg-gray-200 px-4 py-3 font-bold text-black"
        >
          No Thanks
        </button>
          
       <button
          onClick={() => {

            if(!currentOrder){
              return
            }

            localStorage.setItem(
              `gameDecision-${currentOrder.id}`,
              'played'
            )

            setShowGamePrompt(false)

            if(gameEnabled){

              setScreen('game-zone')
            
            }

          }}
          className="flex-1 rounded-2xl bg-orange-500 px-4 py-3 font-bold text-white"
        >
          Play Game
        </button>

      </div>

    </div>
    </div>
  )
}

      <div
          className="
            sticky
            top-[80px]
            z-40
            bg-[#fff8f1]
            mx-auto
            flex
            max-w-7xl
            gap-2
            overflow-x-auto
            px-4
            py-3
            border-b
            border-gray-200
          "
        >

        {
          categories.map(category=>(

            <button
              key={category}
              onClick={()=>setSelectedCategory(category)}
              className={`whitespace-nowrap rounded-full px-4 py-2 font-semibold ${
                selectedCategory === category
                  ? 'bg-orange-500 text-white'
                  : 'bg-white'
              }`}
            >
              {category}
            </button>
          ))
        }

      </div>

      <div className="mx-auto max-w-7xl grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6 px-4">

        {
          filteredProducts.map(product=>(

            <div
              key={product.id}
              className="
                          overflow-hidden
                          rounded-3xl
                          bg-white
                          shadow-xl
                          h-full
                          flex
                          flex-col
                          "
                          >

                        <img
                          loading="lazy"
                          decoding="async"
                          src={product.image}
                          alt={product.name}
                          className="
                            h-56
                            md:h-60
                            lg:h-64
                            w-full
                            object-cover
                            object-center
                          "
                        />

            <div className="flex flex-1 flex-col px-3 py-2">

            <h3
              className="
                min-h-[40px]
                md:min-h-[48px]
                text-sm
                md:text-base
                font-black
                leading-tight
                line-clamp-2
              "
            >
              {product.name}
            </h3>
            {
              !product.is_available && (
                <div className="mt-1">
                  <span className="
                    rounded-full
                    bg-red-100
                    px-2
                    py-1
                    text-xs
                    font-bold
                    text-red-600
                  ">
                    OUT OF STOCK
                  </span>
                </div>
              )
            }
            <div className="mt-auto flex items-center justify-between">

          <p className="text-lg md:text-2xl font-black text-orange-500">
            ₹{product.price}
          </p>

          {
            getQty(product.id) === 0 ? (

              <button
                  disabled={!product.is_available}
                  onClick={() => {

                    if(!product.is_available){
                      return
                    }

                    addToCart(product)

                  }}  
                  className={`
                    flex
                    items-center
                    gap-1
                    rounded-full
                    px-3
                    md:px-5
                    py-2
                    font-bold
                    text-white
                    ${
                      product.is_available
                        ? 'bg-black'
                        : 'bg-gray-400'
                    }
                  `}
              >
                  {
                  product.is_available
                    ? (
                      <>
                        <Plus size={18} />
                        Add
                      </>
                    )
                    : (
                      <>
                        + Add
                      </>
                    )
                }
                </button>

            ) : (

              <div className="flex items-center rounded-full bg-black text-white">

                <button
                  onClick={() => decreaseQty(product.id)}
                  className="px-3 py-2 font-bold"
                >
                  −
                </button>

                <span className="min-w-[24px] text-center font-bold">
                  {getQty(product.id)}
                </span>

                <button
                  onClick={() => increaseQty(product.id)}
                  className="px-3 py-2 font-bold"
                >
                  +
                </button>

              </div>

            )
          }

          </div>
          </div>

        </div>
      ))
      }

      </div>

      {
        totalItems > 0 && (

          <div className="fixed bottom-5 left-0 right-0 z-50 flex justify-center">

            <button
              onClick={()=>setScreen('cart')}
              className="rounded-full bg-orange-500 px-8 py-4 text-lg font-bold text-white shadow-2xl"
            >
              {totalItems} Items • ₹{totalAmount}
            </button>

          </div>
        )
      }

    </div>
  )
}
