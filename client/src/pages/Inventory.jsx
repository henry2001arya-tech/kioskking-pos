import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'


export default function Inventory() {

  const [items, setItems] = useState([])
  const [activeFilter, setActiveFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [showPurchasedToday, setShowPurchasedToday] = useState(false)
  const [purchaseHistory, setPurchaseHistory] = useState([])
  const [successMessage, setSuccessMessage] =
  useState('')
const [todaySpend, setTodaySpend] = useState(0)
const [totalPurchasedItems,setTotalPurchasedItems] = useState(0)
const navigate = useNavigate()

const [showLogin,setShowLogin] =
  useState(false)

const [user] = useState(
  JSON.parse(
    localStorage.getItem('user')
  ) || null
)


  const fetchInventoryItems = async () => {

  try {

    const token =
  localStorage.getItem('token')

const res =
  await api.get('/inventory/items')
    const data = res.data
    const formatted = data.map((item) => {

      let status = 'green'

      if (
        Number(item.current_stock)
        <=
        Number(item.critical_stock_level)
      ) {

        status = 'red'

      } else if (
        Number(item.current_stock)
        <=
        Number(item.min_stock_level)
      ) {

        status = 'orange'
      }

      return {
        category: item.category,
        id: item.id,
        name: item.item_name,
        qty: Number(item.current_stock),
        unit: item.unit,
        buyPrice: Number(item.last_purchase_cost),
        expiry: '',
        status,
        addQty: '',
        newPrice: '',
        newExpiry: ''
      }
    })

    setItems(formatted)

  } catch (err) {

    console.error(err)
  }
}
useEffect(() => {

  fetchInventoryItems()
  fetchTodayPurchases()

}, [])

const updateField = (
  itemId,
  field,
  value
) => {

  // Prevent negative values
  if (
    ['addQty', 'newPrice'].includes(field) &&
    Number(value) < 0
  ) {
    return
  }

  const updated = items.map((item) => {

    if (item.id === itemId) {

      return {
        ...item,
        [field]: value
      }
    }

    return item
  })

  setItems(updated)
}
  const calculateStatus = (qty) => {
    if (qty <= 10) return 'red'
    if (qty <= 25) return 'orange'
    return 'green'
  }

const handleUpdateStock = async (
  itemId
) => {

  try {

    const item = items.find(
  (i) => i.id === itemId
)

if (!item) return
if (!item.addQty) {

  alert('Quantity field is missing')

  return
}

if (!item.newPrice) {

  alert('Price field is missing')

  return
}

    const qtyToAdd =
      Number(item.addQty || 0)

    if (qtyToAdd <= 0) {

  alert('Quantity must be greater than 0')

  return
}

    const res = await api.post(
  '/inventory/transactions',
  {
    item_id: item.id,

    transaction_type:
      'PURCHASE',

    quantity: qtyToAdd,

    last_purchase_cost:
      Number(item.newPrice),

    created_by: 1
  }
)

const data = res.data

setSuccessMessage(
  `${item.name} updated successfully`
)

setTimeout(() => {

  setSuccessMessage('')

}, 2000)

await fetchInventoryItems()

await fetchTodayPurchases()


  } catch (err) {

    console.error(err)
  }
}
  const filteredItems = items.filter((item) => {

  const statusMatch =
    activeFilter === 'all'
      ? true
      : item.status === activeFilter

  const searchMatch =
    item.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase())

  const categoryMatch =
    selectedCategory === 'all'
      ? true
      : item.category === selectedCategory

  return (
    statusMatch &&
    searchMatch &&
    categoryMatch
  )
})

  const redCount = items.filter((item) => item.status === 'red').length
  const orangeCount = items.filter((item) => item.status === 'orange').length
  const greenCount = items.filter((item) => item.status === 'green').length

  const fetchTodayPurchases = async () => {

  try {

const res =
  await api.get('/inventory/purchases/today')

    const data = res.data

    setPurchaseHistory( Array.isArray(data.purchases) ? data.purchases : [] )
    setTodaySpend(data.total_spend) 
    setTotalPurchasedItems( data.total_items )

  } catch (err) {

    console.error(err)
  }
}


  const getDotColor = (status) => {
    if (status === 'red') return 'bg-red-500'
    if (status === 'orange') return 'bg-orange-500'
    return 'bg-green-500'
  }

  const getQtyColor = (status) => {
    if (status === 'red') return 'text-red-500'
    if (status === 'orange') return 'text-orange-500'
    return 'text-green-600'
  }

  return (
    <div className="min-h-screen w-screen bg-neutral-100 md:p-6 overflow-hidden">
      {successMessage && (

        <div className="fixed top-5 right-5 z-50">

          <div className="bg-green-500 text-white px-5 py-3 rounded-2xl shadow-2xl border border-green-400 animate-[fadeIn_.2s_ease]">

            <p className="text-sm font-semibold">
              {successMessage}
            </p>

          </div>

        </div>
      )}
      <div className="w-full">
        <div className="bg-white md:rounded-3xl border border-neutral-200 overflow-hidden shadow-sm min-h-screen flex flex-col">
          <div className="sticky top-0 z-30 bg-white border-b border-neutral-200">
            <div className="flex items-center justify-between gap-3 px-4 py-3 min-h-[64px]">
              <div>
               <div className="flex items-center gap-2">

                <img
                  src="/logo.png"
                  alt="KIOSKKING"
                  className="h-10 w-10 object-contain"
                />

                <h1 className="text-lg sm:text-xl font-bold text-neutral-900 leading-none">
                  KIOSKKING Inventory
                </h1>

              </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">

              <button className="h-12 w-16 rounded-xl bg-blue-500 hover:bg-blue-600 text-white text-[10px] font-medium leading-tight transition">
                Upload
                <br />
                Bill
              </button>
              <button
                onClick={() => setShowPurchasedToday(!showPurchasedToday)}
                className="h-12 w-16 rounded-xl border border-neutral-200 bg-white text-neutral-700 text-[10px] font-medium leading-tight hover:bg-neutral-50 transition"
              >
                Purchased
                <br />
                Today
              </button>

              {user && (

                <div className="relative">

                  <button
                    onClick={() =>
                      setShowLogin(!showLogin)
                    }
                    className={`flex h-10 w-10 items-center justify-center rounded-xl text-white ${
                      navigator.onLine
                        ? 'bg-green-500'
                        : 'bg-gray-500'
                    }`}
                  >
                    👤
                  </button>

                  {showLogin && (

                    <div className="absolute right-0 top-12 z-50 w-64 rounded-2xl bg-white p-4 shadow-2xl border">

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

                      <div className="sticky top-[64px] z-20 bg-white px-4 py-2 border-b border-neutral-200">
                        <div className="grid grid-cols-4 gap-2">
                          {[
                            { key: 'all', label: 'All Items', count: items.length, active: 'bg-indigo-500 text-white border-indigo-500' },
                            { key: 'red', label: 'Critical', count: redCount, active: 'bg-red-500 text-white border-red-500' },
                            { key: 'orange', label: 'Low Stock', count: orangeCount, active: 'bg-orange-500 text-white border-orange-500' },
                            { key: 'green', label: 'Healthy', count: greenCount, active: 'bg-green-600 text-white border-green-600' }
                          ].map((filter) => (
                            <button
                              key={filter.key}
                              onClick={() => setActiveFilter(filter.key)}
                              className={`min-w-0 rounded-lg px-2.5 py-2 text-left border transition-all duration-200 ${
                                activeFilter === filter.key
                                  ? filter.active
                                  : 'bg-white border-neutral-200 hover:border-neutral-400'
                              }`}
                            >
                              <p className="text-[9px] sm:text-[10px] opacity-70 truncate tracking-wide">
                                {filter.label}
                              </p>

                              <h3 className="text-base sm:text-lg font-bold mt-0.5 leading-none">
                                {filter.count}
                              </h3>
                            </button>
                          ))}
                        </div>
                        <input
              type="text"
              placeholder="Search inventory..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm outline-none focus:border-indigo-400"
            />
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {showPurchasedToday && (
              <div className="mb-4 rounded-3xl border border-neutral-200 bg-neutral-50 overflow-hidden">
                <div className="p-5 border-b border-neutral-200 flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-neutral-900">
                      Purchased Today
                    </h2>

                    <p className="text-sm text-neutral-500 mt-1">
                      Total spend and today's stock entries.
                    </p>
                  </div>

                  <button
                    onClick={() => setShowPurchasedToday(false)}
                    className="px-4 py-2 rounded-xl border border-neutral-200 bg-white text-sm font-medium hover:bg-neutral-100 transition"
                  >
                    Close
                  </button>
                </div>

                <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3 border-b border-neutral-200">
                  <div className="rounded-2xl bg-white border border-neutral-200 p-4">
                    <p className="text-xs text-neutral-500 uppercase tracking-wide">
                      Total Spend
                    </p>

                    <h3 className="text-3xl font-bold text-neutral-900 mt-2">
                      ₹{todaySpend}
                    </h3>
                  </div>

                  <div className="rounded-2xl bg-white border border-neutral-200 p-4">
                    <p className="text-xs text-neutral-500 uppercase tracking-wide">
                      Total Purchased Qty
                    </p>

                    <h3 className="text-3xl font-bold text-neutral-900 mt-2">
                      {totalPurchasedItems}
                    </h3>
                  </div>
                </div>
                 <div className="divide-y divide-neutral-200">

            {(purchaseHistory || []).map((purchase) => (

                <div
                key={purchase.id}
                className="p-4 flex items-center justify-between bg-white"
                >

                <div>
                    <h3 className="text-sm font-semibold text-neutral-900">
                    {purchase.item_name}
                    </h3>

                    <p className="text-xs text-neutral-500 mt-1">
                    Qty: {purchase.quantity} {purchase.unit}
                    </p>
                </div>

                <div className="text-right">
                    <p className="text-sm font-bold text-neutral-900">
                    ₹{purchase.total_amount}
                    </p>

                    <p className="text-xs text-neutral-500 mt-1">
                    ₹{purchase.last_purchase_cost}/{purchase.unit}
                    </p>
                </div>
                </div>
            ))}

            </div>
              </div>
            )}
                        
           

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-neutral-200 bg-white px-4 py-4 hover:shadow-sm transition"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <div
                        className={`w-3 h-3 mt-1 rounded-full flex-shrink-0 ${getDotColor(item.status)}`}
                      />

                      <div className="min-w-0 flex-1">
                        <h3 className="text-base font-semibold text-neutral-900 truncate">
                          {item.name}
                        </h3>

                        <div className="flex items-center gap-3 mt-1 text-xs text-neutral-500 flex-wrap">
                          <span>₹{item.buyPrice}</span>
                          <span>{item.unit}</span>
                          <span>{item.expiry}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <p className="text-[10px] text-neutral-400 uppercase tracking-wider">
                        Available Qty
                      </p>

                      <h2
                        className={`text-2xl font-bold mt-1 ${getQtyColor(item.status)}`}
                      >
                        {item.qty}
                      </h2>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-5 gap-2">
                    <div>
                      <label className="text-[10px] text-neutral-400 uppercase tracking-wider block mb-1">
                        Qty
                      </label>

                      <input
                        type="number"
                        min="0"
                        inputMode="numeric"
                        value={item.addQty}
                        onChange={(e) => updateField(item.id, 'addQty', e.target.value)}
                        placeholder="0"
                        className="w-full rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs outline-none focus:border-indigo-400"
                        />
                    </div>

                    <div>
                      <label className="text-[10px] text-neutral-400 uppercase tracking-wider block mb-1">
                        Total
                      </label>

                      <input
                        type="number"
                        min="0"
                        inputMode="decimal"
                        value={item.newPrice}
                        onChange={(e) => updateField(item.id, 'newPrice', e.target.value)}
                        placeholder="Total ₹"
                        className="w-full rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs outline-none focus:border-indigo-400"
                      />
                    </div>

                    <div className="col-span-3">
                      <label className="text-[10px] text-neutral-400 uppercase tracking-wider block mb-1">
                        Expiry
                      </label>

                      <input
                        type="date"
                        value={item.newExpiry}
                        onChange={(e) => updateField(item.id, 'newExpiry', e.target.value)}
                        className="w-full rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs outline-none focus:border-indigo-400"
                        />
                    </div>
                  </div>

                  <button
                    onClick={() => handleUpdateStock(item.id)}
                    className="w-full mt-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white py-2.5 text-sm font-medium hover:opacity-90 transition"
                  >
                    Update Stock
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}


