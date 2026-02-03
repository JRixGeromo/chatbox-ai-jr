import React, { useEffect, useState, ChangeEvent, DragEvent, FormEvent } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  setAccountInformation,
  signInToAccount,
  setUserAuthState,
  setUserSignUpState,
} from '../../store/userSlice'
import { setIsLoadingUtils } from '../../store/utilsSlice'
import { IRootState } from '../../store'
import { useRouter } from 'next/router'
import { getFirestore, collection, doc, setDoc, Timestamp } from 'firebase/firestore'
import { initFirebase } from '../../lib/firebase'
import Loader from '../../components/elements/Loader'
import { setPageTitle } from '../../store/configSlice'
import Link from 'next/link'
import BlankLayout from '@/components/layouts/BlankLayout'
import { createUserWithEmailAndPassword } from 'firebase/auth'
import { getAuth } from 'firebase/auth'
import CheckBox from '../../components/elements/CheckBox'
import Confirmation from '@/components/elements/Confirmation'

const SignupUser = () => {
  initFirebase()
  const auth = getAuth()
  const db = getFirestore()

  const handleChangeEvent = (e: React.ChangeEvent<HTMLInputElement>) => {}

  interface AcctInformation {
    email: string
    fullname: string
    position: string
    currentPainPoint: string
    desiredFeatures: string
    optInForUpdates: boolean
    user_type: string
  }
  const [password, setPassword] = React.useState('')
  const [repeatPassword, setRepeatPassword] = React.useState('')

  const [isMounted, setIsMounted] = useState(false)
  const [urlSignUp, setUrlSignUp] = useState<any>(null)
  const [isPasswordMatch, setIsPasswordMatch] = useState(true)
  const [accountInfo, setAccountInfo] = React.useState<AcctInformation>({
    email: '',
    fullname: '',
    position: '',
    currentPainPoint: '',
    desiredFeatures: '',
    optInForUpdates: false,
    user_type: '',
  })

  const router = useRouter()
  const dispatch = useDispatch()

  useEffect(() => {
    if (router.isReady) {
      setUrlSignUp(router.query)
    }
  }, [router.isReady])

  useEffect(() => {
    if (urlSignUp) {
      if (router.query.e && router.query.t) {
        setUrlSignUp(router.query)
      }
    }
  }, [urlSignUp])

  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    if (isMounted) {
      dispatch(setIsLoadingUtils(false))
      dispatch(setUserSignUpState(null))
      dispatch(setUserAuthState(null))
      dispatch(setAccountInformation(null))
    }
  }, [isMounted])

  const saveAccountInfo = async (userEmail: string, userId: string) => {
    if (urlSignUp.e && urlSignUp.t) {
      const toSave = {
        ...accountInfo,
        account_email: urlSignUp.e,
        user_type: 'user',
        time_stamp: Timestamp.fromDate(new Date()),
        doc_id: 'account',
        uid: userId,
      }
      dispatch(setAccountInformation(toSave))
      const temp = collection(db, 'users')
      await setDoc(doc(temp, userEmail), toSave)
    } else {
      Confirmation('error', 'Malformed link, please try again')
    }
    // To update
    /*
    await updateDoc(doc(db, userEmail, "accountInformation"), {
        objectExample: {
            address: {
            billing: {
                address: "",
            },
            home: {
                address: "",
            }
        }
        }
        });
        */
  }
  const acctInformation: any = useSelector((state: IRootState) => state.userSlice.acctInformation)
  let utilIsLoading: any = useSelector((state: IRootState) => state.utilsSlice.utilIsLoading)
  const registerUser = (e: React.FormEvent<HTMLButtonElement>) => {
    e.preventDefault()
    dispatch(setIsLoadingUtils(true))

    if (urlSignUp.e && urlSignUp.t) {
      // also check if the main account is still exist, if now throw an error
      createUserWithEmailAndPassword(auth, accountInfo.email, password)
        .then((userCredential) => {
          const u = {
            ...userCredential.user,
            user_type: 'user',
            paid: false,
            account_email: accountInfo.email,
          }
          dispatch(setUserAuthState(u))
          dispatch(setUserSignUpState(userCredential.user))
          saveAccountInfo(accountInfo.email, userCredential.user.uid)
          router.push({
            pathname: '/',
            query: { uid: userCredential.user.uid, email: accountInfo.email },
          })
        })
        .catch((error) => {
          console.log('error')
          const errorMessage = error.message
          Confirmation('error', errorMessage)
          // alert(`${errorMessage}`)
          dispatch(setIsLoadingUtils(false))
        })
    } else {
      Confirmation('error', 'Malformed link, please try again')
    }
  }

  useEffect(() => {
    dispatch(setPageTitle('Sign up'))
  })

  useEffect(() => {
    setIsPasswordMatch(true)
    setIsPasswordMatch(password === repeatPassword)
  }, [password, repeatPassword])

  return (
    <>
      {/* <div className="min-h-screen items-center justify-center bg-[url('/assets/images/map.svg')] bg-cover bg-center dark:bg-[url('/assets/images/map-dark.svg')]"> */}
      <div className='relative max-h-screen' style={{ backgroundColor: '#fafafa' }}>
        <div
          className='right-0 h-[10vh] hidden md:block'
          style={{ position: 'absolute', right: 10, top: 0, zIndex: 9999 }}
        >
          <div className='w-20 ml-auto p-10 inline'>
            <div className='grid grid-cols-3'>
              <div className='text-right -ml-10'>Already a member?</div>
              <div className='ml-auto'>
                <Link href='/auth/login'>
                  <button type='submit' className='btn btn-warning -mt-3 ml-4'>
                    Log in
                  </button>
                </Link>
              </div>
              <div className='ml-auto'>
                <img
                  className='inline w-20 ltr:-ml-1 rtl:-mr-1 -mt-7'
                  src='/assets/images/logo.png'
                  alt='logo'
                />
              </div>
            </div>
          </div>
        </div>
        <div className='flex min-h-screen'>
          <div className='relative flex w-full items-center justify-center lg:w-100'>
            <div className='panel w-3/5 max-w-[640px]'>
              {/* <div className="panel m-6 w-full max-w-lg sm:w-[480px]"> */}
              <h3 className='mb-14 text-center text-[#000000] text-4xl font-bold'>User Sign up</h3>
              <div className='mb-5'>
                <form onSubmit={(e: any) => registerUser(e)}>
                  <h2 className='mb-1 text-2xl text-[#000000]'>
                    Account Credential <span className='text-[red]'>*</span>{' '}
                  </h2>
                  <div className='grid md:grid-cols-2 md:gap-6'>
                    <div className='relative z-0 w-full mb-1 group'>
                      <div>
                        <div className='w-full mb-2'>
                          <input
                            id='email'
                            type='email'
                            className='form-input'
                            placeholder='Email'
                            value={accountInfo.email}
                            onChange={(e) =>
                              setAccountInfo({ ...accountInfo, email: e.target.value })
                            }
                            required
                          />
                        </div>
                      </div>
                    </div>
                    <div className='relative z-0 w-full mb-1 group'>
                      <div>
                        <div className='w-full mb-2'>
                          <input
                            id='contactName'
                            type='text'
                            className='form-input'
                            placeholder='Contact Name'
                            value={accountInfo.fullname}
                            onChange={(e) =>
                              setAccountInfo({ ...accountInfo, fullname: e.target.value })
                            }
                            required
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className='grid md:grid-cols-2 md:gap-6'>
                    <div className='relative z-0 w-full mb-1 group'>
                      <div>
                        <div className='w-full mb-2'>
                          <input
                            id='password'
                            type='password'
                            className={isPasswordMatch ? 'form-input' : 'form-input text-red-700'}
                            placeholder='Password'
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                          />
                        </div>
                      </div>
                    </div>
                    <div className='relative z-0 w-full mb-6 group'>
                      <div>
                        <div className='w-full mb-2'>
                          <input
                            id='password-repeat'
                            type='password'
                            className={isPasswordMatch ? 'form-input' : 'form-input text-red-700'}
                            placeholder='Repeat password'
                            value={repeatPassword}
                            onChange={(e) => setRepeatPassword(e.target.value)}
                            required
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* <div className='grid md:grid-cols-2 mb-4 md:gap-6'>
                    <div className='relative z-0 w-full mb-6 group'>
                      <div>
                        <h3 className='mb-1 text-2xl'>Personal Information <span className='text-[red]'>*</span>{' '}</h3>
                        <div className='w-full mb-2'>
                          <input
                            id='contactName'
                            type='text'
                            className='form-input'
                            placeholder='Contact Name'
                            value={accountInfo.fullname}
                            onChange={(e) =>
                              setAccountInfo({ ...accountInfo, fullname: e.target.value })
                            }
                            required
                          />
                        </div>
                      </div>
                    </div>
                  </div> */}

                  <div className='relative z-0 w-full mb-1 group'>
                    <div>
                      <h3 className='text-2xl text-[#000000]'>Optional: Help Us Improve </h3>
                    </div>
                  </div>
                  <div className='grid md:grid-cols-2 md:gap-6'>
                    <div className='relative z-0 w-full group'>
                      <div className='w-full mb-2'>
                        <textarea
                          id='info1'
                          rows={3}
                          className='block p-2.5 w-full text-sm text-gray-900 bg-gray-50 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500'
                          placeholder='Current pain points'
                          value={accountInfo.currentPainPoint}
                          onChange={(e) =>
                            setAccountInfo({ ...accountInfo, currentPainPoint: e.target.value })
                          }
                        ></textarea>
                      </div>
                    </div>
                    <div className='relative z-0 w-full group'>
                      <div className='w-full mb-2'>
                        <textarea
                          id='info2'
                          rows={3}
                          className='block p-2.5 w-full text-sm text-gray-900 bg-gray-50 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500'
                          placeholder='Desired features'
                          value={accountInfo.desiredFeatures}
                          onChange={(e) =>
                            setAccountInfo({ ...accountInfo, desiredFeatures: e.target.value })
                          }
                        ></textarea>
                      </div>
                    </div>
                  </div>
                  <div className='relative z-0 w-full mb-5 group mt-5'>
                    <div className='w-full mb-5'>
                      <label className='cursor-pointer'>
                        <CheckBox
                          handleChange={handleChangeEvent}
                          isChecked={accountInfo.optInForUpdates}
                          label='Opt in for our newsletter for AI developments'
                        />
                      </label>
                    </div>
                    <button
                      type='submit'
                      className='btn btn-warning'
                      disabled={!isPasswordMatch}
                      // onClick={(e) => registerUser(e)}
                    >
                      Proceed
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
SignupUser.getLayout = (page: any) => {
  return <BlankLayout>{page}</BlankLayout>
}
export default SignupUser
