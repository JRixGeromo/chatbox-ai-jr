import { getFirestore, collection, addDoc } from 'firebase/firestore'
import { initFirebase } from '../../lib/firebase'

export async function UpsertQuery(upsertData: any) {
  initFirebase()
  const db = getFirestore()

  const { user, count, prompt, requestData } = upsertData

  try {
    const toSave = {
      doc_id: 'query',
      account_email: user.account_email,
      count,
      prompt,
      requestData,
      time_stamp: new Date().getTime(),
    }
    console.log('toSave >> From LLM Retrieval', toSave)
    await addDoc(collection(db, 'queries'), toSave)
    return true
  } catch (e) {
    console.log('error', e)
    return null
  }
}
