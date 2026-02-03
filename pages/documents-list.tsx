import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { setIsLoadingUtils } from '../store/utilsSlice'
import { getAuth } from 'firebase/auth'
import { IRootState } from '../store'
import { useRouter } from 'next/router'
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
import { DeleteVector } from '../services/atom/DeleteVector'
import { DeleteFSRecord } from '../services/atom/DeleteFSRecord'

interface Record {
  id: string
  name: string
}

const DocumentsList = () => {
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
    dispatch(setPageTitle('Documents List'))
  })

  const appUser: any = useSelector((state: IRootState) => state.userSlice.appUser)
  let utilIsLoading: any = useSelector((state: IRootState) => state.utilsSlice.utilIsLoading)
  const isRtl =
    useSelector((state: IRootState) => state.themeConfig.rtlClass) === 'rtl' ? true : false

  useEffect(() => {
    if (router.isReady) {
      setUrlParamDocsList(router.query)
    }
  }, [router.isReady])

  /////////////////////////////////
  // check auth block
  // we will use this as good way to persist authentication data

  const auth = getAuth()

  useEffect(() => {
    setIsMounted(true)
  }, [])
  useEffect(() => {
    if (isMounted) {
      // if (appUser === null) {
      //   router.push('/auth/login')
      // }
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
    const docsData = await GetDocuments(space, email, 'ingested')
    setRecords(docsData)
    setFilteredData(docsData)
    dispatch(setIsLoadingUtils(false))
  }

  const handleConfirm = async (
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
      await deleteExisting(
        newRec[0][0].filename,
        newRec[0][0].account_email,
        newRec[0][0].space,
        newRec[0][0].id,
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
      await deleteExisting(filename, email, space, recordId)
      // await deleteDoc(doc(db, 'spaces', recordId))
      await DeleteFSRecord(recordId, 'spaces', 'space-only')
      setSelectedRecords([])
      setDeleteTrigger((prev) => !prev) // Toggle delete trigger to refresh the list
      // dispatch(setIsLoadingUtils(false))
    } catch (error) {
      console.error('Error deleting record:', error)
    }
  }

  const handleDownload = (filename: any) => {
    fetch(`/api/DownloadFile?filename=${encodeURIComponent(filename)}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error('Error downloading the file.')
        }
        return response.blob()
      })
      .then((blob) => {
        let f = filename.split('/')
        // Create an object URL and trigger the download
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = f[1]
        link.click()
        URL.revokeObjectURL(url)
      })
      .catch((error) => {
        console.error('Error:', error)
      })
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

  const deleteExisting = async (filename: any, email: any, space: any, docId: any) => {
    // do the pinecode deletion
    const deleteResult = await DeleteVector(email, space, filename, 'document') // email is null, we only need space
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
    if (urlParamDocsList.s && appUser?.account_email) {
      fetchRecords(appUser?.account_email, urlParamDocsList.s)
      setSpaceUpper(urlParamDocsList.sr.toUpperCase())
    }
  }, [deleteTrigger, urlParamDocsList, appUser]) // Fetch records whenever deleteTrigger changes

  useEffect(() => {
    const filteredResults: any = records.filter((item) => {
      let filtered: any = item
      return filtered[0].doc_path.toLowerCase().includes(searchTerm.toLowerCase())
    })
    setFilteredData(filteredResults)
    // setFilteredData(records);
  }, [searchTerm])

  return (
    <>
      {utilIsLoading && <Loader />}
      <div>
        <h3 className='text-[#000000] mb-5 text-3xl font-bold'>{spaceUpper} Documents</h3>
        {records ? (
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
                  {appUser?.user_type === 'admin' ? (
                    <div>
                      <ul className='flex gap-2 ml-0 mt-1'>
                        <li>
                          <button
                            type='button'
                            onClick={() => {
                              handleConfirm('all')
                            }}
                            disabled={selectedRecords.length === 0}
                          >
                            <Icons i={'24|delete-all'} tip={'Delete all selected'} />
                          </button>
                        </li>
                      </ul>
                    </div>
                  ) : null}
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
                      <th>Description</th>
                      <th>Tag</th>
                      <th>Import Date</th>
                      <th>Crawl Status</th>
                      <th>Index Status</th>
                      {appUser?.user_type === 'admin' ? (
                        <th className='!text-center'>Action</th>
                      ) : null}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredData.map((data: any) => {
                      let dt: any = new Date(data[0].saved_time_stamp)
                      dt = dt.toDateString()
                      let f = data[0].doc_path.split('/')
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
                            <div className='whitespace-nowrap font-bold'>
                              <p>
                                {f[f.length - 1]}
                                <span
                                  style={{
                                    position: 'absolute',
                                    marginLeft: 15,
                                    paddingBottom: 15,
                                  }}
                                >
                                  <button
                                    type='button'
                                    onClick={() => {
                                      handleDownload(data[0].doc_path)
                                    }}
                                  >
                                    <Icons i={'24|open-page'} />
                                  </button>
                                </span>
                              </p>
                            </div>
                          </td>
                          <td className='font-bold'>
                            <p>{data[0].description}</p>
                          </td>
                          <td className='font-bold'>
                            <p>{data[0].tag}</p>
                          </td>
                          <td className='font-bold'>
                            <p>{dt}</p>
                          </td>
                          <td>
                            <p className='badge bg-success'>ok</p>
                          </td>
                          <td>
                            <p className='badge bg-success'>ok</p>
                          </td>
                          <td className='text-center'>
                            <ul className='flex items-center justify-center gap-2'>
                              <li>
                                <Link
                                  href={{
                                    pathname: '/import-knowledge',
                                    query: {
                                      sr: data[0].space_raw,
                                      s: data[0].space,
                                      f: data[0].filename,
                                      a: 'update',
                                    },
                                  }}
                                >
                                  <button>
                                    <Icons i={'24|update'} />
                                  </button>
                                </Link>
                              </li>
                              {appUser?.user_type === 'admin' ? (
                                <li>
                                  <button
                                    type='button'
                                    onClick={() => {
                                      handleConfirm(
                                        'single',
                                        data[0].doc_path,
                                        data[0].filename,
                                        appUser?.account_email,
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

export default DocumentsList
