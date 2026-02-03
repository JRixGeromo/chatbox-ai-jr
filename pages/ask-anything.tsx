import React, { useRef, useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { IRootState } from '../store'
import { useRouter } from 'next/router'
import { getFirestore, collection, addDoc } from 'firebase/firestore'
import { initFirebase } from '../lib/firebase'
import { Message } from '@/types/chat'
import { Document } from 'langchain/document'
import { GetDocuments } from '../services/atom/GetDocuments'

import { setIsLoadingUtils, setRecalculateQueries } from '../store/utilsSlice'
import { UpsertQuery } from '../services/llm/UpsertQuery'

import { setUserHasConsumed } from '../store/userSlice'
import { GetSpaces } from '../services/atom/GetSpaces'
import { GetQueries } from '../services/atom/GetQueries'
import { SummariseSpaces } from '../services/atom/SummariseSpaces'
import { SummariseData } from '../services/atom/SummariseData'
import Typewriter from 'typewriter-effect'
import Layout from '@/components/Layout'
import styles from '@/styles/Home.module.css'
import Image from 'next/image'
import ReactMarkdown from 'react-markdown'
import LoadingDots from '@/components/ui/LoadingDots'
import Loader from '../components/elements/Loader'
import BoxNoShadowLayout from '../components/elements/ChatBoxNoShadow'

let tempDoc = ''
export default function Prompt() {
  initFirebase()
  const db = getFirestore()
  const router = useRouter()
  const dispatch = useDispatch()

  const [isMounted, setIsMounted] = useState(false)
  const [locSpace, setLocSpace] = useState<any>('')
  const [docsData, setDocsData] = useState<any>(null)
  const [urlParamAsk, setUrlParamAsk] = useState<any>(null) // New state for delete trigger

  const cursorRef = useRef<HTMLSpanElement | null>(null)
  const [isTypingComplete, setIsTypingComplete] = useState(false)

  // const userHasLimits: any = useSelector((state: IRootState) => state.userSlice.userHasLimits)
  // const userHasConsumed: any = useSelector((state: IRootState) => state.userSlice.userHasConsumed)
  const appUser: any = useSelector((state: IRootState) => state.userSlice.appUser)
  let utilIsLoading: any = useSelector((state: IRootState) => state.utilsSlice.utilIsLoading)
  const isRtl =
    useSelector((state: IRootState) => state.themeConfig.rtlClass) === 'rtl' ? true : false

  useEffect(() => {
    if (router.isReady) {
      setUrlParamAsk(router.query)
    }
  }, [router.isReady])

  /////////////////////////////////
  // check auth block
  const fetchRecords = async (space: any, email: any) => {
    dispatch(setIsLoadingUtils(true))
    const docs = await GetDocuments(space, email, 'ingested')
    setDocsData(docs)
    dispatch(setIsLoadingUtils(false))
  }

  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    dispatch(setIsLoadingUtils(true))
    if (isMounted) {
      if (appUser) {
        if (urlParamAsk) {
          setLocSpace(urlParamAsk.sr)
          fetchRecords(urlParamAsk.s, appUser?.account_email)
          runGetUsages(appUser?.account_email)
          dispatch(setIsLoadingUtils(false))
        } else {
          dispatch(setIsLoadingUtils(true))
        }
      }
    }
  }, [isMounted, urlParamAsk, appUser])
  // endof: check auth block
  /////////////////////////////////

  const [query, setQuery] = useState<string>('')
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  // for Usages
  const [localSpaces, setLocalSpaces] = useState<any>(null)
  const [localSumSpaces, setLocalSumSpaces] = useState<any>(null)
  const [localQueries, setLocalQueries] = useState<any>(null)
  const [localSumQueries, setLocalSumQueries] = useState<any>(null)
  const [totalSpace, setTotalSpace] = useState<number>(0)
  const [currentDate, setCurrentDate] = useState<number>(0)
  // End of: for Usages

  const [messageState, setMessageState] = useState<{
    messages: Message[]
    pending?: string
    history: [string, string][]
    pendingSourceDocs?: Document[]
  }>({
    messages: [
      {
        message: 'Hi, what do you want to know?',
        type: 'apiMessage',
      },
    ],
    history: [],
  })

  const { messages, history } = messageState
  const messageListRef = useRef<HTMLDivElement>(null)
  const textAreaRef = useRef<HTMLTextAreaElement>(null)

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

  useEffect(() => {
    if (localSpaces) {
      const totS: any = SummariseData(localSpaces, 'space')
      if (totS) {
        setLocalSumSpaces({
          totFileUploadsToday: totS.totFileUploadsToday,
          totFileUploadsThisMonth: totS.totFileUploadsThisMonth,
          totFileUploadsAll: totS.totFileUploadsAll,
          totFileUploads: totS.totFileUploads,

          totUploadSizeToday: totS.totUploadSizeToday,
          totUploadSizeThisMonth: totS.totUploadSizeThisMonth,
          totUploadSizeAll: totS.totUploadSizeAll,
          totUploadSize: totS.totUploadSize,

          totWordsUploadToday: totS.totWordsUploadToday,
          totWordsUploadThisMonth: totS.totWordsUploadThisMonth,
          totWordsUploadAll: totS.totWordsUploadAll,
          totWordsUpload: totS.totWordsUpload,
        })
      }
      sumSpaces(localSpaces)
    }
  }, [localSpaces])

  useEffect(() => {
    if (localQueries) {
      const totQ: any = SummariseData(localQueries, 'query')
      if (totQ) {
        setLocalSumQueries({
          totQryToday: totQ.totQryToday,
          totQryThisMonth: totQ.totQryThisMonth,
          totQryAll: totQ.totQryAll,
          totQry: totQ.totQry,
        })
      }
    }
  }, [localQueries])

  useEffect(() => {
    if (localSumSpaces && localSumQueries) {
      dispatch(
        setUserHasConsumed({
          totalSpacePerDay: totalSpace,
          totalSpacePerMonth: totalSpace,
          totalSpaceAll: totalSpace,
          totalSpace: appUser?.plan_name === 'Limited' ? totalSpace : totalSpace,

          totalFileUploadsPerDay: localSumSpaces.totFileUploadsToday,
          totalFileUploadsPerMonth: localSumSpaces.totFileUploadsThisMonth,
          totalFileUploadsAll: localSumSpaces.totFileUploadsAll,
          totalFileUploads:
            appUser?.plan_name === 'Limited'
              ? localSumSpaces.totFileUploads
              : localSumSpaces.totFileUploads,

          totalQryPerDay: localSumQueries.totQryToday,
          totalQryPerMonth: localSumQueries.totQryThisMonth,
          totalQryPerAll: localSumQueries.totQryAll,
          totalQry:
            appUser?.plan_name === 'Limited' ? localSumQueries.totQry : localSumQueries.totQry,

          totalUploadSizePerDay: localSumSpaces.totUploadSizeToday,
          totalUploadSizePerMonth: localSumSpaces.totUploadSizeThisMonth,
          totalUploadSizeAll: localSumSpaces.totUploadSizeAll,
          totalUploadSize:
            appUser?.plan_name === 'Limited'
              ? localSumSpaces.totUploadSize
              : localSumSpaces.totUploadSize,

          totalWordsUploadPerDay: localSumSpaces.totWordsUploadToday,
          totalWordsUploadPerMonth: localSumSpaces.totWordsUploadThisMonth,
          totalWordsUploadAll: localSumSpaces.totWordsUploadAll,
          totalWordsUpload:
            appUser?.plan_name === 'Limited'
              ? localSumSpaces.totWordsUpload
              : localSumSpaces.totWordsUpload,

          currentDate,
        }),
      )
    }
  }, [totalSpace, localSumSpaces, localSumQueries])
  /* End of: Get Usages  */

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

  useEffect(() => {
    textAreaRef.current?.focus()
  }, [])

  //handle form submission
  async function handleSubmit(e: any) {
    e.preventDefault()
    setError(null)
    if (!query) {
      alert('Please input a question')
      return
    }

    const question = query.trim()
    setMessageState((state) => ({
      ...state,
      messages: [
        ...state.messages,
        {
          type: 'userMessage',
          message: question,
        },
      ],
    }))

    setLoading(true)
    setQuery('')
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question,
          history,
          space: appUser?.account_email + '-' + urlParamAsk.s,
        }),
      })
      const data = await response.json()

      if (data.error) {
        setError(data.error)
      } else {
        /*
        const toSave = {
          doc_id: 'query',
          space: urlParamAsk.s,
          account_email: appUser?.account_email,
          count: 1,
          message: question,
          time_stamp: new Date().getTime(),
        }
        await addDoc(collection(db, 'queries'), toSave)
        */

        dispatch(setRecalculateQueries(new Date().getTime()))
        //runGetUsages(appUser?.account_email)

        const upsertData = {
          user: appUser,
          requestData: {
            chatQuery: question,
          },
          count: 1,
          prompt: 2,
        }
        const queryRes = await UpsertQuery(upsertData)
        setMessageState((state) => ({
          ...state,
          messages: [
            ...state.messages,
            {
              type: 'apiMessage',
              message: data.text,
              sourceDocs: data.sourceDocuments,
            },
          ],
          history: [...state.history, [question, data.text]],
        }))
      }
      console.log('messageState', messageState)
      setLoading(false)

      //scroll to bottom
      messageListRef.current?.scrollTo(0, messageListRef.current.scrollHeight)
    } catch (error) {
      setLoading(false)
      setError('An error occurred while fetching the data. Please try again.')
      console.log('error', error)
    }
  }

  //prevent empty submissions
  const handleEnter = (e: any) => {
    //if (userHasLimits.totalQry - userHasConsumed.totalQry <= 0) {
    //e.preventDefault()
    //}

    if (e.key === 'Enter' && query) {
      handleSubmit(e)
    } else if (e.key == 'Enter') {
      e.preventDefault()
    }
  }

  useEffect(() => {
    if (cursorRef.current) {
      cursorRef.current.style.marginLeft = '-6px' // Adjust the margin as needed
    }
  }, [])

  return (
    <>
      {!urlParamAsk && utilIsLoading ? (
        <Loader />
      ) : (
        <div>
          <Layout>
            <div className='flex flex-col gap-4'>
              <h1 className='text-[#000000] font-bold leading-[1.1] tracking-tighter'>
                DOJA AI - {locSpace}
              </h1>
              <main className={styles.main}>
                <div className='flex w-full align-top'>
                  <div className='hidden md:w-1/4 md:block mr-2'>
                    <BoxNoShadowLayout>
                      <div className='h-[65vh]'>
                        <h1 className='text-1xl text-[#000000] mt-2'>{locSpace} </h1>
                        {docsData ? (
                          <ul className='list-inside pl-2'>
                            {docsData.map((data: any, i: number) => (
                              <li key={i} className='text-zinc-500 mt-3'>
                                <button
                                  className='text-left text-blue-600 overflow-hidden overflow-ellipsis whitespace-nowrap max-w-full focus:outline-none'
                                  onClick={() => handleDownload(data[0].doc_path)}
                                  title={data[0].filename} // Adding a title for accessibility and to show the full text on hover
                                >
                                  {data[0].filename}
                                </button>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </div>
                      {/* <p className='mb-10' style={{ position: 'absolute', bottom: -35, left: 0, height: 30 }}>
                        {userHasLimits.totalQry - userHasConsumed.totalQry} queries remaining
                      </p> */}
                    </BoxNoShadowLayout>
                  </div>
                  <div className='w-full md:w-3/4'>
                    <BoxNoShadowLayout>
                      <div className='h-[60.8vh]'>
                        <div ref={messageListRef} className={styles.messagelist}>
                          {messages.map((message, index) => {
                            let icon
                            let className
                            let m = ''
                            let a = ''
                            if (message.type === 'apiMessage') {
                              icon = (
                                <Image
                                  key={`x-${index}`}
                                  src='/bot-image.png'
                                  alt='AI'
                                  width='40'
                                  height='40'
                                  className={styles.boticon}
                                  priority
                                />
                              )
                              className = styles.apimessage
                              m = message.message
                            } else {
                              icon = (
                                <Image
                                  key={`y-${index}`}
                                  src='/speak.png'
                                  alt='Me'
                                  width='40'
                                  height='40'
                                  className={styles.usericon}
                                  priority
                                />
                              )
                              // The latest message sent by the user will be animated while waiting for a response
                              className =
                                loading && index === messages.length - 1
                                  ? styles.usermessagewaiting
                                  : styles.usermessage
                              a = message.message
                            }
                            return (
                              <div key={`top-${index}`}>
                                <div key={`chatMessage-${index}`} className={className}>
                                  {icon}
                                  <div className={styles.markdownanswer}>
                                    <ReactMarkdown linkTarget='_blank'>{a}</ReactMarkdown>
                                    <Typewriter
                                      key={index}
                                      options={{
                                        cursor: '',
                                        delay: 10,
                                      }}
                                      onInit={(typewriter) => {
                                        typewriter
                                          .typeString(m)
                                          //.pauseFor(5)
                                          .start()
                                          .callFunction(() => {
                                            setIsTypingComplete(true) // Mark typing as complete
                                          })
                                      }}
                                    />
                                  </div>
                                </div>
                                {message.sourceDocs && (
                                  <div
                                    className='p-5 border-b-2'
                                    key={`sourceDocsAccordion-${index}`}
                                  >
                                    <ul className='flex-col'>
                                      {message.sourceDocs.map((doc, index) => {
                                        tempDoc = doc.metadata.source
                                        if (index === 0) {
                                          return (
                                            <li key={`messageSourceDocs-${index}`}>
                                              <span key={`item-${index}`}>
                                                <p className='mt-2 text-[#000000] '>
                                                  <b>Source:</b>
                                                  <button
                                                    className='ml-3 text-blue-600'
                                                    onClick={() => {
                                                      handleDownload(doc.metadata.source)
                                                    }}
                                                  >
                                                    {doc.metadata.source.split('/')[1]}
                                                  </button>
                                                </p>
                                              </span>
                                            </li>
                                          )
                                        } else {
                                          if (tempDoc !== doc.metadata.source) {
                                            tempDoc = doc.metadata.source
                                            return (
                                              <li key={`messageSourceDocs-${index}`}>
                                                <span key={`item-${index}`}>
                                                  <p className='mt-2 text-[#000000] '>
                                                    <b>Source:</b>
                                                    <button
                                                      className='ml-3 text-blue-600'
                                                      onClick={() => {
                                                        handleDownload(doc.metadata.source)
                                                      }}
                                                    >
                                                      {doc.metadata.source.split('/')[1]}
                                                    </button>
                                                  </p>
                                                </span>
                                              </li>
                                            )
                                          } else {
                                            tempDoc = doc.metadata.source
                                          }
                                        }
                                      })}
                                    </ul>
                                  </div>
                                )}
                              </div>
                            )
                          })}
                        </div>
                        {/* </div> */}
                      </div>
                    </BoxNoShadowLayout>

                    <div className={styles.center}>
                      {/* <div className={styles.container}>
                        <div className={styles.buttonContainer}>
                          <button className={styles.button} style={{ height: '50px' }}>
                            Need a quick answer?
                          </button>
                          <button className={styles.button} style={{ height: '50px' }}>
                            Want a summary of a topic
                          </button>
                          <button className={styles.button} style={{ height: '50px' }}>
                            Want to compare some documents?
                          </button>
                          <button className={styles.button} style={{ height: '50px' }}>
                            Catching Up On A Meeting?
                          </button>
                          <button className={styles.button} style={{ height: '50px' }}>
                            Time For Some Training?
                          </button>
                        </div>
                        <div className={styles.buttonContainer}>
                          <button className={styles.button} style={{ height: '35px' }}>
                            Click here to summarise the document
                          </button>
                        </div>
                      </div> */}
                      <div className={styles.cloudform}>
                        <form onSubmit={handleSubmit}>
                          <textarea
                            disabled={loading}
                            onKeyDown={handleEnter}
                            ref={textAreaRef}
                            autoFocus={false}
                            rows={1}
                            maxLength={512}
                            id='userInput'
                            name='userInput'
                            placeholder={
                              loading
                                ? 'Waiting for response...'
                                : 'What can we help you research today?'
                            }
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            className={styles.textarea}
                          />
                          <button
                            type='submit'
                            // disabled={
                            //   loading || userHasLimits.totalQry - userHasConsumed.totalQry <= 0
                            // }
                            className={styles.generatebutton}
                          >
                            {loading ? (
                              <div className={styles.loadingwheel}>
                                <LoadingDots color='#000' />
                              </div>
                            ) : (
                              <svg
                                viewBox='0 0 20 20'
                                className={styles.svgicon}
                                xmlns='http://www.w3.org/2000/svg'
                              >
                                <path d='M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z'></path>
                              </svg>
                            )}
                          </button>
                        </form>
                      </div>
                    </div>
                  </div>
                </div>

                {error && (
                  <div className='border border-red-400 rounded-md p-4'>
                    <p className='text-red-500'>{error}</p>
                  </div>
                )}
              </main>
            </div>
          </Layout>
        </div>
      )}
    </>
  )
}
