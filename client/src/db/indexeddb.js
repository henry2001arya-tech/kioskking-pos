
import Dexie from 'dexie'

export const db=new Dexie('kioskking_offline')

db.version(1).stores({
 products:'++id,name,category',
 orders:'++id,localId,date,synced'
})
