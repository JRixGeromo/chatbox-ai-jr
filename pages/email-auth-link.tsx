import React, { useEffect, useState, FormEvent } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { setPageTitle } from '../store/configSlice'
import { setIsLoadingUtils } from '../store/utilsSlice'
import { useRouter } from 'next/router'
import { initFirebase } from '../lib/firebase'
import Confirmation from '@/components/elements/Confirmation'
import { IRootState } from '../store'
import Loader from '../components/elements/Loader'
import { getAuth, onAuthStateChanged, sendSignInLinkToEmail } from 'firebase/auth'

interface EmailAuthLinkProps {}

const EmailAuthLink: React.FC<EmailAuthLinkProps> = () => {
  initFirebase()
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [isMounted, setIsMounted] = useState(false)
  const dispatch = useDispatch()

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
      // if (appUser === null) {
      //   router.push('/auth/login')
      // }
    }
  }, [isMounted])

  // endof: check auth block
  /////////////////////////////////

  useEffect(() => {
    dispatch(setPageTitle('Signup Email Link'))
  })

  const handleSend = async (e: FormEvent<HTMLButtonElement>) => {
    e.preventDefault()

    dispatch(setIsLoadingUtils(true))

    const response = await fetch('/api/Send', {
      method: 'POST',
      body: JSON.stringify({
        email: email,
        url: window.location.origin + '/auth/signup-user?t=u&e=' + appUser?.email,
        feature: 'invite-user',
      }),
    })
      .then((res) => {
        if (!res.ok) {
          res.text().then((err) => {
            Confirmation('error', 'Failed to send an invitation email link, please try again')
            dispatch(setIsLoadingUtils(false))
          })
        } else {
          res.json().then(async (data) => {
            // firebase deletion
            Confirmation('success', 'Invitation email link successfully sent!')
            dispatch(setIsLoadingUtils(false))
          })
        }
      })
      .catch((err) => console.error(err))
  }

  return (
    <>
      {utilIsLoading ? (
        <Loader />
      ) : (
        <>
          <div style={{ margin: 'auto', maxWidth: '1200px' }}>
            <div className='flex h-[80vh]'>
              <div className='relative flex w-full items-center justify-center lg:w-100'>
                <div className='panel w-4/5 max-w-[400px]'>
                  {/* <div className="grid md:grid-cols-2 md:gap-6"> */}
                  <div className='w-full items-center justify-center'>
                    <div className='w-5/5 p-5 max-w-[400px]'>
                      <h2 className='mb-5 text-2xl font-bold text-[#000000] text-center'>
                        Invite User
                      </h2>
                      <p className='mb-7 text-[#000000]'>Send a Sign Up link email to user</p>
                      <form className='space-y-5'>
                        <div>
                          <input
                            id='email'
                            type='email'
                            className='form-input'
                            placeholder='Enter Email'
                            onChange={(e) => setEmail(e.target.value)}
                          />
                        </div>
                        <button
                          type='submit'
                          className='btn btn-warning'
                          onClick={(e) => handleSend(e)}
                        >
                          Send
                        </button>
                      </form>
                    </div>
                  </div>
                  {/* </div> */}
                </div>
              </div>
            </div>

            {/* </div > */}
          </div>
        </>
      )}
    </>
  )
}

export default EmailAuthLink
