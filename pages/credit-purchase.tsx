import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { setIsLoadingUtils } from '../store/utilsSlice'
import { IRootState } from '../store'
import { useRouter } from 'next/router'

import { setPageTitle } from '../store/configSlice'
import Link from 'next/link'
import BlankLayout from '@/components/layouts/BlankLayout'
import AnimatedBox from '../components/elements/AnimatedBox'
import { selectPlan } from '../store/userSlice'
import DefaultLayout from '@/components/layouts/DefaultLayout'
let f: any = null
const CreditPurchase = () => {
  const [promoCode, setPromoCode] = useState('')
  const [promoCodeCorrect, setPromoCodeCorrect] = useState(false)
  const [promoCodeFound, setPromoCodeFound] = useState(0)
  const dispatch = useDispatch()
  useEffect(() => {
    dispatch(setPageTitle('Plans and Pricing'))
  })
  const router = useRouter()
  const signUpUser: any = useSelector((state: IRootState) => state.userSlice.signUpUser)
  let promoCodes: any = useSelector((state: IRootState) => state.utilsSlice.promoCodes)
  const validPromoCodes = process.env.NEXT_PUBLIC_PROMO_CODES?.split(',')

  useEffect(() => {
    if (promoCodes) {
      console.log('existingpromoCodes >>', promoCodes)
    }
  }, [promoCodes])

  useEffect(() => {
    if (promoCode) {
      const totalQtyForTargetPromoCode = filterAndSumPromoCode(promoCode)
      setPromoCodeFound(totalQtyForTargetPromoCode)
    }
    console.log('validPromoCodes >>', validPromoCodes)
    const filteredPCodes = validPromoCodes?.filter((code) => {
      let pcode = code.split(':')
      return pcode[0] === promoCode
    })
    if (filteredPCodes && filteredPCodes.length > 0) {
      setPromoCodeCorrect(true)
    } else {
      setPromoCodeCorrect(false)
    }
  }, [promoCode])

  // const filterAndSumPromoCode = (pCode: any) => {
  //   const filteredPromoCodes = promoCodes.filter((item: any) => item.promoCode === pCode)
  //   const totalQty = filteredPromoCodes.reduce((acc: any, item: any) => acc + item.qty, 0)
  //   return totalQty
  // }

  const filterAndSumPromoCode = (pCode: any) => {
    if (!promoCodes) return 0 // return 0 or some other appropriate value if promoCodes is null or undefined
    const filteredPromoCodes = promoCodes.filter((item: any) => item.promoCode === pCode)
    const totalQty = filteredPromoCodes.reduce((acc: any, item: any) => acc + item.qty, 0)
    return totalQty
  }

  useEffect(() => {
    if (router.query.f) {
      f = router.query.f
    }
  }, [signUpUser, router.isReady])

  const credits = {
    credit1: {
      plan_code: '1',
      price_id: process.env.NEXT_PUBLIC_PRODUCT_PID1,
      name: 'Credit',
      promo: 'Promocode + 10 credits',
      detail1: '1 credit = £0.15',
      detail2: 'Free support',
      price: '10',
      stripePrice: '1000',
      uid: router.query.uid,
      email: router.query.email,
    },
    credit2: {
      plan_code: '2',
      price_id: process.env.NEXT_PUBLIC_PRODUCT_PID2,
      name: 'Credit',
      promo: 'Promocode + 10 credits',
      detail1: '1 credit = £0.15',
      detail2: 'Free support',
      price: '50',
      stripePrice: '5000',
      uid: router.query.uid,
      email: router.query.email,
    },
    credit3: {
      plan_code: '3',
      price_id: process.env.NEXT_PUBLIC_PRODUCT_PID3,
      name: 'Credit',
      promo: 'Promocode + 10 credits',
      detail1: '1 credit = £0.15',
      detail2: 'Free support',
      price: '100',
      stripePrice: '10000',
      uid: router.query.uid,
      email: router.query.email,
    },
  }

  return (
    <>
      <div className='mb-5'>
        <div className='max-w-[960px] mx-auto mt-20 dark:text-white-dark'>
          <div className='mb-16'>
            <div>
              <span className='mb-4 text-5xl font-bold text-grey'>Credit Options</span>
            </div>

            <div>
              <div className='mb-10 mt-10'>
                <h3>Input your promo code:</h3>
                <input
                  type='text'
                  //className='form-input, text-xl w-full bg-white'
                  className={
                    promoCode === '' || (promoCodeCorrect && promoCodeFound === 0)
                      ? 'form-input, text-xl w-full bg-white border border-green-700'
                      : 'form-input, text-xl w-full bg-white border border-red-700'
                  }
                  placeholder='promo code'
                  value={promoCode}
                  onChange={(e) => {
                    setPromoCode(e.target.value)
                  }}
                />
                {promoCodeFound > 0 ? (
                  <div className='text-red-600'>
                    Promo code already entered, you cannot use multiple times
                  </div>
                ) : null}
                {!promoCodeCorrect && promoCode !== '' ? (
                  <div className='text-red-600'>Invalid Promo Code!</div>
                ) : null}
              </div>
            </div>
          </div>

          <div className='md:flex justify-between space-y-14 md:space-y-0 md:space-x-4 rtl:space-x-reverse'>
            <div className='border border-black dark:border-[#1b2e4b] rounded transition-all duration-300 group'>
              <div className='border-b border-white-light dark:border-[#1b2e4b] p-5 pt-0'>
                <span className='bg-white dark:bg-black text-[#3b3f5c] dark:text-white-light border-2 border-primary w-[70px] h-[70px] lg:w-[100px] lg:h-[100px] rounded flex justify-center items-center text-xl lg:text-3xl font-bold -mt-[30px] shadow-[0_0_15px_1px_rgba(113,106,202,0.20)] transition-all duration-300 group-hover:-translate-y-[10px]'>
                  £{credits.credit1.price}
                </span>
                {/* <h1 className='text-xl lg:text-3xl mt-4 mb-2.5'>{credits.credit1.name}</h1> */}
                <div className='mb-4 mt-4'>
                  <span className='mb-4 text-center text-2xl font-bold text-gray-600'>
                    {credits.credit1.name}
                  </span>
                </div>
                <p className='text-[15px] '>{credits.credit1.detail1}</p>
              </div>
              <div className=' bg-white p-5'>
                <ul className='space-y-2.5 mb-5 font-semibold'>
                  <li>{credits.credit1.detail2}</li>
                  <li className='min-w-[250px]'>{credits.credit1.promo}</li>
                </ul>
                <button
                  type='button'
                  className='btn btn-primary w-full'
                  disabled={!(promoCode === '' || promoCodeCorrect) || promoCodeFound > 0}
                  onClick={() => {
                    dispatch(selectPlan(credits.credit1))
                    router.push({
                      pathname: '/checkout',
                      query: { f: router.query.f, email: router.query.email, pc: promoCode },
                    })
                  }}
                >
                  Buy Now
                </button>
              </div>
            </div>
            <div className='border border-black dark:border-[#1b2e4b] rounded transition-all duration-300 group'>
              <div className='border-b border-white-light dark:border-[#1b2e4b] p-5 pt-0'>
                <span className='bg-white dark:bg-black text-[#3b3f5c] dark:text-white-light border-2 border-primary w-[70px] h-[70px] lg:w-[100px] lg:h-[100px] rounded flex justify-center items-center text-xl lg:text-3xl font-bold -mt-[30px] shadow-[0_0_15px_1px_rgba(113,106,202,0.20)] transition-all duration-300 group-hover:-translate-y-[10px]'>
                  £{credits.credit2.price}
                </span>
                {/* <h3 className='text-xl lg:text-2xl mt-4 mb-2.5'>{credits.credit2.name}</h3> */}
                <div className='mb-4 mt-4'>
                  <span className='mb-4 text-center text-2xl font-bold text-gray-600'>
                    {credits.credit2.name}
                  </span>
                </div>
                <p className='text-[15px] '>{credits.credit2.detail1}</p>
              </div>
              <div className=' bg-white p-5'>
                <ul className='space-y-2.5 mb-5 font-semibold'>
                  <li>{credits.credit2.detail2}</li>
                  <li className='min-w-[250px]'>{credits.credit2.promo}</li>
                </ul>
                <button
                  type='button'
                  className='btn btn-primary w-full'
                  disabled={!(promoCode === '' || promoCodeCorrect) || promoCodeFound > 0}
                  onClick={() => {
                    dispatch(selectPlan(credits.credit2))
                    router.push({
                      pathname: '/checkout',
                      query: { f: router.query.f, email: router.query.email, pc: promoCode },
                    })
                  }}
                >
                  Buy Now
                </button>
              </div>
            </div>
            <div className='border border-black dark:border-[#1b2e4b] rounded transition-all duration-300 group'>
              <div className=' border-b border-white-light dark:border-[#1b2e4b] p-5 pt-0'>
                <span className='bg-white dark:bg-black text-[#3b3f5c] dark:text-white-light border-2 border-primary w-[70px] h-[70px] lg:w-[100px] lg:h-[100px] rounded flex justify-center items-center text-xl lg:text-3xl font-bold -mt-[30px] shadow-[0_0_15px_1px_rgba(113,106,202,0.20)] transition-all duration-300 group-hover:-translate-y-[10px]'>
                  £{credits.credit3.price}
                </span>
                {/* <h3 className='text-xl lg:text-2xl mt-4 mb-2.5'>{credits.credit3.name}</h3> */}
                <div className='mb-4 mt-4'>
                  <span className='mb-4 text-center text-2xl font-bold text-gray-600'>
                    {credits.credit3.name}
                  </span>
                </div>
                <p className='text-[15px] '>{credits.credit3.detail1}</p>
              </div>
              <div className='bg-white p-5'>
                <ul className='space-y-2.5 mb-5 font-semibold'>
                  <li>{credits.credit3.detail2}</li>
                  <li className='min-w-[250px]'>{credits.credit3.promo}</li>
                </ul>
                <button
                  type='button'
                  className='btn btn-primary w-full'
                  disabled={!(promoCode === '' || promoCodeCorrect) || promoCodeFound > 0}
                  onClick={() => {
                    dispatch(selectPlan(credits.credit3))
                    router.push({
                      pathname: '/checkout',
                      query: { f: router.query.f, email: router.query.email, pc: promoCode },
                    })
                  }}
                >
                  Buy Now
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

CreditPurchase.getLayout = (page: any) => {
  return <DefaultLayout>{page}</DefaultLayout>
}
export default CreditPurchase
