import { getFirestore, collection, query, where, getDocs } from 'firebase/firestore'
import { initFirebase } from '../../lib/firebase'

export async function GetDocuments(space: any, email: any, status: any) {
  initFirebase()
  const db = getFirestore()
  try {
    const docRef = collection(db, 'spaces')
    let q = null
    if (status === 'presigned') {
      q = query(docRef, where('status', '==', 'presigned'))
    } else {
      q = query(
        docRef,
        where('space', '==', space),
        where('account_email', '==', email),
        where('status', '==', 'ingested'),
      )
    }
    const querySnapshot = await getDocs(q)
    let docsData: any = []
    querySnapshot.forEach((doc) => {
      const d = { ...doc.data(), id: doc.id }
      docsData.push([d])
    })
    return docsData
  } catch (e) {
    // error here
    return []
  }
}
