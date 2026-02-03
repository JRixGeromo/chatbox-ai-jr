import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { setIsLoadingUtils } from '../store/utilsSlice'
import { getAuth } from 'firebase/auth'
import { IRootState } from '../store'
import { useRouter } from 'next/router'
import Confirmation from '@/components/elements/Confirmation'
import {
  getFirestore,
  collection,
  query,
  where,
  getDocs,
  doc,
  writeBatch,
  deleteDoc,
} from 'firebase/firestore'
import { initFirebase } from '../lib/firebase'
import BoxNoShadowLayout from '../components/elements/BoxNoShadow'
import Link from 'next/link'

import { setPageTitle } from '../store/configSlice'
import Swal from 'sweetalert2'
import Loader from '../components/elements/Loader'
import Icons from '../components/elements/Icons'
import { GetDocuments } from '../services/atom/GetDocuments'
import { RunIngestion } from '../services/atom/RunIngestion'
import { UpsertSpace } from '../services/atom/UpsertSpace'
import { DeleteVector } from '../services/atom/DeleteVector'
import { DeleteFSRecord } from '../services/atom/DeleteFSRecord'

interface Record {
  id: string
  name: string
}

const PresignedURLFiles = () => {
  initFirebase()
  const db = getFirestore()
  const router = useRouter()
  const [urlParamDocsList, setUrlParamDocsList] = useState<any>('') // New state for delete trigger
  const dispatch = useDispatch()
  const [isMounted, setIsMounted] = useState(false)
  const [spaceUpper, setSpaceUpper] = useState(null)
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')
  const [records, setRecords] = useState<Record[]>([])
  const [selectedRecords, setSelectedRecords] = useState<string[]>([])
  const [selectAll, setSelectAll] = useState<boolean>(false)
  const [deleteTrigger, setDeleteTrigger] = useState<boolean>(false) // New state for delete trigger
  const [searchTerm, setSearchTerm] = useState('')
  const [filteredData, setFilteredData] = useState<Record[]>([])

  useEffect(() => {
    dispatch(setPageTitle('Presigned URL Documents List'))
  })

  const appUser: any = useSelector((state: IRootState) => state.userSlice.appUser)
  let utilIsLoading: any = useSelector((state: IRootState) => state.utilsSlice.utilIsLoading)
  const isRtl =
    useSelector((state: IRootState) => state.themeConfig.rtlClass) === 'rtl' ? true : false

  /////////////////////////////////
  // check auth block
  // we will use this as good way to persist authentication data

  const auth = getAuth()

  useEffect(() => {
    setIsMounted(true)
  }, [])
  useEffect(() => {
    if (isMounted) {
      if (appUser === null) {
        setRecords([])
      }
    }
  }, [isMounted])

  // endof: check auth block
  /////////////////////////////////

  const handleCheckboxChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const recordId = event.target.value
    setSelectedRecords((prevSelected) => {
      if (prevSelected.includes(recordId)) {
        return prevSelected.filter((id) => id !== recordId)
      } else {
        return [...prevSelected, recordId]
      }
    })
  }

  // Fetch records from Firebase
  const fetchRecords = async (email: any, space: any) => {
    dispatch(setIsLoadingUtils(true))
    const docsData = await GetDocuments(space, email, 'presigned')
    console.log('docsData', docsData)
    setRecords(docsData)
    setFilteredData(docsData)
    dispatch(setIsLoadingUtils(false))
  }

  const handleDeleteConfirm = async (
    type: any,
    doc_path: string = '',
    filename: string = '',
    email: string = '',
    space: string = '',
    recordId: string = '',
  ) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete!',
      cancelButtonText: 'No, cancel!',
    })

    if (result.isConfirmed) {
      if (type === 'all') {
        handleDeleteSelected()
      } else {
        handleDeleteSingle(doc_path, filename, email, space, recordId)
      }
    } else if (result.isDismissed) {
    }
  }

  const handleSelectAllChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSelectAll(event.target.checked)
  }

  const handleDeleteSelected = async () => {
    const batch = writeBatch(db)
    dispatch(setIsLoadingUtils(true))
    let max = selectedRecords.length
    for (let i = 0; i < max; i++) {
      let newRec: any = records.filter(function (el: any) {
        return el[0].id === selectedRecords[i]
      })
      await DeleteVector(
        newRec[0][0].filename,
        newRec[0][0].account_email,
        newRec[0][0].space,
        'document',
      )
      batch.delete(doc(db, 'spaces', newRec[0][0].id))
    }
    try {
      await batch.commit()
      setSelectedRecords([])
      setDeleteTrigger((prev) => !prev) // Toggle delete trigger to refresh the list
      // dispatch(setIsLoadingUtils(false))
    } catch (error) {
      console.error('Error deleting records:', error)
    }
  }

  const handleDeleteSingle = async (
    doc_path: string,
    filename: string,
    email: string,
    space: string,
    recordId: string,
  ) => {
    // Delete a single record from Firebase
    try {
      dispatch(setIsLoadingUtils(true))
      await DeleteVector(filename, email, space, 'document')
      // await deleteDoc(doc(db, 'spaces', recordId))
      await DeleteFSRecord(recordId, 'spaces', 'space-only')
      setSelectedRecords([])
      setDeleteTrigger((prev) => !prev) // Toggle delete trigger to refresh the list
      // dispatch(setIsLoadingUtils(false))
    } catch (error) {
      console.error('Error deleting record:', error)
    }
  }

  const handleIngest = async (
    doc_path: any,
    filename: any,
    account_email: any,
    space: any,
    space_raw: any,
    id: any,
  ) => {
    dispatch(setIsLoadingUtils(true))
    const ingestResult: any = await RunIngestion(space, account_email, doc_path)
    if (ingestResult) {
      const sourceData = {
        saved_time_stamp: new Date().getTime(),
        account_email: account_email,
        space_raw: space_raw,
        doc_path: doc_path,
        filename: filename,
        id: id,
        total_words: ingestResult.total_words,
        status: 'ingested',
      }

      // const upsertResult = await UpsertSpace(
      //   account_email,
      //   space_raw,
      //   doc_path,
      //   filename,
      //   id,
      //   'from-presigned',
      //   ingestResult.total_words,
      // )

      const upsertResult = await UpsertSpace(sourceData, 'update') // existing space for update
      dispatch(setIsLoadingUtils(false))
      if (upsertResult) {
        Confirmation('success', 'Ingestion successful!')
        fetchRecords(null, null)
      } else {
        Confirmation('error', 'Error during space update!')
      }
    } else {
      dispatch(setIsLoadingUtils(false))
      Confirmation('error', 'Ingestion failed!')
    }
  }

  const handleSort = () => {
    const sortedRecords = [...records].sort((a: any, b: any) => {
      const nameA = a[0].filename.toLowerCase()
      const nameB = b[0].filename.toLowerCase()
      return sortOrder === 'asc' ? nameA.localeCompare(nameB) : nameB.localeCompare(nameA)
    })
    setRecords(sortedRecords)
    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
  }

  useEffect(() => {
    // Update selected records when selectAll state changes
    if (selectAll) {
      setSelectedRecords(records.map((data: any) => data[0].id))
    } else {
      setSelectedRecords([])
    }
  }, [selectAll, records])

  useEffect(() => {
    if (appUser) {
      if (appUser?.account_email) {
        fetchRecords(null, null)
      }
    }
  }, [deleteTrigger, appUser]) // Fetch records whenever deleteTrigger changes

  useEffect(() => {
    const filteredResults: any = records.filter((item) => {
      let filtered: any = item
      if (filtered[0].doc_path) {
        return filtered[0].doc_path.toLowerCase().includes(searchTerm.toLowerCase())
      } else {
        return false
      }
    })
    setFilteredData(filteredResults)
    // setFilteredData(records);
  }, [searchTerm])

  return (
    <>
      {utilIsLoading && <Loader />}
      <div style={{ margin: 'auto', maxWidth: '1200px' }}>
        <h3 className='text-[#000000] mb-5 text-3xl font-bold'>{spaceUpper} Presigned URL Files</h3>
        {records && appUser ? (
          <>
            <BoxNoShadowLayout>
              <div className='table-responsive mb-5'>
                <div className='grid grid-cols-5 gap-2'>
                  <div className=' mb-2'>
                    <input
                      className='form-input'
                      type='text'
                      placeholder='Search...'
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  {/* {appUser?.user_type === 'admin' ? (
                    <div>
                      <ul className='flex gap-2 ml-0 mt-1'>
                        <li>
                          <button
                            type='button'
                            onClick={() => {
                              handleDeleteConfirm('all')
                            }}
                            disabled={selectedRecords.length === 0}
                          >
                            <Icons i={'24|delete-all'} />
                          </button>
                        </li>
                      </ul>
                    </div>
                  ) : null} */}
                </div>
                <table>
                  <thead>
                    <tr>
                      {appUser?.user_type === 'admin' ? (
                        <th>
                          <input
                            type='checkbox'
                            className='form-checkbox'
                            checked={selectAll}
                            onChange={handleSelectAllChange}
                          />
                        </th>
                      ) : null}
                      <th>
                        Document
                        <span>
                          <button
                            className='ml-5 h-8 w-8 place-content-center rounded-md bg-warning-light text-base text-warning dark:bg-warning dark:text-warning-light'
                            onClick={handleSort}
                          >
                            {' '}
                            {sortOrder === 'asc' ? '↑' : '↓'}
                          </button>
                        </span>
                      </th>
                      <th>Space</th>
                      <th>Upload Date</th>
                      <th>Status</th>
                      {appUser?.user_type === 'admin' ? (
                        <th className='!text-center'>Action</th>
                      ) : null}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredData.map((data: any) => {
                      let dt: any = new Date(data[0].saved_time_stamp)
                      dt = dt.toDateString()
                      if (!data[0].doc_path) {
                        return
                      }
                      //let f = data[0].doc_path.split('/')[1]
                      let f = data[0].doc_path
                      return (
                        <tr key={data[0].id}>
                          {appUser?.user_type === 'admin' ? (
                            <td>
                              <input
                                className='form-checkbox'
                                type='checkbox'
                                value={data[0].id}
                                checked={selectedRecords.includes(data[0].id)}
                                onChange={handleCheckboxChange}
                              />
                            </td>
                          ) : null}
                          <td>
                            <div className='whitespace-nowrap'>
                              {f}
                              <span
                                style={{
                                  position: 'absolute',
                                  marginLeft: 15,
                                  paddingBottom: 15,
                                }}
                              >
                                {/* <button
                                  type='button'
                                  onClick={() => {
                                    handleDownload(data[0].doc_path)
                                  }}
                                >
                                  <Icons i={'24|open-page'} />
                                </button> */}
                              </span>
                            </div>
                          </td>
                          <td>{data[0].space}</td>
                          <td>{dt}</td>
                          <td>{data[0].status}</td>
                          <td className='text-center'>
                            <ul className='flex items-center justify-center gap-2'>
                              <li>
                                <button
                                  className='w-[70px] btn h-6 mb-1'
                                  onClick={() => {
                                    handleIngest(
                                      data[0].doc_path,
                                      data[0].filename,
                                      data[0].account_email,
                                      data[0].space,
                                      data[0].space_raw,
                                      data[0].id,
                                    )
                                  }}
                                >
                                  {/* <Icons i={'24|update'} /> */}
                                  <span className=''>&nbsp;Ingest</span>
                                </button>
                              </li>
                              {appUser?.user_type === 'admin' ? (
                                <li>
                                  <button
                                    type='button'
                                    onClick={() => {
                                      handleDeleteConfirm(
                                        'single',
                                        data[0].doc_path,
                                        data[0].filename,
                                        data[0].account_email,
                                        data[0].space,
                                        data[0].id,
                                      )
                                    }}
                                  >
                                    <Icons i={'24|delete'} />
                                  </button>
                                </li>
                              ) : null}
                            </ul>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </BoxNoShadowLayout>
          </>
        ) : (
          <h3 className='mb-2 text-2xl m-2'></h3>
        )}
      </div>
    </>
  )
}

export default PresignedURLFiles
