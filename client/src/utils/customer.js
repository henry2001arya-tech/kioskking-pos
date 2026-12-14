export function getCustomerUID(){

  let uid =
    localStorage.getItem(
      'customer_uid'
    )

  if(!uid){

    if(
      window.crypto &&
      crypto.randomUUID
    ){

      uid = crypto.randomUUID()

    }else{

      uid =

        Date.now().toString(36) +

        Math.random()
          .toString(36)
          .substring(2)
    }

    localStorage.setItem(
      'customer_uid',
      uid
    )
  }

  return uid
}