import React, { FC, useRef, useEffect, useState, FormEvent, ChangeEvent, MouseEvent } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import ReactMarkdown from 'react-markdown'
import {
  setIsLoadingUtils,
  setPrompt,
  setProcessingMessage,
  setShowProgressBar,
  setProgress,
  setRecalculateCredits,
  setFlipBook,
  setMessagesData,
  setCredits,
  setRecalculateQueries,
} from '../store/utilsSlice'
import { IRootState } from '../store'
import { useRouter } from 'next/router'
import { getFirestore } from 'firebase/firestore'
import { initFirebase } from '../lib/firebase'
import BoxNoShadowLayout from '../components/elements/BoxNoShadow'
import Link from 'next/link'

import { setPageTitle } from '../store/configSlice'
import Swal from 'sweetalert2'
import Loader from '../components/elements/Loader'
import Icons from '../components/elements/Icons'
import { UpsertQuery } from '../services/llm/UpsertQuery'
import { useSession } from 'next-auth/react'
import FilterOptions from '../components/utilities/FilterOptions'
import { useFilters } from '../hooks/useFilters'
import { Message } from '@/types/chatBusiness'
import styles from '@/styles/Home.module.css'
import Typewriter from 'typewriter-effect'
import pdfMake from 'pdfmake/build/pdfmake'
import pdfFonts from 'pdfmake/build/vfs_fonts'
import { generatePDF } from '../components/utilities/PdfGenerator'
import { getBase64Image } from '../components/utilities/ImageLoader'
import dynamic from 'next/dynamic'

const FlipBook = dynamic(() => import('../components/FlipBook'), {
  ssr: false,
})

pdfMake.vfs = pdfFonts.pdfMake.vfs

interface Record {
  id: string
  name: string
}

let prompt1Output: any = null
let upsertCTR: number = 0

const QuickStart = () => {
  const { data: session } = useSession()
  // console.log('session', session)

  initFirebase()
  const db = getFirestore()
  const router = useRouter()
  const dispatch = useDispatch()
  const [isMounted, setIsMounted] = useState(false)
  const [currentPrompt, setCurrentPrompt] = useState(1)

  const [chatOutputIntro, setChatOutputIntro] = useState(null) // Initialize chatOutput with an empty array
  const [chatOutput, setChatOutput] = useState([]) // Initialize chatOutput with an empty array
  const [selectedItems, setSelectedItems] = useState(Array(7).fill(true)) // Initialize with 7 checkboxes, all set to true

  //const [flipBook, setFlipBook] = useState<string[]>([]); // Initialize with 7 checkboxes, all set to true

  const [isTypingComplete, setIsTypingComplete] = useState(false)

  const [showButton, setShowButton] = useState(true)
  const [hideDownload, setHideDownload] = useState(true)

  const scrollViewRef = useRef<HTMLDivElement>(null)
  const bookViewRef = useRef<HTMLDivElement>(null)
  const [isScrollView, setIsScrollView] = useState<boolean>(true)
  const [isPopupVisible, setPopupVisible] = useState(false)
  const [localProgress, setLocalProgress] = useState(0)
  const [fakeProgress, setFakeProgress] = useState(0)

  const openPopup = () => {
    setPopupVisible(true)
  }

  const closePopup = () => {
    setPopupVisible(false)
  }

  const toggleView = () => {
    setIsScrollView((prev) => {
      const newView = !prev
      if (newView) {
        closePopup()
        scrollViewRef.current?.scrollIntoView({ behavior: 'smooth' })
        // Wait for scroll animation to complete, then adjust scroll position
        setTimeout(() => {
          window.scrollBy(0, -100) // Adjust the second argument as needed
        }, 500) // Adjust timeout duration to match scroll animation duration
      } else {
        /*
        bookViewRef.current?.scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => {
          window.scrollBy(0, -100);  // Adjust the second argument as needed
        }, 500);  // Adjust timeout duration to match scroll animation duration
              */

        openPopup()
      }
      return newView
    })
  }

  /*
  const toggleView = () => {
    setIsScrollView((prev) => {
      const newView = !prev;
      if (newView) {
        scrollViewRef.current?.scrollIntoView({ behavior: 'smooth' });
      } else {
        bookViewRef.current?.scrollIntoView({ behavior: 'smooth' });
      }
      return newView;
    });
  };
*/
  const [messageState, setMessageState] = useState<{
    messages: Message[]
    pending?: string
    history: [string, string][]
    pendingSourceDocs?: Document[]
  }>({
    messages: [
      {
        message: '',
        messagePDF: '',
        messageflipBook: '',
        type: 'apiMessage',
      },
    ],
    history: [],
  })

  const messageListRef = useRef<HTMLDivElement>(null)
  const { messages } = messageState
  const {
    selectedDepartment,
    setSelectedDepartment,
    selectedFunction,
    setSelectedFunction,
    selectedSkill,
    setSelectedSkill,
    selectedSubskill,
    setSelectedSubskill,
    selectedActivities,
    setSelectedActivities,
  } = useFilters()

  useEffect(() => {
    dispatch(setPageTitle('Quick Start'))
  })

  const menuData: any = useSelector((state: IRootState) => state.utilsSlice.menuData)
  const promptData: any = useSelector((state: IRootState) => state.utilsSlice.promptData)
  const appUser: any = useSelector((state: IRootState) => state.userSlice.appUser)
  let utilIsLoading: any = useSelector((state: IRootState) => state.utilsSlice.utilIsLoading)
  let flipBook: any = useSelector((state: IRootState) => state.utilsSlice.flipBook)
  const messagesData = useSelector((state: IRootState) => state.utilsSlice.messagesData) // for download use
  let credits: any = useSelector((state: IRootState) => state.utilsSlice.credits)

  const isRtl =
    useSelector((state: IRootState) => state.themeConfig.rtlClass) === 'rtl' ? true : false

  let showProgressBar: any = useSelector((state: IRootState) => state.utilsSlice.showProgressBar)
  let processingMessage: any = useSelector(
    (state: IRootState) => state.utilsSlice.processingMessage,
  )

  let progress: any = useSelector((state: IRootState) => state.utilsSlice.progress)

  function removeTextBeforeKeyword(text: any, keyword: any) {
    const keywordIndex = text.toLowerCase().indexOf(keyword.toLowerCase())

    if (keywordIndex === -1) {
      return text
    }
    text.toLowerCase()
    return text.substring(keywordIndex + keyword.length)
  }

  const bookView = () => {
    router.push({
      pathname: '/book',
      query: { selectedActivities: selectedActivities }, // i is inside
    })
  }

  function removeH1BeforeH2(htmlString: string): string {
    const parser = new DOMParser()
    const doc = parser.parseFromString(htmlString, 'text/html')

    const h2Element = doc.querySelector('h2')
    if (!h2Element) return htmlString // If <h2> doesn't exist, return the original string

    const allH1s = Array.from(doc.querySelectorAll('h1'))
    for (const h1 of allH1s) {
      if (h1.compareDocumentPosition(h2Element) & Node.DOCUMENT_POSITION_PRECEDING) {
        h1.remove()
      }
    }

    return doc.body.innerHTML
  }

  async function processChatOutputs(chatOutput: any) {
    try {
      let baseUrl = null
      if (typeof window !== 'undefined') {
        // Ensure window object is available
        if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
          baseUrl = process.env.NEXT_PUBLIC_LOCAL_URL
        } else {
          baseUrl = process.env.NEXT_PUBLIC_REMOTE_URL
        }
      }

      const logo = await getBase64Image('/assets/images/dojagroup.png')
      const topImage = await getBase64Image('/assets/images/dg.png')

      dispatch(setIsLoadingUtils(true))
      dispatch(setFlipBook(null))
      let flipB = []
      let forMessagesData = []
      selectedActivities
      for (let index: any = 0; index < chatOutput.length; index++) {
        if (selectedItems && selectedItems[index]) {
          runFakeProgress(120)
          const item = chatOutput[index]
          console.log('item:' + (index + 1), item)
          const [i1, i2] = item.split(':').map((text: any) => text.replace(/\n/g, ''))
          const qry = {
            selectedDepartment,
            selectedFunction,
            selectedSkill,
            selectedSubskill,
            selectedActivities,
            selectedSubActivitiesName: i1.split('. ')[1],
            selectedSubActivitiesSummary: i2,
          }
          dispatch(setProcessingMessage('Generating: ' + i1.split('. ')[1]))
          if (index >= 1) {
            dispatch(setIsLoadingUtils(false))
            if (index === 1) {
              scrollViewRef.current?.scrollIntoView({ behavior: 'smooth' })
              setTimeout(() => {
                window.scrollBy(0, -100)
              }, 500)
            }
          }
          const response = await fetch('/api/LlmChat', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ input: qry, currentPrompt: 2 }),
          })

          if (!response.ok) {
            throw new Error('Request failed') // Explicitly throw an error for non-OK responses
          }

          const result = await response.json()
          // console.log('raw result', result)
          // const finalResult = removeTextBeforeKeyword(result.result.text, 'LAYMAN SUMMARY')
          //const finalResult = result.result.text
          const finalResult = removeH1BeforeH2(result.result.text)
          // Log query here
          const upsertData = {
            user: appUser,
            requestData: {
              selectedSubActivitiesName: i1.split('. ')[1],
            },
            count: 1,
            prompt: 2,
          }
          // console.log("appUser in LLM", appUser)
          const queryRes = await UpsertQuery(upsertData)
          if (queryRes) {
            console.log('credits', credits)
            const lessCredit = credits - 1
            console.log('lessCredit', lessCredit)
            dispatch(setCredits(lessCredit))
          }
          upsertCTR++
          console.log('upsertCTR', upsertCTR)
          let find = '<h2>LAYMAN SUMMARY</h2>'

          // content = finalResult
          //   .replace(
          //     /<h2>/g,
          //     "<h2 style='margin-top: 10px; margin-bottom: 10px; text-decoration: underline; font-size: 20px'>",
          //   )
          //   .replace(/<h3>/g, "<h3 style='margin-top: 10px; margin-bottom: 10px; font-size: 18px'>")
          //   .replace(/<h4>/g, "<h4 style='margin-top: 10px; margin-bottom: 10px; font-size: 16px'>")
          //   .replace(/<p>/g, "<p style='margin-top: 10px; margin-bottom: 10px; font-size: 14px'>")
          //   .replace(/\n/g, '');

          let topHTML_top = `
            <div style='height: 1px'>
              <img
                src=${logo}
                width='150'
                alt='Left'
                style='position: absolute; top: -60px; left: -10px'
                />
              <img
                src=${topImage}
                width='60'
                alt='Right'
                style='position: absolute; top: -60px; right: -10px'
              />
            </div>
            <div style='margin-bottom: 30px; padding-bottom: 0px;'><h1 style='font-size: 26px; margin-top: 20px'>${selectedActivities} Guide</h1><hr/><h2>LAYMAN SUMMARY</h2></div>`

          let topHTML_next = `
            <div style='height: 1px'>
              <img
                src=${logo}
                width='150'
                alt='Left'
                style='position: absolute; top: -60px; left: -10px'
                />
              <img
                src=${topImage}
                width='60'
                alt='Right'
                style='position: absolute; top: -60px; right: -10px'
              />
            </div>
            <div style='margin-bottom: 30px; padding-bottom: 0px;'><hr/><h1>${
              i1.split('. ')[1]
            }</h1><h2>LAYMAN SUMMARY</h2></div>
            `
          let content: any = null
          if (index === 0) {
            content = finalResult.replace(find, topHTML_top)
          } else {
            content = finalResult.replace(find, topHTML_next)
          }

          content = content
            .replace(
              /<h2>/g,
              "<h2 style='margin-top: 10px; margin-bottom: 10px; text-decoration: underline; font-size: 20px'>",
            )
            .replace(/<h3>/g, "<h3 style='margin-top: 10px; margin-bottom: 10px; font-size: 18px'>")
            .replace(/<h4>/g, "<h4 style='margin-top: 10px; margin-bottom: 10px; font-size: 16px'>")
            .replace(/<p>/g, "<p style='margin-top: 1px; margin-bottom: 1px; font-size: 14px'>")
            .replace(/\n/g, '')

          let messagePDF = finalResult.replace(
            find,
            `<hr/><h1>${
              i1.split('. ')[1]
            }</h1><h2 style='margin-top: 10px; margin-bottom: 10px; text-decoration: underline; font-size: 20px'>LAYMAN SUMMARY</h2>`,
          )
          messagePDF = messagePDF
            .replace(
              /<h2>/g,
              "<h2 style='margin-top: 10px; margin-bottom: 10px; text-decoration: underline; font-size: 20px'>",
            )
            .replace(/<h3>/g, "<h3 style='margin-top: 10px; margin-bottom: 10px; font-size: 18px'>")
            .replace(/<h4>/g, "<h4 style='margin-top: 10px; margin-bottom: 10px; font-size: 16px'>")
            .replace(/<p>/g, "<p style='margin-top: 1px; margin-bottom: 1px; font-size: 14px'>")
            .replace(/\n/g, '')
          // dispatch(setRecalculateCredits(new Date().getTime()))
          setMessageState((state) => ({
            ...state,
            messages: [
              ...state.messages,
              {
                type: 'apiMessage',
                message: `<div style="position: relative; margin-top: 50px; margin-bottom: 50px; border-bottom: 1px dashed grey; width: 98%">${content}</div>`,
                messagePDF: messagePDF,
                messageflipBook: `<div style="position: relative; margin-top: 50px; margin-bottom: 50px; border-bottom: 1px dashed grey; width: 98%">${content}</div>`,
              },
            ],
          }))
          // flipB.push(
          //   `<div>${tempMessageHTML}</div>`,
          // )
          // dispatch(setFlipBook(messages))
          messageListRef.current?.scrollTo(0, messageListRef.current.scrollHeight)
        }
        setLocalProgress(0)
      }
      dispatch(setRecalculateQueries(new Date().getTime()))
      //dispatch(setMessagesData({ forMessagesData,  selectedActivities}))
      //dispatch(setFlipBook(flipB))
      // console.log('flipB', flipB)
    } catch (err) {
      console.error('Error:', err)
    } finally {
      dispatch(setIsLoadingUtils(false))
      dispatch(setProcessingMessage(null))
    }
  }

  const createDraft = async (currPrompt: any) => {
    try {
      if (currPrompt === 2) {
        dispatch(setShowProgressBar(true))
        setShowButton(false)
        setCurrentPrompt(currPrompt)
        setShowButton(false)
        await processChatOutputs(chatOutput)
        dispatch(setProgress(1))
        dispatch(setShowProgressBar(false))
        console.log('RETURNED TO CALLER')
        setHideDownload(false)
      } else {
        // Process PROMPT1
        dispatch(setMessagesData(null))
        dispatch(setProcessingMessage('Generating options...'))
        dispatch(setIsLoadingUtils(true))
        dispatch(setShowProgressBar(false))
        const requestData = {
          selectedDepartment,
          selectedFunction,
          selectedSkill,
          selectedSubskill,
          selectedActivities,
          selectedSubActivitiesName: null,
          selectedSubActivitiesSummary: null,
        }

        dispatch(setPrompt(requestData))
        const response = await fetch('/api/LlmChat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ input: requestData, currentPrompt: currPrompt }),
        })

        if (!response.ok) {
          throw new Error('Failed to fetch data')
        }

        const responseData = await response.json()

        dispatch(setIsLoadingUtils(false))
        dispatch(setProcessingMessage(null))
        setCurrentPrompt(2)

        let upsertData = {
          user: appUser,
          requestData,
          count: 1,
          prompt: 1,
        }
        const queryRes = await UpsertQuery(upsertData)
        // dispatch(setRecalculateCredits(new Date().getTime()))
        if (queryRes) {
          console.log('credits', credits)
          const lessCredit = credits - 1
          console.log('lessCredit', lessCredit)
          dispatch(setCredits(lessCredit))
        }
        const prompt1Output = removeHtmlTags(responseData.result.text).split('|')
        setChatOutput(prompt1Output.slice(2))
      }
    } catch (error) {
      console.error('Error:', error)
      dispatch(setIsLoadingUtils(false))
      dispatch(setProcessingMessage(null))
    }
  }

  function removeHtmlTags(output: any) {
    return output.replace(/<\/?[^>]+(>|$)/g, '')
  }

  const toggleCheckbox = (index: number) => {
    if (selectedItems) {
      const newSelectedItems = [...selectedItems]
      newSelectedItems[index] = !newSelectedItems[index]
      setSelectedItems(newSelectedItems)
    }
  }

  useEffect(() => {
    if (selectedItems) {
      setShowButton(true)
    }
  }, [selectedItems])

  // useEffect(() => {
  //   if (messages) {
  //     console.log("messages", messages)
  //     dispatch(setMessagesData(messages))
  //   }
  // }, [messages])

  const handleGeneratePDF = async () => {
    await generatePDF(messages, selectedActivities)
  }
  const runFakeProgress = (max: number) => {
    const totalTime = max // 90 seconds, for example
    const updatesPerSecond = 8 // 1 update every 0.125 seconds
    const incrementValue = 100 / (totalTime * updatesPerSecond)

    const interval = setInterval(() => {
      setLocalProgress((prevProgress: any) => {
        // Calculate the new progress value
        let newProgress = prevProgress + incrementValue
        if (newProgress > 100) {
          // newProgress = 100
          newProgress = 98
          clearInterval(interval) // Clear the interval if progress reaches 100
        }
        return newProgress
      })
    }, 125) // Update every 0.125 seconds (125 milliseconds)
    return () => clearInterval(interval)
  }

  useEffect(() => {
    if (chatOutput && prompt1Output) {
      setChatOutputIntro(prompt1Output[1]?.split(':')[1])
    }
  }, [chatOutput])

  useEffect(() => {
    dispatch(setIsLoadingUtils(false))
  }, [])

  return (
    <>
      {utilIsLoading || (!menuData && <Loader />)}
      {menuData ? (
        <>
          <div className='mb-8'>
            <h3 className='text-[#000000] mb-5 text-3xl font-bold'>Quick Start</h3>
            <BoxNoShadowLayout>
              <div className='m-8'>
                <h4 className='mb-2 text-[18px] text-[#000000] font-bold'>
                  Follow the instruction to create your first draft
                </h4>
              </div>
              <div className='bg-gray'>
                <div className='space-y-5 m-12'>
                  <FilterOptions
                    departments={menuData[0].data} // Pass the correct department data
                    selectedDepartment={selectedDepartment}
                    setSelectedDepartment={setSelectedDepartment}
                    selectedFunction={selectedFunction}
                    setSelectedFunction={setSelectedFunction}
                    selectedSkill={selectedSkill}
                    setSelectedSkill={setSelectedSkill}
                    selectedSubskill={selectedSubskill}
                    setSelectedSubskill={setSelectedSubskill}
                    selectedActivities={selectedActivities}
                    setSelectedActivities={setSelectedActivities}
                  />
                  {chatOutput && (
                    <div className='flex justify-center items-center'>
                      <div>
                        {chatOutput.length > 0 && <h1>Select your sub-activities:</h1>}
                        {/* {prompt1Output && prompt1Output[1] && (
                          <h4>{prompt1Output[1]?.split(':')[1]}</h4>
                        )} */}

                        {chatOutputIntro && <h4>{chatOutputIntro}</h4>}
                        <ul>
                          {chatOutput &&
                            selectedItems &&
                            chatOutput.map((item: any, index: any) => {
                              let i = item.split(':')

                              let i1 = i[0].replace(/\n/g, '')
                              i1 = i1.split('. ')
                              i1 = i1[1]

                              let i2 = i[1].replace(/\n/g, '')

                              return (
                                <li
                                  key={index}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    border: '1px solid #000',
                                    padding: '5px',
                                    marginBottom: '5px',
                                  }}
                                >
                                  <input
                                    style={{ margin: '20px' }}
                                    type='checkbox'
                                    checked={selectedItems[index]}
                                    onChange={() => toggleCheckbox(index)}
                                  />
                                  <span
                                    style={{
                                      fontWeight: 'bold',
                                      width: '15%',
                                      marginRight: '20px',
                                    }}
                                  >
                                    {i1}
                                  </span>{' '}
                                  <span style={{ width: '80%' }}>{i2}</span>
                                </li>
                              )
                            })}
                        </ul>
                      </div>
                    </div>
                  )}
                  <div className='flex justify-center items-center'>
                    {credits && credits < 1 ? (
                      <p>
                        <span className='badge badge-outline-danger bigger-text'>
                          Error! you are out of credit.
                          <Link
                            className='!py-3 text-blue-700'
                            href={{
                              pathname: '/credit-purchase',
                              // query: { f: 'i', email: session?.user?.email }, // i is inside
                              query: { f: 'i', email: appUser?.account_email }, // i is inside
                            }}
                          >
                            <span className='pl-1'>Buy credits now!</span>
                          </Link>
                        </span>
                      </p>
                    ) : null}
                  </div>
                  <div className='flex justify-center items-center pb-8'>
                    {showButton && (
                      <button
                        className='btn btn-primary mt-8'
                        disabled={
                          !selectedDepartment ||
                          !selectedFunction ||
                          !selectedSkill ||
                          !selectedSubskill ||
                          !selectedActivities ||
                          credits < 1
                        }
                        onClick={() => {
                          createDraft(currentPrompt)
                        }}
                      >
                        {currentPrompt === 1 ? 'Generate Quick Start Guide' : 'Continue'}
                      </button>
                    )}
                  </div>
                  <p className='text-[#000000] text-center'>
                    Your privacy and security are important to us. All documents you upload are
                    securely encrypted, processed and deleted from our systems. By uploading your
                    documents, you agree to our privacy policy.
                  </p>
                  <div style={{ width: '100%' }}>
                    {showProgressBar && (
                      <>
                        <div
                          className=' bg-black-dark-light rounded-lg mt-8'
                          style={{ width: '100%' }}
                        >
                          <div
                            className={`bg-primary h-2 rounded-full w-6/12 animated-progress`}
                            style={{
                              backgroundImage:
                                'linear-gradient(45deg,hsla(0,0%,100%,.15) 25%,transparent 0,transparent 50%,hsla(0,0%,100%,.15) 0,hsla(0,0%,100%,.15) 75%,transparent 0,transparent)',
                              backgroundSize: '1rem 1rem',
                              width: `${localProgress}%`,
                            }}
                          ></div>
                        </div>
                        <div className='mt-2 text-center'>
                          {processingMessage} - {localProgress.toFixed(2)}%
                        </div>
                      </>
                    )}
                  </div>
                  {messages[1]?.message && (
                    <div ref={scrollViewRef}>
                      <div className='h-[80vh] bg-white p-8 border border-neutral-800'>
                        <div ref={messageListRef} className={styles.messagelist}>
                          {messages.map((message, index) => {
                            let icon
                            let className
                            let m = ''
                            m = message.message

                            return (
                              <div key={`top-${index}`}>
                                <div key={`chatMessage-${index}`} className={className}>
                                  {icon}
                                  <div className={styles.markdownanswer}>
                                    <Typewriter
                                      key={index}
                                      options={{
                                        cursor: '',
                                        delay: 1,
                                      }}
                                      onInit={(typewriter) => {
                                        typewriter
                                          .typeString(m)
                                          .start()
                                          .callFunction(() => {
                                            setIsTypingComplete(true)
                                          })
                                      }}
                                    />
                                  </div>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          width: '100%',
                          padding: '0 10px',
                          //                        marginBottom: '250px'
                          marginTop: '10px',
                        }}
                      ></div>
                    </div>
                  )}

                  {isPopupVisible && (
                    <div className='popup-overlay'>
                      <div className='popup-content'>
                        <FlipBook data={messages} />
                      </div>
                    </div>
                  )}
                </div>
              </div>
              {messages[1]?.message && (
                <>
                  <button
                    onClick={toggleView}
                    style={{
                      position: 'fixed',
                      bottom: '9px',
                      right: '60px',
                      padding: '6px',
                      backgroundColor: 'rgb(1, 73, 124)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '5px',
                      cursor: 'pointer',
                    }}
                  >
                    {isScrollView ? 'Book View' : 'Scroll View'}
                  </button>
                  <button
                    style={{
                      position: 'fixed',
                      bottom: '9px',
                      right: '145px',
                      backgroundColor: 'rgb(225, 225, 225)',
                    }}
                    disabled={hideDownload}
                    onClick={handleGeneratePDF}
                    className='btn border-stone-500 custom-btn'
                  >
                    <Icons i={'24|pdf'} />
                    <span className='ml-2'>Download your copy</span>
                  </button>
                </>
              )}
            </BoxNoShadowLayout>
          </div>
        </>
      ) : null}
    </>
  )
}

export default QuickStart
