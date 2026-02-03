import React, { useEffect, useState, ChangeEvent, DragEvent, FormEvent } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { setAccountInformation, signInToAccount } from '../../store/userSlice'
import { IRootState } from '../../store'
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
  setDoc,
  updateDoc,
  orderBy,
  Timestamp,
} from 'firebase/firestore'
import { initFirebase } from '../../lib/firebase'
import BoxNoShadowLayout from '../../components/elements/BoxNoShadow'

import { setPageTitle } from '../../store/configSlice'
import Link from 'next/link'
import BlankLayout from '@/components/layouts/BlankLayout'
import { sendPasswordResetEmail } from 'firebase/auth'
import { getAuth } from 'firebase/auth'
import CheckBox from '../../components/elements/CheckBox'
import FormWrapper from '@/components/layouts/FormWrapper'

import Confirmation from '@/components/elements/Confirmation'

const PasswordReset = () => {
  initFirebase()
  const auth = getAuth()
  const dispatch = useDispatch()
  useEffect(() => {
    dispatch(setPageTitle('Password Reset'))
  })
  const router = useRouter()

  const [email, setEmail] = React.useState('')

  const sendEmail = (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
    e.preventDefault()
    sendPasswordResetEmail(auth, email)
      .then(() => {
        console.log('password reset email sent')
        Confirmation('success', 'Reset password email sent, please check your email to reset.')
      })
      .catch((error) => {
        Confirmation('error', 'Email not found')
        // ..
      })
  }

  return (
    <div
      className='flex min-h-screen items-center justify-center'
      style={{ backgroundColor: '#e1e1e1' }}
    >
      <div className='panel m-6 w-full max-w-lg sm:w-[480px] pb-10'>
        <img
          className='absolute top-0 right-0 h-9 w-auto'
          src='/assets/images/dojagroup.png'
          alt='logo'
        />
        <h1 className='mb-8 text-center text-4xl font-bold mt-10'>Reset Password</h1>
        <p className='mb-7'>Enter your email and reset your password</p>
        <form className='space-y-5' onSubmit={(e: any) => sendEmail(e)}>
          <div className='mb-10'>
            <input
              id='email'
              type='email'
              className='form-input'
              placeholder='Enter Email'
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          {/* <button type='submit' className='btn btn-warning' onClick={(e) => sendEmail(e)}> */}
          <button type='submit' className='btn btn-warning w-full'>
            Submit
          </button>
        </form>
        <p className='text-center mt-5'>
          Dont&apos;t have an account ?
          <Link
            href='/auth/signup'
            className='font-bold text-primary hover:underline ltr:ml-1 rtl:mr-1'
          >
            Sign Up
          </Link>
        </p>
        <p className='text-center mt-5'>
          Or
          <Link
            href='/auth/login'
            className='font-bold text-primary hover:underline ltr:ml-1 rtl:mr-1'
          >
            Sign In
          </Link>{' '}
          to your account
        </p>
      </div>
    </div>
  )
}
PasswordReset.getLayout = (page: any) => {
  return <BlankLayout>{page}</BlankLayout>
}
export default PasswordReset
