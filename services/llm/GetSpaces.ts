import { getFirestore, collection, query, where, getDocs } from 'firebase/firestore'
import { initFirebase } from '../../lib/firebase'

export async function GetSpaces(email: any, status: any) {
  initFirebase()
  const db = getFirestore()
  try {
    const docRef = collection(db, 'spaces')
    let q = null
    if (status === 'presigned') {
      q = query(docRef, where('status', '==', 'presigned'))
    } else {
      q = query(docRef, where('account_email', '==', email), where('status', '==', 'ingested'))
    }
    const docsSnap = await getDocs(q)
    let spaces: any = []
    docsSnap.forEach((doc) => {
      const d = { ...doc.data(), id: doc.id }
      spaces.push([d])
    })
    return spaces
  } catch (e) {
    // error here
    return []
  }
}
