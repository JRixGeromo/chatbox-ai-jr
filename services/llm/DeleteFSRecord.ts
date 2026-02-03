import { getFirestore, deleteDoc, doc } from 'firebase/firestore'
import { initFirebase } from '../../lib/firebase'

export async function DeleteFSRecord(docId: any, thisDoc: any, action: any) {
  initFirebase()
  const db = getFirestore()
  try {
    if (action === 'space-only') {
      await deleteDoc(doc(db, thisDoc, docId))
    } else if (action === 'lookup-only') {
      await deleteDoc(doc(db, thisDoc, docId))
    }

    return true
  } catch (e) {
    console.log('error', e)
    return null
  }
}
