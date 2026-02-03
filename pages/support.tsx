import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { IRootState } from '../store'
import { useRouter } from 'next/router'
import ShadowedBox from '../components/elements/ShadowedBox'
import Link from 'next/link'
import { setPageTitle } from '../store/configSlice'

const Support = () => {
  const router = useRouter()
  const dispatch = useDispatch()
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    dispatch(setPageTitle('Support'))
  })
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
      // if (appUser === null) {
      //   router.push('/auth/login')
      // }
    }
  }, [isMounted])

  // endof: check auth block
  /////////////////////////////////

  return (
    <div>
      <h1 className='text-[#000000] mb-5'>Training</h1>
      <ShadowedBox>
        <div className='grid md:grid-cols-2 md:gap-6 p-3'>
          <div>
            <h3 className='mb-5 text-[#000000] text-[20px]'>
              Looking to become a doja power user?
            </h3>
            <p className='text-[#000000]'>
              Check out our training library for best practices for using doja.ai
            </p>
          </div>
          <div>
            <div className='w-48 ml-auto p-5'>
              <Link href=''>
                <button type='submit' className='btn btn-primary w-[150px]'>
                  View Training
                </button>
              </Link>
            </div>
          </div>
        </div>
      </ShadowedBox>
      <ShadowedBox>
        <div className='grid md:grid-cols-2 md:gap-6 p-3'>
          <div>
            <h3 className='mb-5 text-[#000000] text-[20px]'>Got questions about using doja? </h3>
            <p className='text-[#000000]'>
              We've compiled a list of common FAQs for you to get an instant answer
            </p>
          </div>
          <div>
            <div className='w-48 ml-auto p-5'>
              <Link href=''>
                <button type='submit' className='btn btn-primary w-[150px]'>
                  Troubleshoot
                </button>
              </Link>
            </div>
          </div>
        </div>
      </ShadowedBox>
      <ShadowedBox>
        <div className='grid md:grid-cols-2 md:gap-6 p-3'>
          <div>
            <h3 className='mb-5 text-[#000000] text-[20px]'>
              Need support and want to speak to the team?
            </h3>
            <p className='text-[#000000]'>
              Jump on a live chat with us so we can solve your issues
            </p>
          </div>
          <div>
            <div className='w-48 ml-auto p-5'>
              <Link href=''>
                <button type='submit' className='btn btn-primary w-[150px]'>
                  Live Chat
                </button>
              </Link>
            </div>
          </div>
        </div>
      </ShadowedBox>
    </div>
  )
}

export default Support
