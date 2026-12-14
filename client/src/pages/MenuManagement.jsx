import React,{
  useEffect,
  useState
} from 'react'

import api from '../api'

export default function MenuManagement(){

  const [products,setProducts] =
    useState([])

  const [loading,setLoading] =
    useState(true)
  const [search,setSearch] =
    useState('')
  const [showEdit,setShowEdit] =
    useState(false)
  const [showAdd,setShowAdd] =
    useState(false)
  
  const [newItem,setNewItem] =
    useState({
      item_code:'',
      name:'',
      price:'',
      category_id:'',
      tax_percent:0,
      is_available:true,
      is_archived:false
    })
  const [selectedItem,setSelectedItem] =
    useState(null)
  const [categories,setCategories] =
    useState([])
  async function loadMenu(){

    try{
  
      const response =
        await api.get('/admin/menu')
  
      setProducts(
        response.data
      )
  
    }catch(err){
  
      console.error(err)
  
    }finally{
  
      setLoading(false)
  
    }
  
  }
  async function loadCategories(){

    try{
  
      const response =
        await api.get('/categories')
  
      setCategories(
        response.data
      )
  
    }catch(err){
  
      console.error(err)
  
    }
  
  }
  async function saveItem(){

    try{
  
      await api.put(
  
        `/admin/menu/${selectedItem.id}`,
  
        {
          name:
            selectedItem.name,
  
          price:
            selectedItem.price,
  
          category_id:
            selectedItem.category_id,
  
          tax_percent:
            selectedItem.tax_percent,
  
          is_available:
            selectedItem.is_available,

          is_archived:
            selectedItem.is_archived
        }
  
      )
  
      await loadMenu()
  
      setShowEdit(false)
  
    }catch(err){
  
      console.error(err)
  
      alert(
        'Failed To Save'
      )
  
    }
  
  }
  async function createItem(){

    if(!newItem.item_code){
      alert('Item Code Required')
      return
    }
  
    if(!newItem.name){
      alert('Item Name Required')
      return
    }
  
    if(!newItem.price){
      alert('Price Required')
      return
    }
  
    if(!newItem.category_id){
      alert('Category Required')
      return
    }
  
    try {
  
      const response = await api.post(
        '/admin/menu',
        {
          category_id: newItem.category_id,
          item_code: newItem.item_code,
          name: newItem.name,
          price: Number(newItem.price),
          tax_percent: Number(newItem.tax_percent),
          is_available: newItem.is_available,
          is_archived: newItem.is_archived
        }
      )
  
      console.log('CREATED', response.data)
  
      alert('Item Created')
  
      await loadMenu()
  
      setShowAdd(false)
  
    } catch(err) {
  
      console.error(err)
  
      alert(
        err?.response?.data?.error ||
        'Failed To Create Item'
      )
  
    }
  
  }
  async function deleteItem(id){

    const confirmDelete = window.confirm(
      'Are you sure you want to delete this item?'
    )
  
    if(!confirmDelete){
      return
    }
  
    try{
  
      await api.delete(
        `/admin/menu/${id}`
      )
  
      await loadMenu()
  
      setShowEdit(false)
  
      alert('Item Deleted')
  
    }catch(err){
  
      console.error(err)
  
      alert('Failed To Delete')
  
    }
  
  }
  async function refreshAllScreens(){

    try {
  
      await api.post(
        '/admin/refresh-menu'
      )
  
      alert(
        'Customer and POS screens refreshed'
      )
  
    } catch(err) {
  
      console.error(err)
  
      alert(
        'Failed to refresh screens'
      )
  
    }
  
  }
  useEffect(()=>{

    loadMenu()
    loadCategories()

  },[])
  const filteredProducts =
  products.filter(product =>
    product.name
      ?.toLowerCase()
      .includes(
        search.toLowerCase()
      )
  )

    return (

      <div className="min-h-screen bg-zinc-950 text-white">
      
        {/* Header */}
      
        <div className="sticky top-0 z-20 bg-zinc-950 p-4 border-b border-zinc-800">
      
          <h1 className="text-3xl font-black">
            🍔 Menu Management
          </h1>
      
          <p className="mt-1 text-zinc-400 text-sm">
            Manage menu items, prices & availability
          </p>
      
          {/* Search */}
      
          <input
              type="text"
              value={search}
              onChange={(e)=>
                setSearch(e.target.value)
              }
              placeholder="🔍 Search Menu"
              className="
                mt-4
                w-full
                rounded-2xl
                bg-zinc-900
                p-3
                outline-none
                border
                border-zinc-800
              "
            />
            <button
              onClick={refreshAllScreens}
              className="
                mt-3
                w-full
                rounded-2xl
                bg-green-600
                py-3
                font-bold
                text-white
              "
            >
              🔄 Refresh Customer & POS Screens
            </button>
      
        </div>
      
        {/* Summary */}

        <div className="grid grid-cols-3 gap-3 p-4">

          <div className="rounded-2xl bg-zinc-900 p-4">

            <p className="text-zinc-400 text-sm">
              Total
            </p>

            <h2 className="text-2xl font-black">
              {products.length}
            </h2>

          </div>

          <div className="rounded-2xl bg-zinc-900 p-4">

            <p className="text-zinc-400 text-sm">
              Available
            </p>

            <h2 className="text-2xl font-black text-green-500">
              {
                products.filter(
                  p => p.is_available
                ).length
              }
            </h2>

          </div>

          <div className="rounded-2xl bg-zinc-900 p-4">

            <p className="text-zinc-400 text-sm">
              Out
            </p>

            <h2 className="text-2xl font-black text-red-500">
              {
                products.filter(
                  p => !p.is_available
                ).length
              }
            </h2>

          </div>

        </div>
      
       {/* Products */}

        <div className="space-y-3 px-4 pb-28">

        {loading ? (

          <div className="rounded-3xl bg-zinc-900 p-8 text-center">

            <p className="text-zinc-400">
              Loading menu...
            </p>

          </div>

        ) : filteredProducts.length === 0 ? (

          <div className="rounded-3xl bg-zinc-900 p-8 text-center">

            <p className="text-zinc-400">
              No menu items found
            </p>

          </div>

        ) : (

          filteredProducts.map(product => (

            <div
              key={product.id}
              className="
                rounded-3xl
                bg-zinc-900
                p-4
              "
            >

              <h2 className="text-xl font-bold">
                {product.name}
              </h2>

              <p className="mt-1 text-sm text-zinc-400">
                {product.category_name}
              </p>

              <div className="mt-2 flex items-center gap-2">

                <p className="text-2xl font-black text-orange-500">
                  ₹{product.price}
                </p>

                <span className="text-sm font-bold">

                {product.is_archived
                  ? '📦 Archived'
                  : product.is_available
                    ? '🟢 Available'
                    : '🔴 Out Of Stock'}

              </span>

              </div>

              <div className="mt-4">

              <button
                onClick={() => {

                  setSelectedItem(product)

                  setShowEdit(true)

                }}
                className="
                  w-full
                  rounded-xl
                  bg-blue-600
                  py-3
                  text-sm
                  font-bold
                "
              >
               
                ✏️ Edit
              </button>

              </div>

            </div>

          ))

        )}

        </div>
        
        {showEdit && selectedItem && (

        <div
          className="
            fixed
            inset-0
            z-50
            bg-black/70
            flex
            items-end
            md:items-center
            justify-center
          "
        >

          <div
            className="
            w-full
            max-w-lg
            rounded-t-3xl
            bg-zinc-900
            p-5
            max-h-[90vh]
            overflow-y-auto
          "
          >

            <h2 className="text-2xl font-bold mb-4">
              Edit Item
            </h2>
            <p className="mb-4 text-sm text-zinc-400">
              Update menu item details
            </p>
            <p className="mb-2 text-sm text-zinc-400">
              Status
            </p>

            <select
              value={
                selectedItem.is_archived
                  ? 'archived'
                  : selectedItem.is_available
                    ? 'available'
                    : 'out_of_stock'
              }
              onChange={(e) => {

                const value = e.target.value

                setSelectedItem({
                  ...selectedItem,

                  is_archived:
                    value === 'archived',

                  is_available:
                    value === 'available'
                })
              }}
              className="
                mb-4
                w-full
                rounded-2xl
                bg-zinc-800
                p-4
                text-white
              "
            >
              <option value="available">
                🟢 Available
              </option>

              <option value="out_of_stock">
                🔴 Out Of Stock
              </option>

              <option value="archived">
                📦 Archived
              </option>

            </select>
            <p className="mb-2 text-sm text-zinc-400">
              Item Name
            </p>

            <input
              value={selectedItem.name}
              onChange={(e)=>
                setSelectedItem({
                  ...selectedItem,
                  name:e.target.value
                })
              }
              className="
                mb-4
                w-full
                rounded-2xl
                bg-zinc-800
                p-4
              "
            />

            <p className="mb-2 text-sm text-zinc-400">
              Price (₹)
            </p>

            <input
              type="number"
              min="0"
              step="1"
              value={selectedItem.price}
              onChange={(e)=>
                setSelectedItem({
                  ...selectedItem,
                  price:Number(
                    e.target.value
                  )
                })
              }
              className="
                mb-4
                w-full
                rounded-2xl
                bg-zinc-800
                p-4
              "
            />
            <p className="mb-2 text-sm text-zinc-400">
              Category
            </p>
            <select
              value={
                selectedItem.category_id || ''
              }
              onChange={(e)=>
                setSelectedItem({
                  ...selectedItem,
                  category_id:Number(
                    e.target.value
                  )
                })
              }
              className="
                mb-4
                w-full
                rounded-2xl
                bg-zinc-800
                p-4
                text-lg
              "
            >

              <option value="">
                Select Category
              </option>

              {categories.map(category => (

                <option
                  key={category.id}
                  value={category.id}
                >
                  {category.name}
                </option>

              ))}

            </select>
            <p className="mb-2 text-sm text-zinc-400">
                Tax (%)
              </p>

              <input
                type="number"
                min="0"
                max="100"
                step="1"
                value={
                  selectedItem.tax_percent || 0
                }
                onChange={(e)=>
                  setSelectedItem({
                    ...selectedItem,
                    tax_percent:Number(
                      e.target.value
                    )
                  })
                }
                className="
                  mb-4
                  w-full
                  rounded-2xl
                  bg-zinc-800
                  p-4
                "
              /> 
              <div className="grid grid-cols-2 gap-3">

              <button
                onClick={() =>
                  setShowEdit(false)
                }
                className="
                  rounded-2xl
                  bg-zinc-700
                  py-4
                  font-bold
                  text-white
                "
              >
                Cancel
              </button>

              <button
                onClick={saveItem}
                className="
                  rounded-2xl
                  bg-green-600
                  py-4
                  font-bold
                  text-white
                "
              >
                Save Changes
              </button>
              </div>
              <button
                onClick={() =>
                  deleteItem(selectedItem.id)
                }
                className="
                  mt-3
                  w-full
                  rounded-2xl
                  bg-red-600
                  py-4
                  font-bold
                  text-white
                "
              >
                🗑 Delete Item
              </button>

          </div>

        </div>

        )}
        {showAdd && (

        <div
          className="
            fixed
            inset-0
            z-50
            bg-black/70
            flex
            items-end
            justify-center
          "
        >

          <div
            className="
              w-full
              max-w-lg
              rounded-t-3xl
              bg-zinc-900
              p-5
              max-h-[90vh]
              overflow-y-auto
            "
          >

            <h2 className="text-2xl font-bold mb-4">
              Add New Item
            </h2>

            <p className="mb-2 text-sm text-zinc-400">
              Status
            </p>

            <select
              value={
                newItem.is_archived
                  ? 'archived'
                  : newItem.is_available
                    ? 'available'
                    : 'out_of_stock'
              }
              onChange={(e) => {

                const value = e.target.value

                setNewItem({
                  ...newItem,

                  is_archived:
                    value === 'archived',

                  is_available:
                    value === 'available'
                })
              }}
              className="
                mb-4
                w-full
                rounded-2xl
                bg-zinc-800
                p-4
                text-white
              "
            >
              <option value="available">
                🟢 Available
              </option>

              <option value="out_of_stock">
                🔴 Out Of Stock
              </option>

              <option value="archived">
                📦 Archived
              </option>

            </select>

            <p className="mb-2 text-sm text-zinc-400">
              Item Name
            </p>

            <input
              value={newItem.name}
              onChange={(e)=>
                setNewItem({
                  ...newItem,
                  name:e.target.value
                })
              }
              className="
                mb-4
                w-full
                rounded-2xl
                bg-zinc-800
                p-4
              "
            />
            <p className="mb-2 text-sm text-zinc-400">
              Item Code
            </p>

            <input
              value={newItem.item_code}
              onChange={(e)=>
                setNewItem({
                  ...newItem,
                  item_code:e.target.value
                })
              }
              placeholder="VEG_MOMOS"
              className="
                mb-4
                w-full
                rounded-2xl
                bg-zinc-800
                p-4
              "
            />

            <p className="mb-2 text-sm text-zinc-400">
              Price (₹)
            </p>

            <input
              type="number"
              value={newItem.price}
              onChange={(e)=>
                setNewItem({
                  ...newItem,
                  price:e.target.value
                })
              }
              className="
                mb-4
                w-full
                rounded-2xl
                bg-zinc-800
                p-4
              "
            />

            <p className="mb-2 text-sm text-zinc-400">
              Category
            </p>

            <select
              value={newItem.category_id}
              onChange={(e)=>
                setNewItem({
                  ...newItem,
                  category_id:Number(
                    e.target.value
                  )
                })
              }
              className="
                mb-4
                w-full
                rounded-2xl
                bg-zinc-800
                p-4
              "
            >

              <option value="">
                Select Category
              </option>

              {categories.map(category => (

                <option
                  key={category.id}
                  value={category.id}
                >
                  {category.name}
                </option>

              ))}

            </select>

            <p className="mb-2 text-sm text-zinc-400">
              Tax (%)
            </p>

            <input
              type="number"
              value={newItem.tax_percent}
              onChange={(e)=>
                setNewItem({
                  ...newItem,
                  tax_percent:Number(
                    e.target.value
                  )
                })
              }
              className="
                mb-4
                w-full
                rounded-2xl
                bg-zinc-800
                p-4
              "
            />

            <div className="grid grid-cols-2 gap-3">

              <button
                onClick={() =>
                  setShowAdd(false)
                }
                className="
                  rounded-2xl
                  bg-zinc-700
                  py-4
                  font-bold
                "
              >
                Cancel
              </button>

              <button
              onClick={createItem}
              className="
                rounded-2xl
                bg-green-600
                py-4
                font-bold
              "
            >
              Create Item
            </button>
            </div>

          </div>

        </div>

        )}
        {/* Floating Add Button */}
      
        <button
        onClick={() =>
          setShowAdd(true)
        }
        className="
          fixed
          bottom-6
          right-6
          flex
          h-16
          w-16
          items-center
          justify-center
          rounded-full
          bg-orange-500
          text-3xl
          font-bold
          shadow-2xl
        "
      >
        +
      </button>
      </div>
      
      )
}