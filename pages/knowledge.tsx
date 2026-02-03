import { DataTable, DataTableSortStatus } from 'mantine-datatable'
import sortBy from 'lodash/sortBy'
import Tippy from '@tippyjs/react'
import 'tippy.js/dist/tippy.css'
import React, { useEffect, useState, Fragment } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { setIsLoadingUtils } from '../store/utilsSlice'
import { IRootState } from '../store'
import { useRouter } from 'next/router'
import { getFirestore, collection, query, where, getDocs, deleteDoc, doc } from 'firebase/firestore'
import { initFirebase } from '../lib/firebase'
import BoxNoShadowLayout from '../components/elements/BoxNoShadow'
import ShadowedBox from '../components/elements/ShadowedBox'
import { Dialog, Transition } from '@headlessui/react'

import Link from 'next/link'
import { setPageTitle } from '../store/configSlice'
import BoxLayout from '../components/elements/Box'
import Swal from 'sweetalert2'
import Loader from '../components/elements/Loader'
import Icons from '../components/elements/Icons'
import Flatpickr from 'react-flatpickr'
import 'flatpickr/dist/flatpickr.css'
import { GetQueries } from '../services/atom/GetQueries'
import { SummariseQueries } from '../services/atom/SummariseQueries'
import { GetSpaces } from '../services/atom/GetSpaces'
import { SummariseSpaces } from '../services/atom/SummariseSpaces'
import { GetSpacesLookup } from '../services/atom/GetSpacesLookup'
import { SpacesLookupKey } from '../services/atom/SpacesLookupKey'
import { DeleteVector } from '../services/atom/DeleteVector'
import { DeleteFSRecord } from '../services/atom/DeleteFSRecord'

const MySpaces = () => {
  initFirebase()
  const db = getFirestore()

  const router = useRouter()
  const dispatch = useDispatch()
  const [pageCategory, setPageCategory] = useState('Consultants')
  const [isMounted, setIsMounted] = useState(false)
  const [localSpaces, setLocalSpaces] = useState<any>(null)
  const [localSpacesLookup, setLocalSpacesLookup] = useState<any>(null)
  const [localQueries, setLocalQueries] = useState<any>(null)
  const [filteredData, setFilteredData] = useState<any[]>([])
  const [rowData, setRowData] = useState<any[]>([])
  const [spacesLookupKey, setSpacesLookupKey] = useState<any>(null)
  const [modalShow, setModalShow] = useState<any>(false)
  const [awsDocuments, setAwsDocuments] = useState<any>([])
  const [selectedSpace, setSelectedSpace] = useState<any>(null)

  const appUser: any = useSelector((state: IRootState) => state.userSlice.appUser)
  let utilIsLoading: any = useSelector((state: IRootState) => state.utilsSlice.utilIsLoading)
  const isRtl =
    useSelector((state: IRootState) => state.themeConfig.rtlClass) === 'rtl' ? true : false

  const [searchTerm, setSearchTerm] = useState<any>('')

  useEffect(() => {
    dispatch(setPageTitle('My knowledge base'))
  }, [])

  const [page, setPage] = useState(1)
  const PAGE_SIZES = [10, 20, 30, 50, 100]
  const [pageSize, setPageSize] = useState(PAGE_SIZES[0])
  // const [initialRecords, setInitialRecords] = useState(sortBy(rowData, 'id'))
  const [initialRecords, setInitialRecords] = useState<any[]>([])
  const [recordsData, setRecordsData] = useState(initialRecords)
  const [selectedRows, setSelectedRows] = useState<number[]>([])
  const [search, setSearch] = useState('')
  const [sortStatus, setSortStatus] = useState<DataTableSortStatus>({
    columnAccessor: 'id',
    direction: 'asc',
  })

  /////////////////////////////////
  // check auth block
  // we will use this as good way to persist authentication data

  useEffect(() => {
    setIsMounted(true)
  }, [])
  useEffect(() => {
    if (isMounted) {
      if (appUser) {
        runGetSpaces(appUser.account_email)
        runGetQueries(appUser.account_email)
        runGetSpacesLookup(appUser.account_email)
      }
    }
  }, [isMounted, appUser])

  // endof: check auth block
  /////////////////////////////////

  /*
  useEffect(() => {
    if (router.isReady) {
      // this block of code is used to check if the space is existing in our knowledge
      if (router.query.page) {
        setPageCategory('Knowledge Base')
      } else {
        setPageCategory('Consultants')
      }
    }
  }, [router])
  */
  useEffect(() => {
    dispatch(setIsLoadingUtils(false))
  }, [])

  useEffect(() => {
    if (localSpaces && localQueries && localSpacesLookup) {
      handleFilter(localSpaces, localQueries, localSpacesLookup, '')
    }
  }, [filteredData, localQueries, localSpacesLookup])

  useEffect(() => {
    if (rowData) {
      setInitialRecords(sortBy(rowData, 'id'))
    }
  }, [rowData])

  const handleFilter = async (filteredSpaces: any, qrys: any, spacesLkup: any, isFiltered: any) => {
    const qrySumRes = await SummariseQueries(qrys)
    if (isFiltered === '') {
      const result = await SummariseSpaces(localSpaces, qrySumRes, spacesLkup)
      console.log('setRowData(result)', result)
      setRowData(result)
    } else {
      // filtered data here
      const result = await SummariseSpaces(filteredSpaces, qrySumRes, spacesLkup)
      console.log('setRowData(result)', result)
      setRowData(result)
    }
  }

  const runGetSpaces = async (email: any) => {
    dispatch(setIsLoadingUtils(true))
    const spaceRes = await GetSpaces(email, 'ingested')
    setLocalSpaces(spaceRes)
    dispatch(setIsLoadingUtils(false))
  }

  const runGetSpacesLookup = async (email: any) => {
    dispatch(setIsLoadingUtils(true))
    const spaceLookupRes = await GetSpacesLookup(email)
    const spacesLookupK = SpacesLookupKey(spaceLookupRes)
    setLocalSpacesLookup(spacesLookupK)
    dispatch(setIsLoadingUtils(false))
  }

  const runGetQueries = async (email: any) => {
    dispatch(setIsLoadingUtils(true))
    const qryRes = await GetQueries(email)
    setLocalQueries(qryRes)
    // const result = await SummariseQueries(qryRes)
    // setLocalQueries(result)
    dispatch(setIsLoadingUtils(false))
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

  const deleteExisting = async (space: any) => {
    // do the pinecode deletion
    dispatch(setIsLoadingUtils(true))

    const deleteResult = await DeleteVector(appUser.account_email, space, null, 'space') // filename is null, we only need space
    if (deleteResult) {
      let spaceRaw = ''
      const docRef = collection(db, 'spaces')
      const q = query(
        docRef,
        where('space', '==', space),
        where('account_email', '==', appUser.account_email),
      )
      const querySnapshot = await getDocs(q)
      querySnapshot.forEach(async (docInfo) => {
        spaceRaw = docInfo.data().space_raw
        // await deleteDoc(doc(db, 'spaces', docInfo.id))
        await DeleteFSRecord(docInfo.id, 'spaces', 'space-only')
      })

      // delete lookup
      const docRefDel = collection(db, 'spaces-lookup')
      const qDel = query(
        docRefDel,
        where('name', '==', spaceRaw),
        where('account_email', '==', appUser.account_email),
      )
      const querySnapshotDel = await getDocs(qDel)
      querySnapshotDel.forEach(async (docInfo) => {
        // await deleteDoc(doc(db, 'spaces-lookup', docInfo.id))
        await DeleteFSRecord(docInfo.id, 'spaces-lookup', 'lookup-only')
      })

      setLocalSpaces(null)
      runGetSpaces(appUser.account_email)
    } else {
    }
  }

  const handleDelete = async (space: string) => {
    // Delete a single record from Firebase
    try {
      await deleteExisting(space)
      // After successful deletion, you may want to refetch the records to update the UI
      dispatch(setIsLoadingUtils(false))
    } catch (error) {
      dispatch(setIsLoadingUtils(false))
      console.error('Error deleting record:', error)
    }
  }

  const handleConfirm = async (row: any) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete!',
      cancelButtonText: 'No, cancel!',
    })

    if (result.isConfirmed) {
      dispatch(setIsLoadingUtils(true))
      handleDelete(row.space)
    } else if (result.isDismissed) {
    }
  }

  useEffect(() => {
    if (searchTerm === '' || searchTerm.length === 0) {
      console.log('filteredData', filteredData)
      handleFilter(localSpaces, localQueries, localSpacesLookup, '')
    } else if (localSpaces && searchTerm) {
      const filteredSpacesRes: any = Object.values(localSpaces).filter((item) => {
        // selected date
        let filtered: any = item
        const year = searchTerm[0].getFullYear()
        const month = String(searchTerm[0].getMonth() + 1).padStart(2, '0')
        const day = String(searchTerm[0].getDate()).padStart(2, '0')
        const d = new Date(`${month}-${day}-${year}`).getTime()

        // space date
        const date_ = new Date(filtered[0].saved_time_stamp)
        const year_ = date_.getFullYear()
        const month_ = String(date_.getMonth() + 1).padStart(2, '0')
        const day_ = String(date_.getDate()).padStart(2, '0')
        const d_ = new Date(`${month_}-${day_}-${year_}`).getTime()

        return d_ === d
      })

      const filteredQryRes: any = Object.values(localQueries).filter((item) => {
        // selected date
        let filtered: any = item
        const year = searchTerm[0].getFullYear()
        const month = String(searchTerm[0].getMonth() + 1).padStart(2, '0')
        const day = String(searchTerm[0].getDate()).padStart(2, '0')
        const d = new Date(`${month}-${day}-${year}`).getTime()

        // space date
        const date_ = new Date(filtered[0].time_stamp)
        const year_ = date_.getFullYear()
        const month_ = String(date_.getMonth() + 1).padStart(2, '0')
        const day_ = String(date_.getDate()).padStart(2, '0')
        const d_ = new Date(`${month_}-${day_}-${year_}`).getTime()

        return d_ === d
      })

      handleFilter(filteredSpacesRes, filteredQryRes, localSpacesLookup, 'filtered')
    }
  }, [searchTerm])

  ///////////////////////////////// Data table starts here

  useEffect(() => {
    setPage(1)
  }, [pageSize])

  useEffect(() => {
    const from = (page - 1) * pageSize
    const to = from + pageSize
    setRecordsData([...initialRecords.slice(from, to)])
  }, [page, pageSize, initialRecords])

  useEffect(() => {
    setInitialRecords(() => {
      return rowData.filter((item) => {
        return (
          item.id.toString().includes(search.toLowerCase()) ||
          item.file.toString().includes(search.toLowerCase()) ||
          item.name.toLowerCase().includes(search.toLowerCase()) ||
          item.description.toLowerCase().includes(search.toLowerCase())
        )
      })
    })
  }, [search])

  useEffect(() => {
    const data = sortBy(initialRecords, sortStatus.columnAccessor)
    setInitialRecords(sortStatus.direction === 'desc' ? data.reverse() : data)
    setPage(1)
  }, [sortStatus])

  const handleSelectAll = () => {
    if (selectedRows.length === recordsData.length) {
      setSelectedRows([])
    } else {
      setSelectedRows(recordsData.map((row) => row.id))
    }
  }

  const handleSelectRow = (rowId: number) => {
    if (selectedRows.includes(rowId)) {
      setSelectedRows(selectedRows.filter((id) => id !== rowId))
    } else {
      setSelectedRows([...selectedRows, rowId])
    }
  }

  const selectAllCheckbox = (
    <input
      type='checkbox'
      onChange={handleSelectAll}
      checked={selectedRows.length === recordsData.length}
    />
  )

  const checkboxColumn = {
    accessor: 'checkbox',
    title: selectAllCheckbox,
    render: (row: any) => (
      <input
        type='checkbox'
        checked={selectedRows.includes(row.id)}
        onChange={() => handleSelectRow(row.id)}
      />
    ),
  }

  const ask = (row: any) => {
    // Implement the delete functionality here
    router.push({
      pathname: '/ask-anything',
      query: { s: row.space, sr: row.name },
    })
  }

  const importDoc = (row: any) => {
    router.push({
      pathname: '/import-knowledge',
      query: { s: row.name },
    })
  }

  return (
    <>
      {utilIsLoading ? (
        <Loader />
      ) : (
        <div className='panel'>
          <div className='mb-5 flex flex-col gap-5 md:flex-row md:items-center'>
            <h5 className='text-lg font-semibold dark:text-white-light'>{pageCategory}</h5>
            <div className='ltr:ml-auto rtl:mr-auto'>
              <input
                type='text'
                className='form-input w-auto'
                placeholder='Search...'
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className='datatables'>
            <DataTable
              noRecordsText='No results match your search query'
              highlightOnHover
              className='table-hover whitespace-nowrap'
              records={recordsData}
              columns={[
                checkboxColumn,
                // { accessor: 'id', title: 'ID', sortable: true },
                // { accessor: 'space_raw', title: 'Knowledge', sortable: true },
                // { accessor: 'file', title: 'File', sortable: true },
                // { accessor: 'name', title: 'Knowledge', sortable: true, render: (row) => <Tippy content={row.file}><div>{row.name}</div></Tippy> },
                {
                  accessor: 'name',
                  title: 'Knowledge',
                  sortable: true,
                  render: (row) => (
                    <div>
                      {' '}
                      <button
                        onClick={() => {
                          setAwsDocuments(row.doc_path.split('|'))
                          setSelectedSpace(row.name.toUpperCase())
                          setModalShow(true)
                        }}
                        className='text-blue-500'
                      >
                        {row.name}
                      </button>
                    </div>
                  ),
                },

                { accessor: 'description', title: 'Description', sortable: true },
                { accessor: 'tag', title: 'Tag', sortable: true },
                // { accessor: 'sharing', title: 'Sharing', sortable: true },
                { accessor: 'total_docs', sortable: true },
                { accessor: 'total_qrys', title: 'Qs', sortable: true },
                {
                  accessor: 'filesize',
                  title: 'Size',
                  sortable: true,
                  render: (row) => <div>{row.filesize}MB</div>,
                },
                {
                  accessor: 'action',
                  render: (row) => (
                    <div className='flex'>
                      <button onClick={() => ask(row)} className='text-blue-500 mr-4'>
                        Ask
                      </button>
                      <button onClick={() => importDoc(row)} className='text-blue-500 mr-4'>
                        Import Knowledge
                      </button>
                      {appUser.user_type === 'admin' ? (
                        <button
                          type='button'
                          onClick={() => {
                            handleConfirm(row)
                          }}
                        >
                          <Icons i={'24|delete-all'} tip={'Delete all'} />
                        </button>
                      ) : null}
                      {/* <button>
                        <Icons i={'24|delete'} />
                      </button> */}
                    </div>
                  ),
                },
              ]}
              totalRecords={initialRecords.length}
              recordsPerPage={pageSize}
              page={page}
              onPageChange={(p) => setPage(p)}
              recordsPerPageOptions={PAGE_SIZES}
              onRecordsPerPageChange={setPageSize}
              sortStatus={sortStatus}
              onSortStatusChange={setSortStatus}
              minHeight={200}
              paginationText={({ from, to, totalRecords }) =>
                `Showing  ${from} to ${to} of ${totalRecords} entries`
              }
            />
          </div>

          <div>
            <Transition appear show={modalShow} as={Fragment}>
              <Dialog as='div' open={modalShow} onClose={() => setModalShow(false)}>
                <Transition.Child
                  as={Fragment}
                  enter='ease-out duration-300'
                  enterFrom='opacity-0'
                  enterTo='opacity-100'
                  leave='ease-in duration-200'
                  leaveFrom='opacity-100'
                  leaveTo='opacity-0'
                >
                  <div className='fixed inset-0' />
                </Transition.Child>
                <div className='fixed inset-0 bg-[black]/60 z-[999] overflow-y-auto'>
                  <div className='flex items-start justify-center min-h-screen px-4'>
                    <Transition.Child
                      as={Fragment}
                      enter='ease-out duration-300'
                      enterFrom='opacity-0 scale-95'
                      enterTo='opacity-100 scale-100'
                      leave='ease-in duration-200'
                      leaveFrom='opacity-100 scale-100'
                      leaveTo='opacity-0 scale-95'
                    >
                      {/* <Dialog.Panel className="panel border-0 p-0 rounded-lg overflow-hidden  w-full max-w-sm my-8 text-black dark:text-white-dark"> */}
                      <Dialog.Panel className='panel border-0 p-0 rounded-lg overflow-hidden  w-full max-w-xl my-8 text-black dark:text-white-dark'>
                        <div className='flex bg-[#fbfbfb] dark:bg-[#121c2c] items-center justify-between px-5 py-3'>
                          <h5 className='font-bold text-lg'>{selectedSpace} Documents</h5>
                        </div>
                        <div className='p-3'>
                          <div className='dark:text-white-dark/70 text-base font-medium text-[#1f2937] m-3'>
                            <ul className='flex flex-col list-inside pl-5'>
                              {awsDocuments &&
                                awsDocuments.map((doc: any, index: any) => (
                                  <li
                                    key={index}
                                    className={`flex items-center mb-2 ${'custom-li'}`}
                                  >
                                    <button
                                      onClick={() => handleDownload(doc)}
                                      className='flex items-center space-x-2'
                                    >
                                      <span>{doc.split('/').pop()} </span>
                                      <Icons i={'24|open-page'} />
                                    </button>
                                  </li>
                                ))}
                            </ul>
                          </div>

                          <div className='flex justify-end items-center mt-8'>
                            <button
                              onClick={() => setModalShow(false)}
                              type='button'
                              className='btn btn-outline-primary'
                            >
                              Close
                            </button>
                            {/* <button onClick={() => setModalShow(false)} type="button" className="btn btn-primary ltr:ml-4 rtl:mr-4">
                                                Save
                                            </button> */}
                          </div>
                        </div>
                      </Dialog.Panel>
                    </Transition.Child>
                  </div>
                </div>
              </Dialog>
            </Transition>
          </div>
        </div>
      )}
    </>
  )
}

export default MySpaces
