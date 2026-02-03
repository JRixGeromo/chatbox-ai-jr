import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { setIsLoadingUtils } from '../../store/utilsSlice'
import { IRootState } from '../../store'
import { useRouter } from 'next/router'
import Loader from '../../components/elements/Loader'
import Link from 'next/link'
import { signOutFromAccount } from '../../store/userSlice'
import { setPageTitle } from '../../store/configSlice'
import BlankLayout from '@/components/layouts/BlankLayout'
import CheckBox from '../../components/elements/CheckBox'
import Confirmation from '@/components/elements/Confirmation'
import { validateUSPostalCode } from '../../components/utilities/validateUSPostalCode'
import { validateUKPostalCode } from '../../components/utilities/validateUKPostalCode'
import PostalCodeInput from '../../components/PostalCodeInput'
import Icons from '../../components/elements/Icons'
import { useSession, signIn, signOut, getSession } from 'next-auth/react'
import { CheckAuth } from '../../services/CheckAuth'
import { DeleteDoc } from '../../services/llm/DeleteDoc'

import { signInWithEmailAndPassword } from 'firebase/auth'
import { getAuth } from 'firebase/auth'

const Login = () => {
  const { data: session } = useSession()
  const dispatch = useDispatch()
  const [isMounted, setIsMounted] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [repassword, setRepassword] = useState('')

  const router = useRouter()
  const auth = getAuth()

  const isDark =
    useSelector((state: IRootState) => state.themeConfig.theme) === 'dark' ? true : false
  const utilIsLoading = useSelector((state: IRootState) => state.utilsSlice.utilIsLoading)
  const appUser: any = useSelector((state: IRootState) => state.userSlice.appUser)

  useEffect(() => {
    dispatch(setPageTitle('Login'))
  })

  const [errorMessage, setErrorMessage] = useState('')

  const loginUser = async (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
    e.preventDefault()

    // Clear previous error messages
    /*
    setErrorMessage('');
    if (password !== repassword) {
      setErrorMessage('Passwords do not match');
      return;  // exit out of the function if passwords don't match
    }
    */

    signInWithEmailAndPassword(auth, email, password)
      .then(async (userCredential) => {
        dispatch(setIsLoadingUtils(true))
        let manualLogin: any = userCredential.user
        CheckAuth(null, dispatch, router, manualLogin, 'login')
      })
      .catch((error) => {
        const errorMessage = error.message
        Confirmation('error', errorMessage)
        dispatch(setIsLoadingUtils(false))
      })
  }

  useEffect(() => {
    if (session) {
      dispatch(setIsLoadingUtils(true))
      CheckAuth(session, dispatch, router)
    } else {
      dispatch(setIsLoadingUtils(false))
    }
  }, [session])

  return (
    <>
      {utilIsLoading ? (
        <Loader />
      ) : (
        <div
          className='flex min-h-screen items-center justify-center '
          style={{ backgroundColor: '#e1e1e1' }}
        >
          <div className='panel m-6 w-full max-w-lg sm:w-[480px]'>
            <img
              className='absolute top-0 right-0 h-9 w-auto'
              src='/assets/images/dojagroup.png'
              alt='logo'
            />
            <h1 className='mb-8 text-center text-4xl font-bold'>Sign In</h1>
            {errorMessage && <div className='text-red-500 text-center mb-4'>{errorMessage}</div>}
            <form
              className='space-y-5 mb-2'
              // onSubmit={(e) => {
              //   e.preventDefault()
              //   console.log('Email:', email, 'Password:', password)
              // }}
            >
              <div>
                <label htmlFor='email'>Email</label>
                <input
                  id='email'
                  type='email'
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className='form-input'
                  placeholder='Enter Email'
                />
              </div>
              <div>
                <label htmlFor='password'>Password</label>
                <input
                  id='password'
                  type='password'
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className='form-input'
                  placeholder='Enter Password'
                />
              </div>
              <button
                type='submit'
                className='btn btn-primary w-full'
                onClick={(e) => loginUser(e)}
              >
                SIGN IN
              </button>
            </form>

            <p className='text-center'>
              Dont&apos;t have an account ?
              <Link
                href='/auth/signup'
                className='font-bold text-primary hover:underline ltr:ml-1 rtl:mr-1'
              >
                Sign Up
              </Link>
            </p>
            <p className='text-center'>
              Forgot password
              <Link
                href='/auth/password-reset'
                className='font-bold text-primary hover:underline ltr:ml-1 rtl:mr-1'
              >
                Click to Reset
              </Link>
            </p>

            <div className='relative my-7 h-5 text-center before:absolute before:inset-0 before:m-auto before:h-[1px] before:w-full before:bg-[#ebedf2] dark:before:bg-[#253b5c]'>
              <div className='relative z-[1] inline-block bg-white px-2 font-bold text-white-dark dark:bg-black'>
                <span>OR</span>
              </div>
            </div>
            <ul className='mb-5 flex justify-center gap-2 sm:gap-5'>
              <li>
                <button
                  onClick={() => {
                    dispatch(setIsLoadingUtils(true))
                    signIn('google')
                  }}
                  type='button'
                  className='btn flex gap-1 bg-white-dark/30 text-black shadow-none hover:bg-white dark:border-[#253b5c] dark:bg-transparent dark:text-white dark:hover:bg-[#1b2e4b] sm:gap-2 '
                >
                  <Icons i={'24|google'} />
                  Google
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    dispatch(setIsLoadingUtils(true))
                    signIn('twitter')
                  }}
                  type='button'
                  className='btn flex gap-1 bg-white-dark/30 text-black shadow-none hover:bg-white dark:border-[#253b5c] dark:bg-transparent dark:text-white dark:hover:bg-[#1b2e4b] sm:gap-2'
                >
                  <Icons i={'24|twitter'} />
                  Twitter
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    dispatch(setIsLoadingUtils(true))
                    signIn('linkedin')
                  }}
                  type='button'
                  className='btn flex gap-1 bg-white-dark/30 text-black shadow-none hover:bg-white dark:border-[#253b5c] dark:bg-transparent dark:text-white dark:hover:bg-[#1b2e4b] sm:gap-2'
                >
                  <Icons i={'24|linkedin'} />
                  LinkedIn
                </button>
              </li>
            </ul>
          </div>
        </div>
      )}
    </>
  )
}
Login.getLayout = (page: any) => {
  return <BlankLayout>{page}</BlankLayout>
}
export default Login
