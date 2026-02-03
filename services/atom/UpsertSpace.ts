import {
  getFirestore,
  collection,
  addDoc,
  query,
  where,
  getDocs,
  updateDoc,
  doc,
} from 'firebase/firestore'
import { initFirebase } from '../../lib/firebase'

export async function UpsertSpace(sourceData: any, action: string) {
  initFirebase()
  const db = getFirestore()

  const {
    account_email,
    description,
    doc_id,
    doc_path,
    filename,
    filesize,
    saved_time_stamp,
    space,
    space_lookup,
    space_other,
    space_raw,
    status,
    tag,
    total_docs,
    total_words,
  } = sourceData

  try {
    if (action === 'update') {
      const { id } = sourceData

      const toSave = {
        saved_time_stamp,
        doc_path,
        filename,
        total_words,
        total_docs: 1,
        status,
      }

      const toSaveSpaceLookup = {
        account_email,
        name: space_raw,
        space,
        description,
        tag,
      }

      await updateDoc(doc(db, 'spaces', id), toSave) // updateDoc

      // check lookup if exist
      const docRef = collection(db, 'spaces-lookup')
      const q = query(
        docRef,
        where('name', '==', space_raw),
        where('account_email', '==', account_email),
      )
      const querySnapshot = await getDocs(q)

      if (querySnapshot.empty) {
        await addDoc(collection(db, 'spaces-lookup'), toSaveSpaceLookup)
      }
      return true
    } else if (action === 'add') {
      const toSaveSpace = {
        account_email,
        doc_id,
        doc_path,
        filename,
        filesize,
        saved_time_stamp,
        space,
        status,
        total_docs,
        total_words,
      }

      const toSaveSpaceLookup = {
        account_email,
        name: space_raw,
        space,
        description,
        tag,
        space_lookup,
        space_other,
      }

      await addDoc(collection(db, 'spaces'), toSaveSpace) // addDoc

      // check lookup if exist

      const docRef = collection(db, 'spaces-lookup')
      const q = query(
        docRef,
        where('name', '==', space_raw),
        where('account_email', '==', account_email),
      )
      const querySnapshot = await getDocs(q)
      if (querySnapshot.empty) {
        await addDoc(collection(db, 'spaces-lookup'), toSaveSpaceLookup)
      }
      return true
    }
  } catch (e) {
    console.log('error', e)
    return null
  }
}
