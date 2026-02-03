import { useState, useEffect } from 'react'
import {
  getFirestore,
  collection,
  addDoc,
  query,
  where,
  getDocs,
  deleteDoc,
  doc,
  setDoc,
  updateDoc,
  orderBy,
  Timestamp,
  writeBatch,
} from 'firebase/firestore'
import { initFirebase } from '../lib/firebase'
import BlankLayout from '@/components/layouts/BlankLayout'

interface Record {
  id: string
  name: string
}

const RecordList = () => {
  const [records, setRecords] = useState<Record[]>([])
  const [selectedRecords, setSelectedRecords] = useState<string[]>([])

  const process = async () => {
    // const response = await fetch('/api/ManagePineconeDataB', {
    const response = await fetch('/api/ManagePineconeData', {
      method: 'POST',
      body: JSON.stringify({}),
    })
      .then((res) => {
        if (!res.ok) {
          res.text().then((err) => {
            console.log(err)
          })
        } else {
          res.json().then((data) => {
            console.log('API response data', data)
          })
        }
      })
      .catch((err) => console.error(err))
  }

  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    if (isMounted) {
      process()
    }
  }, [isMounted])

  return <div></div>
}

RecordList.getLayout = (page: any) => {
  return <BlankLayout>{page}</BlankLayout>
}
export default RecordList
