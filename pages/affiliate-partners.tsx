import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { IRootState } from '../store'
import { useRouter } from 'next/router'

import Link from 'next/link'
import { setPageTitle } from '../store/configSlice'
import BoxNoShadow from '../components/elements/BoxNoShadow'
import ShadowedBox from '../components/elements/ShadowedBox'

import Icons from '../components/elements/Icons'

const AffiliatePartners = () => {
  const router = useRouter()
  const [isMounted, setIsMounted] = useState(false)
  const dispatch = useDispatch()

  useEffect(() => {
    dispatch(setPageTitle('Become a Partner'))
  })

  const appUser: any = useSelector((state: IRootState) => state.userSlice.appUser)
  let utilIsLoading: any = useSelector((state: IRootState) => state.utilsSlice.utilIsLoading)
  const isRtl =
    useSelector((state: IRootState) => state.themeConfig.rtlClass) === 'rtl' ? true : false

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
      {/*<h3 className='mb-5 text-3xl font-bold justify-center text-center text-[#000000]'>
        Refer The #1 Platform To Others & Earn
      </h3>*/}
      <h1 className='text-[#000000] mb-5'>Become a Partner</h1>
      <div>
        <h2 className='mt-14 mb-5 text-2xl justify-center text-center text-[#000000]'>
          How does it work?
        </h2>
        <div className='grid md:grid-cols-3 md:gap-6 p-3'>
          <ShadowedBox h={175}>
            <span style={{ position: 'absolute', right: 20 }}>
              <Icons i={'24|link'} />
            </span>
            <div className='p-4'>
              <h3 className='mt-4 mb-5 text-[#000000] text-[20px]'>Get a unique link</h3>
              {/* <p>
                Apply to be a Partner and you'll get a unique referral link that tracks who clicked
                and signed up.
              </p> */}
            </div>
          </ShadowedBox>

          <ShadowedBox h={175}>
            <span style={{ position: 'absolute', right: 20 }}>
              <Icons i={'24|share'} />
            </span>
            <div className='p-4'>
              <h3 className='mt-4 mb-5 text-[#000000] text-[20px]'>Share your link</h3>
              {/* <p>Refer CustomGPT to your friends, followers, and clients</p> */}
            </div>
          </ShadowedBox>

          <ShadowedBox h={175}>
            <span style={{ position: 'absolute', right: 20 }}>
              <Icons i={'24|money'} />
            </span>
            <div className='p-4'>
              <h3 className='mt-4 mb-5 text-[#000000] text-[20px]'>Earn Money!</h3>
              {/* <p>
                Every month your referrals subscription renews, you'll get 15% commission for the
                first 2 years.
              </p> */}
            </div>
          </ShadowedBox>
        </div>
      </div>

      {/* <div>
        <h3 className='mt-14 mb-5 text-2xl font-bold justify-center text-center text-[#000000]'>
          Who should become a partner?
        </h3>
        <div className='grid md:grid-cols-3 md:gap-6 p-3'>
          <ShadowedBox h={175}>
            <span style={{ position: 'absolute', right: 20 }}>
              <Icons i={'24|entrepreneur'} />
            </span>
            <div className='p-4'>
              <h3 className='mt-4 mb-5 text-[#000000] text-[20px] font-bold'>
                Entrepreneurs with complementary offers
              </h3>
              <p>Does your business have complementary products and audiences? Perfect!</p>
            </div>
          </ShadowedBox>

          <ShadowedBox h={175}>
            <span style={{ position: 'absolute', right: 20 }}>
              <Icons i={'24|marketers'} />
            </span>
            <div className='p-4'>
              <h3 className='mt-4 mb-5 text-[#000000] text-[20px] font-bold'>
                Influencers and Professional Affiliate Marketers
              </h3>
              <p>Do you professionally promote products via content or ads? Great!</p>
            </div>
          </ShadowedBox>

          <ShadowedBox h={175}>
            <span style={{ position: 'absolute', right: 20 }}>
              <Icons i={'24|consultant'} />
            </span>
            <div className='p-4'>
              <h3 className='mt-4 mb-5 text-[#000000] text-[20px] font-bold'>
                Agencies, freelancers, and consultants
              </h3>
              <p>
                Your clients will build ChatGPT with their own business content and you'll get
                recurring commission!
              </p>
            </div>
          </ShadowedBox>
        </div>
      </div> */}
      <div className='flex items-center justify-center'>
        <Link
          href={{
            pathname: '/typeform',
          }}
        >
          <button type='submit' className='btn btn-primary'>
            Become A Partner
          </button>
        </Link>
      </div>
    </div>
  )
}

export default AffiliatePartners
