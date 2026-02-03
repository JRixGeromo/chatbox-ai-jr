import { getFirestore, collection, query, where, getDocs } from 'firebase/firestore'
import { initFirebase } from '../../lib/firebase'

export async function GetCredits(email: any) {
  initFirebase()
  const db = getFirestore()
  try {
    const docRef = collection(db, 'credits')
    const q = query(docRef, where('account_email', '==', email))
    const docsSnap = await getDocs(q)
    let credits: any = []
    docsSnap.forEach((doc) => {
      const d = { ...doc.data(), id: doc.id }
      credits.push([d])
    })
    console.log()

    // Sum all the "price" values from the data array
    const totalPrice = credits.reduce((acc: any, currentArray: any) => {
      const arrayPrice = currentArray.reduce((arrayAcc: any, item: any) => {
        return arrayAcc + parseFloat(item.plan.price || '0') // Handle null or empty values
      }, 0)
      return acc + arrayPrice
    }, 0)

    // Sum all the "credits" values from the data array, handling null or empty values
    const totalCredits = credits.reduce((acc: any, currentArray: any) => {
      const arrayCredits = currentArray.reduce((arrayAcc: any, item: any) => {
        return arrayAcc + (item.plan.promoCodeCredit ? parseFloat(item.plan.promoCodeCredit) : 0)
      }, 0)
      return acc + arrayCredits
    }, 0)

    // Count the occurrences of each promoCode
    const promoCodeCounts: Record<string, number> = {}
    credits.forEach((dataArray: any) => {
      dataArray.forEach((item: any) => {
        const promoCode = item.plan?.promoCode
        if (promoCode) {
          promoCodeCounts[promoCode] = (promoCodeCounts[promoCode] || 0) + 1
        }
      })
    })

    // Create an array of promoCode objects in the specified format
    const promoCodesArray = Object.entries(promoCodeCounts).map(([promoCode, count]) => ({
      promoCode,
      qty: count,
    }))

    // Log the result in the specified format
    const data = {
      credits,
      promoCodes: promoCodesArray,
      totalPrice,
      totalCredits,
    }
    return data
  } catch (e) {
    // error here
    const data = {
      credits: [],
      promoCodes: [],
      totalPrice: null,
      totalCredits: null,
    }
    return []
  }
}
