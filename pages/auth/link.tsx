import React, { useEffect, useState, ChangeEvent, DragEvent, FormEvent, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { setAccountInformation, setUserAuthState } from '../../store/userSlice'
import { setIsLoadingUtils } from '../../store/utilsSlice'
import { setPageTitle } from '../../store/configSlice'
import { IRootState } from '../../store'
import { useRouter } from 'next/router'
import {
  getFirestore,
  collection,
  addDoc,
  query,
  where,
  getDocs,
  getDoc,
  deleteDoc,
  doc,
  setDoc,
  updateDoc,
  orderBy,
  Timestamp,
  getDocsFromCache,
} from 'firebase/firestore'
import { initFirebase } from '../../lib/firebase'
import BoxNoShadowLayout from '../../components/elements/BoxNoShadow'
import Confirmation from '@/components/elements/Confirmation'
import Swal from 'sweetalert2'
import {
  getAuth,
  isSignInWithEmailLink,
  signInWithEmailLink,
  sendSignInLinkToEmail,
  sendPasswordResetEmail,
} from 'firebase/auth'
import BlankLayout from '@/components/layouts/BlankLayout'

const AuthLink = () => {
  initFirebase()
  const auth = getAuth()
  const db = getFirestore()
  const router = useRouter()

  const [emailAdd, setEmailAdd] = useState('')
  const [isMounted, setIsMounted] = useState(false)

  const dispatch = useDispatch()

  useEffect(() => {
    dispatch(setPageTitle('Email Authentication Link'))
  })
  let email: any = null
  const authLinkCheck = () => {
    // Confirm the link is a sign-in with email link.
    if (isSignInWithEmailLink(auth, window.location.href)) {
      // Additional state parameters can also be passed via URL.
      // This can be used to continue the user's intended action before triggering
      // the sign-in operation.
      // Get the email if available. This should be available if the user completes
      // the flow on the same device where they started it.
      email = window.localStorage.getItem('emailForSignIn')
      /*
      if (!email) {
        // User opened the link on a different device. To prevent session fixation
        // attacks, ask the user to provide the associated email again. For example:
        email = window.prompt('Please provide your email for confirmation')
      }
      */

      // The client SDK will parse the code from the link for you.

      if (email) {
        signInWithEmailLink(auth, email, window.location.href)
          .then((result) => {
            // Clear email from storage.
            window.localStorage.removeItem('emailForSignIn')
            saveUserInfo(result)

            // if (result.user) {
            //   console.log('result.user - new', result.user)
            // } else {
            //   console.log('result.user - old', result.user)
            // }
            // You can access the new user via result.user
            // Additional user info profile not available via:
            // result.additionalUserInfo.profile == null
            // You can check if the user is new or existing:
            // result.additionalUserInfo.isNewUser
            // console.log("result.additionalUserInfo.isNewUser")
            // console.log(result.additionalUserInfo.isNewUser)
            // console.log(result.user)
          })
          .catch((error) => {
            Confirmation('error', error.message)
            // Some error occurred, you can inspect the code: error.code
            // Common errors could be invalid email and invalid or expired OTPs.
          })
      }
      // else {
      //   setEmailAdd(email)
      // }
    }
  }

  const authLinkSend = (e: FormEvent<HTMLButtonElement>) => {
    dispatch(setIsLoadingUtils(true))
    e.preventDefault()
    // The client SDK will parse the code from the link for you.
    signInWithEmailLink(auth, emailAdd, window.location.href)
      .then((result) => {
        saveUserInfo(result)
      })
      .catch((error) => {
        Confirmation('error', error.message)
        // Some error occurred, you can inspect the code: error.code
        // Common errors could be invalid email and invalid or expired OTPs.
      })
  }

  const saveUserInfo = async (result: any) => {
    console.log('result', result.user)
    try {
      console.log('result email', result.user.email)
      const userRef: any = collection(db, result.user.email + '-account')
      const querySnapshot = await getDocsFromCache(userRef)
      const toSave = {
        account_email: router.query.e,
        email: result.user.email,
        user_type: 'user',
        time_stamp: Timestamp.fromDate(new Date()),
        doc_id: 'account',
        uid: result.user.uid,
      }
      dispatch(setUserAuthState(result.user))
      dispatch(setAccountInformation(toSave)) // store all account info for possible later use
      if (querySnapshot.empty) {
        dispatch(setAccountInformation(toSave))
        await setDoc(doc(userRef, result.user.uid), toSave)
      }
      await sendPasswordResetEmail(auth, result.user.email)
        .then(() => {
          Confirmation(
            'Success',
            'We have sent a reset your password link email to ' +
              result.user.email +
              ' for your security.',
          )
        })
        .catch((error) => {
          Confirmation('error', error)
        })
      dispatch(setIsLoadingUtils(false))
      router.push('/')
    } catch (error) {
      console.error('Error uploading file:', error)
      Confirmation('Error', 'Link login failed! ' + error)
    }
  }

  /////////////////////////////////
  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    if (isMounted) {
      authLinkCheck()
    }
  }, [isMounted])
  /////////////////////////////////
  return (
    // <div className="min-h-screen items-center justify-center bg-[url('/assets/images/map.svg')] bg-cover bg-center dark:bg-[url('/assets/images/map-dark.svg')]">
    <div className='relative max-h-screen' style={{ backgroundColor: '#fafafa' }}>
      <div className='flex min-h-screen'>
        <div className='relative flex w-full items-center justify-center lg:w-100'>
          <div className='panel w-3/5 max-w-[480px]'>
            <div className='relative flex w-full items-center justify-center'>
              <div className='w-5/5 p-5 md:p-10 max-w-[500px]'>
                <h2 className='text-[#000000] text-3xl font-bold'>Welcome to DOJA-AI</h2>
                {!email ? (
                  <>
                    <div className='w-5/5 p-5 md:p-10 max-w-[500px]'>
                      {/* <h2 className='mb-5 text-2xl font-bold text-[#000000]'>Invite User</h2> */}
                      <p className='mb-7 text-[#000000]'>
                        Please provide your email for confirmation
                      </p>
                      <form className='space-y-5'>
                        <div>
                          <input
                            id='email'
                            type='email'
                            className='form-input'
                            placeholder='Enter Email'
                            value={emailAdd}
                            onChange={(e) => setEmailAdd(e.target.value)}
                          />
                        </div>
                        <button
                          type='submit'
                          className='btn btn-warning'
                          onClick={(e) => authLinkSend(e)}
                        >
                          Send
                        </button>
                      </form>
                    </div>
                  </>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

AuthLink.getLayout = (page: any) => {
  return <BlankLayout>{page}</BlankLayout>
}
export default AuthLink
