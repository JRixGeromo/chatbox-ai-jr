import { getFirestore, collection, query, where, getDocs } from 'firebase/firestore'
import { initFirebase } from '../../lib/firebase'

export async function GetSpacesLookup(email: any) {
  initFirebase()
  const db = getFirestore()
  try {
    const docRef = collection(db, 'spaces-lookup')
    const q = query(docRef, where('account_email', '==', email))
    const querySnapshot = await getDocs(q)

    console.log('querySnapshot', querySnapshot)
    let spacesLookup: any = []
    querySnapshot.forEach((doc) => {
      const d = { ...doc.data(), id: doc.id }
      spacesLookup.push([d])
    })
    return spacesLookup
  } catch (e) {
    // error here
    return []
  }
}
