import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import { signOutFromAccount } from '../../store/userSlice'
import Loader from '../../components/elements/Loader'
import { getAuth } from 'firebase/auth'
import BlankLayout from '@/components/layouts/BlankLayout'
import { useSession, signIn, signOut, getSession } from 'next-auth/react'
import { IRootState } from '../../store'
import { useDispatch, useSelector } from 'react-redux'

const SignMeOut = () => {
  const router = useRouter()
  const dispatch = useDispatch()
  const [isMounted, setIsMounted] = useState(false)

  // const auth = getAuth()

  const appUser: any = useSelector((state: IRootState) => state.userSlice.appUser)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    if (isMounted) {
      signOut()
      dispatch(signOutFromAccount())
      // router.push('/auth/login')
    }
  }, [isMounted])

  // useEffect(() => {
  //   if (appUser === null) {
  //     router.push('/auth/login')
  //   }
  // }, [appUser])

  return (
    <>
      <Loader />
    </>
  )
}

SignMeOut.getLayout = (page: any) => {
  return <BlankLayout>{page}</BlankLayout>
}

export default SignMeOut
