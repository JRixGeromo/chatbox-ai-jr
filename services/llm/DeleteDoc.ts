import { getFirestore, deleteDoc, collection, getDocs, doc } from 'firebase/firestore'
import { initFirebase } from '../../lib/firebase'

export async function DeleteDoc(collName: any) {
  initFirebase()
  const db = getFirestore()
  try {
    const db = getFirestore()
    const query = collection(db, collName)
    const querySnapshot = await getDocs(query)
    const batchSize = 25
    let batchCount = 0
    let promises: Promise<void>[] = []

    querySnapshot.forEach((doc) => {
      promises.push(deleteDoc(doc.ref))
      batchCount++

      if (batchCount >= batchSize) {
        // Wait for all deletes to resolve before getting the next batch.
        Promise.all(promises)
        promises = []
        batchCount = 0
      }
    })

    // Delete any remaining documents in the batch.
    if (promises.length > 0) {
      await Promise.all(promises)
    }

    console.log('Collection deleted')

    return true
  } catch (e) {
    console.log('error', e)
    return null
  }
}
