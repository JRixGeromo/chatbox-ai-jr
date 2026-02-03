import React, { useEffect, useState, ChangeEvent, DragEvent, FormEvent, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { setUserHasConsumed } from '../store/userSlice'
import { setPageTitle } from '../store/configSlice'
import { IRootState } from '../store'
import { useRouter } from 'next/router'
import {
  getFirestore,
  collection,
  addDoc,
  query,
  where,
  getDocs,
  deleteDoc,
  doc,
} from 'firebase/firestore'
import { setIsLoadingUtils, setRecalculateQueries } from '../store/utilsSlice'
import { initFirebase } from '../lib/firebase'
import BoxNoShadowLayout from '../components/elements/BoxNoShadow'
import ShadowedBox from '../components/elements/ShadowedBox'

import Confirmation from '@/components/elements/Confirmation'
import Swal from 'sweetalert2'
import Loader from '../components/elements/Loader'
import Icons from '../components/elements/Icons'
import { GetSpacesLookup } from '../services/atom/GetSpacesLookup'
import { GetSpaces } from '../services/atom/GetSpaces'
import { GetQueries } from '../services/atom/GetQueries'
import { SummariseSpaces } from '../services/atom/SummariseSpaces'
import { DeleteVector } from '../services/atom/DeleteVector'
import { UpsertSpace } from '../services/atom/UpsertSpace'
import { DeleteFSRecord } from '../services/atom/DeleteFSRecord'
import { RunIngestion } from '../services/atom/RunIngestion'
import { SummariseData } from '../services/atom/SummariseData'
import { SpacesLookupKey } from '../services/atom/SpacesLookupKey'

import AWS, { S3 } from 'aws-sdk'

interface FileUploaderProps {}

interface ConvertPdfResponse {
  text: string
}

interface importLog {
  account_email: string
  saved_time_stamp: number
  space: string | any
  space_lookup: string | any
  description: string
  space_other: string
  tag: string
  to_delete: string | any
  action: string | any
  filename: string | any
  filesize: number
  doc_path: string | any
  doc_id: string | any
  total_words: number
  total_docs: number
  total_qry: number
  space_raw: string | any
  status: string | any
}

const FileUploader: React.FC<FileUploaderProps> = () => {
  initFirebase()
  // const auth = getAuth();
  const db = getFirestore()
  const router = useRouter()
  const dispatch = useDispatch()
  const [file, setFile] = useState<File | null>(null)
  const [dragging, setDragging] = useState(false)
  const [hideFile, setHideFile] = useState(false)
  const [isMounted, setIsMounted] = useState(false)
  const [spacesLookup, setSpacesLookup] = useState<any>(null)
  const [spacesLookupKey, setSpacesLookupKey] = useState<any>(null)
  const [isIngesting, setIsIngesting] = useState<boolean>(false)

  // for Usages
  const [localSpaces, setLocalSpaces] = useState<any>(null)
  const [localSumSpaces, setLocalSumSpaces] = useState<any>(null)

  const [localQueries, setLocalQueries] = useState<any>(null)
  const [localSumQueries, setLocalSumQueries] = useState<any>(null)

  const [totalSpace, setTotalSpace] = useState<number>(0)

  const [currentDate, setCurrentDate] = useState<number>(0)
  // End of: for Usages

  const [importLog, setImportLog] = useState<importLog>({
    account_email: '',
    saved_time_stamp: 0,
    space: '',
    space_lookup: '',
    description: '',
    space_other: '',
    tag: '',
    to_delete: '',
    action: '',
    filename: '',
    filesize: 0,
    doc_path: '',
    doc_id: 'space',
    total_words: 0,
    total_docs: 0,
    total_qry: 0,
    space_raw: '',
    status: 'ingested',
  })

  AWS.config.update({
    accessKeyId: process.env.NEXT_PUBLIC_AWS_ACCESS_KEY,
    secretAccessKey: process.env.NEXT_PUBLIC_AWS_SECRET_KEY,
    region: process.env.NEXT_PUBLIC_AWS_REGION,
  })

  useEffect(() => {
    dispatch(setPageTitle('Knowledge Import'))
  })

  // const userHasLimits: any = useSelector((state: IRootState) => state.userSlice.userHasLimits)
  // const userHasConsumed: any = useSelector((state: IRootState) => state.userSlice.userHasConsumed)
  const appUser: any = useSelector((state: IRootState) => state.userSlice.appUser)
  let utilIsLoading: any = useSelector((state: IRootState) => state.utilsSlice.utilIsLoading)
  const isRtl =
    useSelector((state: IRootState) => state.themeConfig.rtlClass) === 'rtl' ? true : false

  /////////////////////////////////
  // check auth block
  // we will use this as good way to persist authentication data
  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    if (isMounted) {
      if (appUser) {
        dispatch(setIsLoadingUtils(true))
        setImportLog({ ...importLog, account_email: appUser?.account_email })
        getSpacesLookup(appUser?.account_email)
        runGetUsages(appUser?.account_email)
        dispatch(setIsLoadingUtils(false))
      }
    }
  }, [isMounted, appUser])

  // endof: check auth block
  /////////////////////////////////

  useEffect(() => {
    if (router.isReady) {
      if (router.query.s && router.query.f && router.query.a) {
        let f = router.query.f
        let a = router.query.a
        setImportLog({
          ...importLog,
          space: router.query.s,
          space_lookup: router.query.s,
          to_delete: f,
          action: a,
        })
      } else if (router.query.s) {
        setImportLog({
          ...importLog,
          space: router.query.s,
          space_lookup: router.query.s,
          to_delete: '',
          action: '',
        })
      } else {
        setImportLog({ ...importLog, space: '', space_lookup: '', to_delete: '', action: '' })
      }
    }
    // else {
    //   setImportLog();
    // }
  }, [router.isReady])

  /* Start of: Get Usages */
  const runGetUsages = async (email: any) => {
    const spaceRes = await GetSpaces(email, 'ingested')
    setLocalSpaces(spaceRes)
    const queryRes = await GetQueries(email)
    setLocalQueries(queryRes)
  }

  const sumSpaces = async (s: any) => {
    const totalS = await SummariseSpaces(s)
    let totSpace = Object.keys(totalS).length
    setTotalSpace(totSpace)
  }

  // useEffect(() => {
  //   if (localSpaces) {
  //     // use function here
  //     const totS: any = SummariseData(localSpaces, 'space')
  //     if (totS) {
  //       setLocalSumSpaces({
  //         totFileUploadsToday: totS.totFileUploadsToday,
  //         totFileUploadsThisMonth: totS.totFileUploadsThisMonth,
  //         totFileUploadsAll: totS.totFileUploadsAll,
  //         totFileUploads: totS.totFileUploads,

  //         totUploadSizeToday: totS.totUploadSizeToday,
  //         totUploadSizeThisMonth: totS.totUploadSizeThisMonth,
  //         totUploadSizeAll: totS.totUploadSizeAll,
  //         totUploadSize: totS.totUploadSize,

  //         totWordsUploadToday: totS.totWordsUploadToday,
  //         totWordsUploadThisMonth: totS.totWordsUploadThisMonth,
  //         totWordsUploadAll: totS.totWordsUploadAll,
  //         totWordsUpload: totS.totWordsUpload,
  //       })
  //     }
  //     sumSpaces(localSpaces)
  //   }
  // }, [localSpaces])

  // useEffect(() => {
  //   if (localQueries) {
  //     // use function here
  //     const totQ: any = SummariseData(localQueries, 'query')
  //     if (totQ) {
  //       setLocalSumQueries({
  //         totQryToday: totQ.totQryToday,
  //         totQryThisMonth: totQ.totQryThisMonth,
  //         totQryAll: totQ.totQryAll,
  //         totQry: totQ.totQry,
  //       })
  //     }
  //   }
  // }, [localQueries])

  // useEffect(() => {
  //   if (localSumSpaces && localSumQueries) {
  //     dispatch(
  //       setUserHasConsumed({
  //         totalSpacePerDay: totalSpace,
  //         totalSpacePerMonth: totalSpace,
  //         totalSpaceAll: totalSpace,
  //         totalSpace: appUser?.plan_name === 'Limited' ? totalSpace : totalSpace,

  //         totalFileUploadsPerDay: localSumSpaces.totFileUploadsToday,
  //         totalFileUploadsPerMonth: localSumSpaces.totFileUploadsThisMonth,
  //         totalFileUploadsAll: localSumSpaces.totFileUploadsAll,
  //         totalFileUploads:
  //           appUser?.plan_name === 'Limited'
  //             ? localSumSpaces.totFileUploads
  //             : localSumSpaces.totFileUploads,

  //         totalQryPerDay: localSumQueries.totQryToday,
  //         totalQryPerMonth: localSumQueries.totQryThisMonth,
  //         totalQryPerAll: localSumQueries.totQryAll,
  //         totalQry:
  //           appUser?.plan_name === 'Limited' ? localSumQueries.totQry : localSumQueries.totQry,

  //         totalUploadSizePerDay: localSumSpaces.totUploadSizeToday,
  //         totalUploadSizePerMonth: localSumSpaces.totUploadSizeThisMonth,
  //         totalUploadSizeAll: localSumSpaces.totUploadSizeAll,
  //         totalUploadSize:
  //           appUser?.plan_name === 'Limited'
  //             ? localSumSpaces.totUploadSize
  //             : localSumSpaces.totUploadSize,

  //         totalWordsUploadPerDay: localSumSpaces.totWordsUploadToday,
  //         totalWordsUploadPerMonth: localSumSpaces.totWordsUploadThisMonth,
  //         totalWordsUploadAll: localSumSpaces.totWordsUploadAll,
  //         totalWordsUpload:
  //           appUser?.plan_name === 'Limited'
  //             ? localSumSpaces.totWordsUpload
  //             : localSumSpaces.totWordsUpload,

  //         currentDate,
  //       }),
  //     )
  //   }
  // }, [totalSpace, localSumSpaces, localSumQueries])

  // useEffect(() => {
  //   console.log("userHasConsumed", userHasConsumed)
  // }, [userHasConsumed])

  // useEffect(() => {
  //   console.log("userHasLimits", userHasLimits)
  // }, [userHasLimits])

  /* End of: Get Usages  */

  // Fetch records from Firebase
  const getSpacesLookup = async (email: any) => {
    if (!email) {
      return
    }
    const spacesLookup = await GetSpacesLookup(email)
    const spacesLookupK = SpacesLookupKey(spacesLookup)
    console.log('spacesLookupK', spacesLookupK)
    setSpacesLookup(spacesLookup)
    setSpacesLookupKey(spacesLookupK)
  }

  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0]
    setFile(selectedFile || null) // Set null if selectedFile is undefined
  }

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragging(true)
  }

  const handleDragLeave = () => {
    setDragging(false)
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragging(false)
    const selectedFile = event.dataTransfer.files?.[0]
    setFile(selectedFile || null) // Set null if selectedFile is undefined
  }

  const updateSpace = async (
    doc_path: any,
    filename: any,
    isAction: any,
    data: any,
    filesize: any,
  ) => {
    let fs = filesize / 1024 / 1024
    const sourceData = {
      ...importLog,
      saved_time_stamp: new Date().getTime(),
      doc_path: doc_path,
      filename: filename,
      filesize: fs,
      total_words: isAction === 'from-ingestion' ? data.total_words : 0,
      total_docs: isAction === 'from-ingestion' ? 1 : 0,
      status: isAction === 'from-ingestion' ? 'ingested' : 'presigned',
    }

    const upsertResult = await UpsertSpace(sourceData, 'add') // new space
    if (isAction === 'from-ingestion') {
      if (upsertResult) {
        runGetUsages(appUser?.account_email)
        dispatch(setRecalculateQueries(new Date().getTime()))
        Confirmation('success', 'Ingestion successful!')
      } else {
        Confirmation('error', 'Error during space update!')
      }
    }
    setImportLog({
      account_email: appUser?.account_email,
      saved_time_stamp: 0,
      space: '',
      space_lookup: '',
      description: '',
      space_other: '',
      tag: '',
      to_delete: '',
      action: '',
      filename: '',
      filesize: 0,
      doc_path: '',
      doc_id: 'space',
      total_words: 0,
      total_docs: 0,
      total_qry: 0,
      space_raw: '',
      status: 'ingested',
    })
    dispatch(setIsLoadingUtils(false))
  }

  const convertPdfToTextIngestion = async (
    doc_path: any,
    filename: any,
    space: any,
    filesize: any,
  ) => {
    const ingestResult: any = await RunIngestion(space, appUser?.account_email, doc_path)
    if (ingestResult) {
      await updateSpace(doc_path, filename, 'from-ingestion', ingestResult, filesize)
      dispatch(setIsLoadingUtils(false))
    } else {
      dispatch(setIsLoadingUtils(false))
      Confirmation('error', 'Ingestion failed!')
    }
  }

  const deleteExisting = async (filename: any, space: any, docId: any) => {
    const deleteResult = await DeleteVector(appUser?.account_email, space, filename, 'document')
    if (deleteResult) {
      await DeleteFSRecord(docId, 'spaces', 'space-only')
      // await deleteDoc(doc(db, 'spaces', docId))
    } else {
    }
  }

  const handleUpload = async (e: FormEvent<HTMLButtonElement>) => {
    e.preventDefault()

    if (!file) return

    let sourceFile = file.name.toLowerCase().trim().replace(/\s+/g, '-')
    const pathFile = `${appUser?.account_email}/${sourceFile}`
    let curfileSize = file.size / 1024 / 1024
    // let isLimitReached =
    //   userHasLimits.totalUploadSize - (userHasConsumed.totalUploadSize + curfileSize) <= 0

    // if (isLimitReached) {
    //   Confirmation('error', 'Total upload size limit reach when you upload this file.')
    // }

    if (file.size > 4.5 * 1024 * 1024) {

      dispatch(setIsLoadingUtils(false))
      Swal.fire({
        icon: 'error',
        title: 'More than 4.5MB file size i not allowed at the moment.',
        customClass: 'sweet-alerts',
      })
      return;
      /*
      // You can implement email sending logic here using Nodemailer
      Swal.fire({
        title: 'Filesize greater than 4.5MB is not allowed at the moment!',
        confirmButtonText: 'Got it!',
        // text: `Please upload the file using Presigned URL, it will be sent to ${appUser?.account_email} and please click the link to process the upload. Presigned URL will expire in 2 days`,
        text: `Please upload the file using Presigned URL, you will be redirected to separate browser tab to continue the upload using presigned URL.`,
        showLoaderOnConfirm: true,
        customClass: 'sweet-alerts',
        preConfirm: async () => {
          try {
            // generatePresignedUrl
            const s3 = new S3()
            const bucketName = 'doja-ai-docs'
            const ts = new Date().getTime()
            const objectKey = `${appUser?.account_email}/presigned_url/${sourceFile}`

            try {
              const params = {
                Bucket: bucketName,
                Key: objectKey,
                Expires: 3600 * 48, // Presigned URL expiration time in seconds (1 hour)
              }

              const presignedUrl = await s3.getSignedUrl('putObject', params)
              if (presignedUrl) {
                await updateSpace(objectKey, `${sourceFile}`, 'for-presign', null, file.size)
                const newWindow = window.open(
                  `http://127.0.0.1:8000/upload?${presignedUrl}`,
                  '_blank',
                )
              } else {
                Swal.fire({
                  icon: 'error',
                  title: 'Unable to retrieve persigned url, pls try again later.',
                  customClass: 'sweet-alerts',
                })
              }
            } catch (error) {
              console.error('Error generating presigned URL or sending email:', error)
            }

            //
          } catch {
            Swal.fire({
              icon: 'error',
              title: 'Unable to retrieve persigned url, pls try again later.',
              customClass: 'sweet-alerts',
            })
          }
        },
      })
      return
      */
    }
    setIsIngesting(true)

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
      setHideFile(true)
    }

    // check the selected file if already exist
    const docRef = collection(db, 'spaces')
    const q = query(
      docRef,
      where('filename', '==', sourceFile),
      where('space', '==', importLog.space),
    )
    const querySnapshot = await getDocs(q)
    // end of, check the selected file if already exist
    // if exist, delete it first before uploading
    if (!querySnapshot.empty || importLog.action === 'update') {
      let m = sourceFile + ' already exists!'
      let a = 'Importing '
      if (!querySnapshot.empty && importLog.action === 'update') {
        m = 'Are you sure?'
        a = 'Updating '
      } else if (!querySnapshot.empty) {
        m = sourceFile + ' already exists!'
        a = 'Importing '
      } else if (importLog.action === 'update') {
        m = 'Are you sure?'
        a = 'Updating '
      }
      const result = await Swal.fire({
        title: m,
        text: a + 'will delete the existing document to prevent duplicate',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, import!',
        cancelButtonText: 'No, cancel!',
      })

      if (result.isConfirmed) {
        dispatch(setIsLoadingUtils(true))
        querySnapshot.forEach(async (docInfo) => {
          await deleteExisting(sourceFile, importLog.space, docInfo.id)
        })
        dispatch(setIsLoadingUtils(false))
      } else if (result.isDismissed) {
        return
      }
    }

    if (importLog.to_delete !== sourceFile && importLog.action === 'update') {
      const q2 = query(
        docRef,
        where('filename', '==', importLog.to_delete),
        where('space', '==', importLog.space),
      )
      const querySnapshot2 = await getDocs(q2)
      querySnapshot2.forEach(async (docInfo) => {
        await deleteExisting(importLog.to_delete, importLog.space, docInfo.id)
      })
    }

    dispatch(setIsLoadingUtils(true))
    try {
      const reader = new FileReader()
      reader.onloadend = async () => {
        const base64Data = reader.result?.toString().split(',')[1]
        const response = await fetch('/api/UploadPdf', {
          method: 'POST',
          body: JSON.stringify({
            filename: pathFile,
            type: file.type,
            data: base64Data,
          }),
        })

        if (response.ok) {
          console.log('successful upload to s3- show mesage to ui')
          await convertPdfToTextIngestion(pathFile, sourceFile, importLog.space, file.size)
          getSpacesLookup(appUser?.account_email)
        } else {
          dispatch(setIsLoadingUtils(false))
          console.log('error upload to s3 - show mesage to ui')
          setIsIngesting(false)
        }
      }

      reader.readAsDataURL(file)
    } catch (error) {
      console.error('Error uploading file:', error)
    }
  }

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isIngesting) {
        e.preventDefault()
        e.returnValue = 'Still ingesting, please stay on the page until ingestion is done.'
      }
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
    }
  }, [isIngesting])

  useEffect(() => {
    if (spacesLookupKey) {
      console.log('spacesLookupK', spacesLookupKey)
    }
  }, [spacesLookupKey])

  const handleCancel = async () => {
    setImportLog({
      account_email: appUser?.account_email,
      saved_time_stamp: 0,
      space: '',
      space_lookup: '',
      description: '',
      space_other: '',
      tag: '',
      to_delete: '',
      action: '',
      filename: '',
      filesize: 0,
      doc_path: '',
      doc_id: 'space',
      total_words: 0,
      total_docs: 0,
      total_qry: 0,
      space_raw: '',
      status: 'ingested',
    })
    router.back()
  }

  return (
    <>
      {utilIsLoading && <Loader />}
      <>
        {!appUser?.account_email || !spacesLookupKey ? null : (
          <div
          // style={{ margin: 'auto', maxWidth: '1200px' }}
          >
            <h1 className='text-[#000000] mb-5'>Import Knowledge</h1>
            <ShadowedBox>
              <div className='p-10'>
                <div className='text-[#000000] max-w[320px]'>
                  {/* {userHasConsumed && userHasLimits ? (
                    <div>
                      <span
                        className='text-1xl'
                        style={{ position: 'absolute', right: 15, top: 10 }}
                      >
                        {userHasConsumed.totalFileUploads} total files,{' '}
                        {userHasLimits.totalFileUploads - userHasConsumed.totalFileUploads} files
                        remaining
                      </span>
                      <span
                        className='text-1xl'
                        style={{ position: 'absolute', right: 15, top: 30 }}
                      >
                        {userHasConsumed.totalUploadSize.toFixed(3)}MB used,{' '}
                        {(userHasLimits.totalUploadSize - userHasConsumed.totalUploadSize).toFixed(
                          3,
                        )}
                        MB unused
                      </span>
                    </div>
                  ) : null} */}
                  <label htmlFor='Space'>
                    <h4 className='mb-2 text-[18px] m-2 text-[#000000]'>
                      Choose a knowledge base (required)
                    </h4>
                  </label>

                  <div className='grid md:grid-cols-2 md:gap-2 mb-2'>
                    <div className='relative z-0 w-full group mb-1 pr-4'>
                      <select
                        disabled={importLog.action === 'update'}
                        className='form-select text-white-dark'
                        id='space'
                        placeholder='(mandatory)'
                        value={importLog.space_lookup}
                        onChange={(e) => {
                          setImportLog({
                            ...importLog,
                            space: e.target.value.replaceAll(' ', '~').toLowerCase().trim(),
                            space_raw: e.target.value.trim(),
                            space_lookup: e.target.value.trim(),
                          })
                        }}
                      >
                        <option></option>
                        {spacesLookup
                          ? spacesLookup.map((space: any, i: number = 0) => {
                              i++
                              return (
                                <option value={space[0].name} key={i}>
                                  {space[0].name}
                                </option>
                              )
                            })
                          : null}
                        <option value='-other-'>Add New Project</option>
                      </select>
                    </div>
                    <div className='relative z-0 w-full group mb-1'>
                      {importLog.space_lookup === '-other-' ? (
                        <input
                          id='spaceOther'
                          type='text'
                          className='form-input max-w[320px]'
                          placeholder='Name a new knowledge base'
                          value={importLog.space_other}
                          onChange={(e) => {
                            setImportLog({
                              ...importLog,
                              space_other: e.target.value.trim(),
                              space_raw: e.target.value.trim(),
                              space: e.target.value.replaceAll(' ', '~').toLowerCase().trim(),
                            })
                          }}
                        />
                      ) : (
                        <div>
                          {' '}
                          {importLog.space && spacesLookupKey[importLog.space] ? (
                            <div className='rounded border pl-4 pt-2 pb-2'>
                              <span>
                                <b>Name:</b> {spacesLookupKey[importLog.space].name}
                              </span>
                            </div>
                          ) : (
                            ''
                          )}{' '}
                        </div>
                      )}
                    </div>
                    <div className='relative z-0 w-full group mb-1 pr-4'>
                      {importLog.space_lookup === '-other-' ? (
                        <input
                          id='spaceOtherDesc'
                          type='text'
                          className='form-input max-w[320px]'
                          placeholder='Add a description (optional)'
                          value={importLog.description}
                          onChange={(e) => {
                            setImportLog({
                              ...importLog,
                              description: e.target.value.trim(),
                            })
                          }}
                        />
                      ) : (
                        <div>
                          {' '}
                          {importLog.space && spacesLookupKey[importLog.space] ? (
                            <div className='rounded border pl-4 pt-2 pb-2'>
                              <span>
                                <b>Description:</b> {spacesLookupKey[importLog.space].description}
                              </span>
                            </div>
                          ) : (
                            ''
                          )}{' '}
                        </div>
                      )}
                    </div>
                    <div className='relative z-0 w-full group mb-1'>
                      {importLog.space_lookup === '-other-' ? (
                        <input
                          id='tag'
                          type='text'
                          className='form-input w-full'
                          placeholder='Add a tag (optional)'
                          value={importLog.tag}
                          onChange={(e) =>
                            setImportLog({ ...importLog, tag: e.target.value.trim() })
                          }
                        />
                      ) : (
                        <div>
                          {' '}
                          {importLog.space && spacesLookupKey[importLog.space] ? (
                            <div className='rounded border pl-4 pt-2 pb-2'>
                              <span>
                                <b>Tag:</b> {spacesLookupKey[importLog.space].tag}
                              </span>
                            </div>
                          ) : (
                            ''
                          )}{' '}
                        </div>
                      )}
                    </div>
                  </div>
                  {importLog.to_delete !== '' ? (
                    <p className='mt-2'>
                      Document to be updated:{' '}
                      <span className='badge bg-danger'>{importLog.to_delete}</span>
                    </p>
                  ) : null}
                </div>
                {/* <div className='grid md:grid-cols-3 md:gap-6'>
                  <div className='mb-6 w-full'>
                    <label htmlFor='fileName'>
                      <h4 className='mb-2 text-[16px] m-2 text-[#000000]'>
                        Add a description for your document (optional)
                      </h4>
                    </label>
                    <input
                      id='docName'
                      type='text'
                      className='form-input w-full'
                      placeholder='Document desciption (optional)'
                      value={importLog.description}
                      onChange={(e) => setImportLog({ ...importLog, description: e.target.value })}
                    />
                  </div>
                  <div className='mb-6 w-full'>
                    <label htmlFor='fileName'>
                      <h4 className='mb-2 text-[16px] m-2 text-[#000000]'>
                        Add a tag to your project (optional)
                      </h4>
                    </label>
                    <input
                      id='tag'
                      type='text'
                      className='form-input w-full'
                      placeholder='Type the tag (optional)'
                      value={importLog.tag}
                      onChange={(e) => setImportLog({ ...importLog, tag: e.target.value.trim() })}
                    />
                  </div>
                </div> */}

                <div className='w-full bg-white rounded-lg border border-white-light dark:border-[#1b2e4b] dark:bg-[#191e3a] dark:shadow-none p-4 text-center mb-2 min-h-[260px]'>
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    style={{
                      border: dragging ? '2px dashed orange' : '',
                      padding: '1rem',
                      borderRadius: '4px',
                    }}
                  >
                    <input
                      ref={fileInputRef}
                      type='file'
                      accept='.pdf,.doc,.docx,.txt'
                      onChange={handleFileChange}
                      style={{ display: 'none' }}
                    />
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        minHeight: '200px',
                        cursor: 'pointer',
                      }}
                      onClick={() =>
                        (document.querySelector('input[type=file]') as HTMLInputElement)?.click()
                      }
                    >
                      {file ? (
                        <p className='font-bold'>Selected File: {file.name}</p>
                      ) : (
                        <div>
                          <h4 className='mb-2 text-[16px] m-2 text-[#000000]'>
                            Drop file here or click to upload
                          </h4>
                          <p className='text-[#000000]'>
                            You can upload file in PDF format. Maximum file size is 4.5MB. If you
                            need to upload larger files, please split them into smaller parts.
                            {/* You can upload multiple files in any format (PDF). Maximum file
                          size is 100MB. Total batch size is 1GB. Max 50 files per batch. If you
                          need to upload larger files, please split them into smaller parts or
                          consider compressing them. */}
                          </p>

                          {/* userHasLimits.totalSpace
                          userHasLimits.totalFileUploads
                          userHasLimits.totalQry
                          userHasLimits.totalUploadSize
                          userHasLimits.totalWordsUpload */}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <p>
                  Your privacy and security are important to us. All documents you upload are
                  securely encrypted, processed and deleted from our systems. By uploading your
                  documents, you agree to our privacy policy.
                </p>
                <div className='sm:flex'>
                  <button
                    onClick={handleUpload}
                    disabled={
                      !file ||
                      !importLog.space ||
                      (importLog.space === 'Other' &&
                        (!importLog.space_other || importLog.space_other === ''))
                    }
                    type='button'
                    className='btn btn-primary mt-4'
                  >
                    <Icons i={'24|import'} />
                    <span className='ml-3'>Import Knowledge</span>
                  </button>

                  {importLog.to_delete !== '' ? (
                    <button onClick={handleCancel} type='button' className='btn btn-dark mt-4 ml-2'>
                      <span className='ml-3'>Cancel Update</span>
                    </button>
                  ) : null}
                </div>
              </div>
            </ShadowedBox>
          </div>
        )}
      </>
    </>
  )
}

export default FileUploader
