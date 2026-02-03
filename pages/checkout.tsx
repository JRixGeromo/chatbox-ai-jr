import { loadStripe } from '@stripe/stripe-js'
import { CardElement, useStripe, useElements, Elements } from '@stripe/react-stripe-js'
import BoxContainer from '../components/elements/BoxContainer'
import { IRootState } from '../store'
import React, { useEffect, useState } from 'react'
import Swal from 'sweetalert2'
import { useRouter } from 'next/router'
import { useDispatch, useSelector } from 'react-redux'
import Confirmation from '@/components/elements/Confirmation'
import { setIsLoadingUtils, setRecalculateCredits } from '../store/utilsSlice'
import { getFirestore, collection, doc, addDoc, setDoc, updateDoc } from 'firebase/firestore'
import { initFirebase } from '../lib/firebase'
import BlankLayout from '@/components/layouts/BlankLayout'
import DefaultLayout from '@/components/layouts/DefaultLayout'

const PUBLIC_KEY = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
const stripePromise = loadStripe(PUBLIC_KEY)

function CheckoutForm() {
  const [status, setStatus] = useState('ready')
  const [holderName, setHolderName] = useState('')
  const [email, setEmail] = useState<any>('')
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [phone, setPhone] = useState('')
  const [termsAccepted, setTermsAccepted] = useState(false)
  const stripe = useStripe()
  const elements = useElements()

  const dispatch = useDispatch()
  initFirebase()
  // const auth = getAuth();
  const db = getFirestore()

  const router = useRouter()

  const plan: any = useSelector((state: IRootState) => state.userSlice.plan)
  const signUpUser: any = useSelector((state: IRootState) => state.userSlice.signUpUser)
  const utilIsLoading = useSelector((state: IRootState) => state.utilsSlice.utilIsLoading)
  const isCheckedApp: any = useSelector((state: IRootState) => state.utilsSlice.isCheckedApp)

  const validPromoCodes = process.env.NEXT_PUBLIC_PROMO_CODES?.split(',')

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()

    if (!termsAccepted) {
      alert('You must accept the terms and conditions to proceed.')
      return
    }

    if (!stripe || !elements) return
    dispatch(setIsLoadingUtils(true))

    const cardElement = elements.getElement(CardElement)

    const res = await fetch('/api/charge', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: plan.stripePrice, // for $10.00, adjust accordingly
        description: plan.detail1,
        email: email,
      }),
    })

    const data = await res.json()
    if (data.success) {
      const { error } = await stripe.confirmCardPayment(data.clientSecret, {
        payment_method: {
          card: cardElement!,
        },
      })

      if (error) {
        setStatus('error')
        Confirmation('error', error.message)
        dispatch(setIsLoadingUtils(false))
      } else {
        setStatus('complete')
        await updateAccount(email, data)
        dispatch(setIsLoadingUtils(false))
      }
    } else {
      setStatus('error')
      Confirmation('error', 'error during payment!')
      dispatch(setIsLoadingUtils(false))
    }

    if (status === 'complete') {
      console.log({
        holderName,
        email,
        address,
        city,
        state,
        phone,
      })
    }
  }

  useEffect(() => {
    if (router.isReady) {
      console.log('plan', plan)
      console.log('router.query.email', router.query.email)
      setEmail(router.query.email)
    }
  }, [router.isReady])

  const updateAccount = async (email: any, result: any) => {
    let credit: any = 0
    if (typeof router.query.pc === 'string' && router.query.pc.trim() !== '') {
      const filteredPCodes = validPromoCodes?.filter((code) => {
        let pcode = code.split(':')
        return pcode[0] === router.query.pc
      })
      console.log('filteredPCodes', filteredPCodes)
      if (filteredPCodes && filteredPCodes.length > 0) {
        credit = filteredPCodes[0].split(':')[1]
      }
    }

    const p = {
      plan_code: plan.plan_code,
      price_id: plan.price_id,
      price: plan.price,
      subscription: result,
      name: plan.name,
      payload: result,
      promoCode: router.query.pc,
      promoCodeCredit: credit,
    }

    const toSave = {
      account_email: email,
      paid: true,
      terms_accepted: true,
      plan: p,
    }
    /*
    const temp = collection(db, 'accounts');
    await updateDoc(doc(temp, email), toSave)
    */
    await addDoc(collection(db, 'credits'), toSave)
    dispatch(setRecalculateCredits(new Date().getTime()))
    dispatch(setIsLoadingUtils(false))
    Confirmation('success', 'Successfully subscribed!')
    if (isCheckedApp) {
      router.push('/')
    } else {
      router.push('/knowledge')
    }
  }
  return (
    <div className='w-7/10 mx-auto'>
      <BoxContainer>
        <div className='m-8'>
          <h2 className='text-xl font-semibold mb-4'>CHECKOUT FORM</h2>

          <form onSubmit={handleSubmit} className='space-y-4'>
            <div className='p-4 border rounded space-y-2'>
              <h1 className='text-lg font-medium'>£{plan.price}</h1>
              <span className='font-bold'>{plan.detail1}</span>
            </div>

            <div className='flex my-4 space-x-2'>
              <img
                src='/assets/images/credit-card.png'
                alt='Credit Card'
                className='w-24 h-auto border border-gray-300 rounded p-4'
              />
              {/* <img src="/path/to/paypal-logo.png" alt="PayPal" className="w-16 h-auto"/> */}
              {/* Add more logos as needed */}
            </div>

            <div className='md:flex space-x-0 md:space-x-4'>
              {/* Column 1 */}
              <div className='flex-1 space-y-4 mt-4'>
                <input
                  type='text'
                  placeholder='Holder Name'
                  className='w-full p-2 border rounded'
                  value={holderName}
                  onChange={(e) => setHolderName(e.target.value)}
                />
                <input
                  type='email'
                  placeholder='Email'
                  className='w-full p-2 border rounded'
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <input
                  type='text'
                  placeholder='Address'
                  className='w-full p-2 border rounded'
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>

              {/* Column 2 */}
              <div className='flex-1 space-y-4 mt-4'>
                <input
                  type='text'
                  placeholder='City'
                  className='w-full p-2 border rounded'
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
                <input
                  type='text'
                  placeholder='State'
                  className='w-full p-2 border rounded'
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                />
                <input
                  type='tel'
                  placeholder='Phone'
                  className='w-full p-2 border rounded'
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>

            <CardElement className='p-2 border rounded mt-4' />

            <div className='flex items-center mt-4'>
              <input
                type='checkbox'
                id='termsAndConditions'
                checked={termsAccepted}
                onChange={() => setTermsAccepted(!termsAccepted)}
                className='mr-2 align-middle'
              />
              <label
                htmlFor='termsAndConditions'
                className='align-middle'
                style={{ paddingTop: 10 }}
              >
                I accept the{' '}
                <a href='/path-to-terms' target='_blank' rel='noopener noreferrer'>
                  terms and conditions
                </a>
                .
              </label>
            </div>

            <button type='submit' className='mt-4 px-4 py-2 bg-blue-500 text-white rounded'>
              Pay now
            </button>
          </form>
        </div>
      </BoxContainer>
    </div>
  )
}

function StripeCheckout() {
  return (
    <Elements stripe={stripePromise}>
      <CheckoutForm />
    </Elements>
  )
}

StripeCheckout.getLayout = (page: any) => {
  return <DefaultLayout>{page}</DefaultLayout>
}
export default StripeCheckout
