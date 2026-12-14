
import { db } from '../db/indexeddb'

const API =
  import.meta.env.DEV
    ? `http://${window.location.hostname}:4000`
    : import.meta.env.VITE_API_URL
    
export async function syncOrders(){

 const pending=await db.orders.where('synced').equals(0).toArray()

 for(const order of pending){

  try{

   await fetch(`${API}/orders`,{
    method:'POST',
    headers:{
      'Content-Type':'application/json'
    },
    body: JSON.stringify({

  localId: order.localId,

  items: order.items.map(item => ({
    menu_item_id: item.id,
    qty: item.qty
  })),

  payment: order.payment,

  storeId: 1,

  terminalId: 1,

  userId: 1
})
   })

   await db.orders.update(order.id,{
    synced:1
   })

  }catch(err){
   console.log('sync pending')
  }
 }
}

window.addEventListener('online',syncOrders)
