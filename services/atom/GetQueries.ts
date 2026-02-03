import { getFirestore, collection, query, where, getDocs } from 'firebase/firestore'
import { initFirebase } from '../../lib/firebase'

export async function GetQueries(email: any) {
  initFirebase()
  const db = getFirestore()
  try {
    const docRef = collection(db, 'queries')
    const q = query(docRef, where('account_email', '==', email))
    const docsSnap = await getDocs(q)
    let queries: any = []
    docsSnap.forEach((doc) => {
      const d = { ...doc.data(), id: doc.id }
      queries.push([d])
    })
    return queries
  } catch (e) {
    // error here
    return []
  }
}
