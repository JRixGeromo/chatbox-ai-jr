import React, { useEffect, useState, ChangeEvent, DragEvent, FormEvent } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { setIsLoadingUtils } from '../../store/utilsSlice'
import { IRootState } from '../../store'
import { useRouter } from 'next/router'
import { getFirestore, collection, doc, updateDoc, getDoc, Timestamp } from 'firebase/firestore'
import { initFirebase } from '../../lib/firebase'
import Loader from '../../components/elements/Loader'
import { setPageTitle } from '../../store/configSlice'
import Link from 'next/link'
import BlankLayout from '@/components/layouts/BlankLayout'
import { createUserWithEmailAndPassword } from 'firebase/auth'
import { getAuth } from 'firebase/auth'
import CheckBox from '../../components/elements/CheckBox'
import Confirmation from '@/components/elements/Confirmation'
import { validateUSPostalCode } from '../../components/utilities/validateUSPostalCode'
import { validateUKPostalCode } from '../../components/utilities/validateUKPostalCode'
import PostalCodeInput from '../../components/PostalCodeInput'

import Dropdown from '../../components/Dropdown'

const Profile = () => {
  initFirebase()
  const auth = getAuth()
  const db = getFirestore()

  interface AcctInformation {
    email: string
    fullname: string
    position: string
    businessName: string
    industry: string
    businessSize: string
    currentPainPoint: string
    desiredFeatures: string
    optInForUpdates: boolean
    paid: boolean
    plan_name: string
  }

  interface Address {
    address: string
    country: string
    zipCode: string
  }

  const [isMounted, setIsMounted] = useState(false)
  const [isBillingValid, setIsBillingValid] = useState(false)
  const [isBusinessValid, setIsBusinessValid] = useState(false)

  const [accountInfo, setAccountInfo] = React.useState<AcctInformation>({
    email: '',
    fullname: '',
    position: '',
    businessName: '',
    industry: '',
    businessSize: '',
    currentPainPoint: '',
    desiredFeatures: '',
    optInForUpdates: false,
    paid: false,
    plan_name: '',
  })

  const [billingAddress, setBillingAddress] = React.useState<Address>({
    address: '',
    country: 'United Kingdom',
    zipCode: '',
  })

  const [businessAddress, setBusinessAddress] = React.useState<Address>({
    address: '',
    country: 'United Kingdom',
    zipCode: '',
  })

  const router = useRouter()
  const dispatch = useDispatch()

  // const acctInformation: any = useSelector((state: IRootState) => state.userSlice.acctInformation)
  let utilIsLoading: any = useSelector((state: IRootState) => state.utilsSlice.utilIsLoading)
  const appUser: any = useSelector((state: IRootState) => state.userSlice.appUser)

  // const getUser = async () => {
  //   let docRef = doc(db, 'accounts', appUser?.email)
  //   let docSnap = await getDoc(docRef)
  //   let data: any = [];
  //   let billing: any = [];
  //   let business: any = [];
  //   if (docSnap.exists()) {
  //     data = docSnap.data()
  //   }
  //   billing = data.billingAddress
  //   business = data.businessAddress
  //   setBillingAddress(billing)
  //   setBusinessAddress(business)
  //   setAccountInfo(data)
  // }

  // useEffect(() => {
  //   setIsMounted(true)
  // }, [])

  // useEffect(() => {
  //   if (isMounted) {
  //     dispatch(setIsLoadingUtils(false))
  //     if (appUser === null) {
  //       router.push('/auth/login')
  //     } else {
  //       getUser()
  //     }
  //   }
  // }, [isMounted, appUser])

  // const saveAccountInfo = async (userEmail: string) => {
  //   const toSave = {
  //     ...accountInfo,
  //     time_stamp: Timestamp.fromDate(new Date()),
  //     businessAddress,
  //     billingAddress,
  //   }
  //   const temp = collection(db, 'accounts')
  //   await updateDoc(doc(temp, userEmail), toSave)

  //   // To update
  //   /*
  //   await updateDoc(doc(db, userEmail, "accountInformation"), {
  //       objectExample: {
  //           address: {
  //           billing: {
  //               address: "",
  //           },
  //           home: {
  //               address: "",
  //           }
  //       }
  //       }
  //       });
  //       */
  // }

  // const updateUser = (e: React.FormEvent<HTMLButtonElement>) => {
  //   e.preventDefault()
  //   dispatch(setIsLoadingUtils(true))
  //   saveAccountInfo(accountInfo.email)
  // }

  // const validatePC = (zipCode: string, type: string) => {
  //   let isUSPostalCodeValid = false;
  //   let isUKPostalCodeValid = false;

  //   if (type === "billing") {
  //     setIsBillingValid(false);
  //     setBillingAddress({ ...billingAddress, zipCode })
  //     if (billingAddress.country === "United State") {
  //       isUSPostalCodeValid = validateUSPostalCode(zipCode);
  //       setIsBillingValid(isUSPostalCodeValid);
  //     } else if (billingAddress.country === "United Kingdom") {
  //       isUKPostalCodeValid = validateUKPostalCode(zipCode);
  //       setIsBillingValid(isUKPostalCodeValid);
  //     } else {
  //       isUSPostalCodeValid = validateUSPostalCode(zipCode);
  //       isUKPostalCodeValid = validateUKPostalCode(zipCode);
  //       setIsBillingValid(isUSPostalCodeValid || isUKPostalCodeValid);
  //     }
  //   } else {
  //     setIsBusinessValid(false);
  //     setBusinessAddress({ ...businessAddress, zipCode })
  //     if (businessAddress.country === "United State") {
  //       isUSPostalCodeValid = validateUSPostalCode(zipCode);
  //       setIsBusinessValid(isUSPostalCodeValid);
  //     } else if (businessAddress.country === "United Kingdom") {
  //       isUKPostalCodeValid = validateUKPostalCode(zipCode);
  //       setIsBusinessValid(isUKPostalCodeValid);
  //     } else {
  //       isUSPostalCodeValid = validateUSPostalCode(zipCode);
  //       isUKPostalCodeValid = validateUKPostalCode(zipCode);
  //       setIsBusinessValid(isUSPostalCodeValid || isUKPostalCodeValid);
  //     }
  //   }
  // }

  // const handleTermsChange = () => {
  //   setAccountInfo({ ...accountInfo, optInForUpdates: !accountInfo.optInForUpdates })
  // };

  // useEffect(() => {
  //   dispatch(setPageTitle('Profile'))
  // })
  const isRtl =
    useSelector((state: IRootState) => state.themeConfig.rtlClass) === 'rtl' ? true : false
  return <div style={{ margin: 'auto', maxWidth: '1200px' }}></div>
  // return (
  //   <div style={{ margin: "auto", maxWidth: "1200px" }}>
  //     <div className='pt-5'>
  //       <div className='mb-5 grid grid-cols-1 gap-5 lg:grid-cols-3 xl:grid-cols-4'>
  //         <div className='panel'>
  //           <div className='mb-5 flex items-center justify-between'>
  //             <h5 className='mb-4 text-2xl font-bold'>Profile</h5>
  //           </div>
  //           <div className='mb-5'>
  //             <div className='flex flex-col items-center justify-center'>
  //               <img
  //                 src='/assets/images/usericon.png'
  //                 alt='img'
  //                 className='mb-5 h-24 w-24 rounded-full  object-cover'
  //               />
  //               <p className='text-xl font-semibold text-primary'>{ accountInfo.fullname }</p>
  //             </div>
  //             <ul className='m-auto mt-5 flex max-w-[160px] flex-col space-y-4 font-semibold text-white-dark'>
  //               <li>
  //                 <button className='flex items-center gap-2'>
  //                   <svg
  //                     width='20'
  //                     height='20'
  //                     viewBox='0 0 24 24'
  //                     fill='none'
  //                     xmlns='http://www.w3.org/2000/svg'
  //                   >
  //                     <path
  //                       opacity='0.5'
  //                       d='M2 12C2 8.22876 2 6.34315 3.17157 5.17157C4.34315 4 6.22876 4 10 4H14C17.7712 4 19.6569 4 20.8284 5.17157C22 6.34315 22 8.22876 22 12C22 15.7712 22 17.6569 20.8284 18.8284C19.6569 20 17.7712 20 14 20H10C6.22876 20 4.34315 20 3.17157 18.8284C2 17.6569 2 15.7712 2 12Z'
  //                       stroke='currentColor'
  //                       strokeWidth='1.5'
  //                     />
  //                     <path
  //                       d='M6 8L8.1589 9.79908C9.99553 11.3296 10.9139 12.0949 12 12.0949C13.0861 12.0949 14.0045 11.3296 15.8411 9.79908L18 8'
  //                       stroke='currentColor'
  //                       strokeWidth='1.5'
  //                       strokeLinecap='round'
  //                     />
  //                   </svg>
  //                   <span className='text-primary'>{ accountInfo.email}</span>
  //                 </button>
  //               </li>
  //               <li className='flex items-center gap-2'>
  //                 <svg
  //                   width='20'
  //                   height='20'
  //                   viewBox='0 0 24 24'
  //                   fill='none'
  //                   xmlns='http://www.w3.org/2000/svg'
  //                 >
  //                   <path
  //                     d='M5.00659 6.93309C5.04956 5.7996 5.70084 4.77423 6.53785 3.93723C7.9308 2.54428 10.1532 2.73144 11.0376 4.31617L11.6866 5.4791C12.2723 6.52858 12.0372 7.90533 11.1147 8.8278M17.067 18.9934C18.2004 18.9505 19.2258 18.2992 20.0628 17.4622C21.4558 16.0692 21.2686 13.8468 19.6839 12.9624L18.5209 12.3134C17.4715 11.7277 16.0947 11.9628 15.1722 12.8853'
  //                     stroke='currentColor'
  //                     strokeWidth='1.5'
  //                   />
  //                   <path
  //                     opacity='0.5'
  //                     d='M5.00655 6.93311C4.93421 8.84124 5.41713 12.0817 8.6677 15.3323C11.9183 18.5829 15.1588 19.0658 17.0669 18.9935M15.1722 12.8853C15.1722 12.8853 14.0532 14.0042 12.0245 11.9755C9.99578 9.94676 11.1147 8.82782 11.1147 8.82782'
  //                     stroke='currentColor'
  //                     strokeWidth='1.5'
  //                   />
  //                 </svg>
  //               </li>
  //               {/* <li>{ accountInfo.plan_name }</li> */}
  //             </ul>
  //           </div>
  //         </div>
  //         <div className='panel lg:col-span-2 xl:col-span-3'>

  //         <div className='mb-5'>
  //               <form onSubmit={(e: any) => updateUser(e)}>

  //                 <div className='grid md:grid-cols-2 md:gap-6'>
  //                   <div className='relative z-0 w-full mb-6 group'>
  //                     <div>
  //                       <h3 className='mb-1 text-2xl'>Personal Information  <span className='text-[red]'>*</span>{' '}</h3>

  //                       <div className='w-full mb-2'>
  //                         <input
  //                           id='contactName'
  //                           type='text'
  //                           className='form-input'
  //                           placeholder='Contact Name'
  //                           value={accountInfo.fullname}
  //                           onChange={(e) =>
  //                             setAccountInfo({ ...accountInfo, fullname: e.target.value })
  //                           }
  //                           required
  //                         />
  //                       </div>

  //                       <div className='w-full mb-2'>
  //                         <input
  //                           id='position'
  //                           type='text'
  //                           className='form-input'
  //                           placeholder='Position'
  //                           value={accountInfo.position}
  //                           onChange={(e) =>
  //                             setAccountInfo({ ...accountInfo, position: e.target.value })
  //                           }
  //                           required
  //                         />
  //                       </div>
  //                       <div className='w-full mb-2 mt-3'>
  //                         <h3 className='mb-1 text-1xl font-bold'>Billing Address</h3>
  //                         <select
  //                           id='country1'
  //                           className='form-select text-white-dark'
  //                           value={billingAddress.country}
  //                           onChange={(e) =>
  //                             setBillingAddress({ ...billingAddress, country: e.target.value })
  //                           }
  //                           required
  //                         >
  //                           <option></option>
  //                           <option value='United Kingdom'>United Kingdom</option>
  //                           <option value='India'>India</option>
  //                           <option value='Japan'>Japan</option>
  //                           <option value='China'>China</option>
  //                           <option value='Brazil'>Brazil</option>
  //                           <option value='Norway'>Norway</option>
  //                           <option value='Canada'>Canada</option>
  //                           <option value='United States'>United States</option>
  //                         </select>
  //                       </div>
  //                       <div className='w-full mb-2'>
  //                         <input
  //                           id='address1'
  //                           type='text'
  //                           className='form-input'
  //                           placeholder='Address'
  //                           value={billingAddress.address}
  //                           onChange={(e) =>
  //                             setBillingAddress({ ...billingAddress, address: e.target.value })
  //                           }
  //                           required
  //                         />
  //                       </div>
  //                       <div className='w-full mb-2'>
  //                         <PostalCodeInput value={billingAddress.zipCode}
  //                           onChange={(e: any) =>
  //                             validatePC(e, "billing")
  //                           }
  //                           isUSPostalCode={billingAddress.country === "United States"}
  //                           isValid={isBillingValid}
  //                         />
  //                         {/* <InputMask
  //                           mask={ billingAddress.country === "United States" ? "99999-9999" : "AA99 9AA" }
  //                           id='zipCode1'
  //                           type='text'
  //                           className={ isBillingValid? 'form-input' : 'form-input text-red-700'}
  //                           placeholder='Zip Code'
  //                           value={billingAddress.zipCode}
  //                           onChange={(e) =>
  //                             validatePC(e.target.value, "billing")
  //                           }
  //                           required
  //                         /> */}
  //                       </div>
  //                     </div>
  //                   </div>
  //                   <div className='relative z-0 w-full mb-6 group'>
  //                     <div>
  //                       <h3 className='mb-1 text-2xl'>Business Information  <span className='text-[red]'>*</span>{' '}</h3>
  //                       <div className='w-full mb-2'>
  //                         <input
  //                           id='businessName'
  //                           type='text'
  //                           className='form-input'
  //                           placeholder='Business Name'
  //                           value={accountInfo.businessName}
  //                           onChange={(e) =>
  //                             setAccountInfo({ ...accountInfo, businessName: e.target.value })
  //                           }
  //                           required
  //                         />
  //                       </div>
  //                       <div className='w-full mb-2'>
  //                         <input
  //                           id='industry'
  //                           type='text'
  //                           className='form-input'
  //                           placeholder='Industry'
  //                           value={accountInfo.industry}
  //                           onChange={(e) =>
  //                             setAccountInfo({ ...accountInfo, industry: e.target.value })
  //                           }
  //                           required
  //                         />
  //                       </div>
  //                       <div className='w-full mb-2'>
  //                         <select
  //                           name='businessSize'
  //                           className='form-select text-white-dark'
  //                           value={accountInfo.businessSize}
  //                           onChange={(e) =>
  //                             setAccountInfo({ ...accountInfo, businessSize: e.target.value })
  //                           }
  //                           required
  //                         >
  //                           <option>Size of Business</option>
  //                           <option>1 to 50</option>
  //                           <option>51 to 100</option>
  //                           <option>101 to 200</option>
  //                           <option>200 + </option>
  //                         </select>
  //                       </div>
  //                       <div className='w-full mb-2 mt-3'>
  //                         <h3 className='mb-1 text-1xl font-bold'>Business Address</h3>
  //                         <select
  //                           id='country2'
  //                           className='form-select text-white-dark'
  //                           value={businessAddress.country}
  //                           onChange={(e) =>
  //                             setBusinessAddress({ ...businessAddress, country: e.target.value })
  //                           }
  //                           required
  //                         >
  //                           <option></option>
  //                           <option value='United Kingdom'>United Kingdom</option>
  //                           <option value='India'>India</option>
  //                           <option value='Japan'>Japan</option>
  //                           <option value='China'>China</option>
  //                           <option value='Brazil'>Brazil</option>
  //                           <option value='Norway'>Norway</option>
  //                           <option value='Canada'>Canada</option>
  //                           <option value='United States'>United States</option>
  //                         </select>
  //                       </div>
  //                       <div className='w-full mb-2'>
  //                         <input
  //                           id='address2'
  //                           type='text'
  //                           className='form-input'
  //                           placeholder='Address'
  //                           value={businessAddress.address}
  //                           onChange={(e) =>
  //                             setBusinessAddress({ ...businessAddress, address: e.target.value })
  //                           }
  //                           required
  //                         />
  //                       </div>
  //                       <div className='w-full mb-2'>
  //                       <PostalCodeInput value={businessAddress.zipCode}
  //                           onChange={(e: any) =>
  //                             validatePC(e, "business")
  //                           }
  //                           isUSPostalCode={businessAddress.country === "United States"}
  //                           isValid={isBusinessValid}
  //                         />
  //                       </div>
  //                     </div>
  //                   </div>
  //                 </div>

  //                 <div className='relative z-0 w-full mb-1 group'>
  //                   <div>
  //                     <h3 className='text-2xl'>Optional: Help Us Improve </h3>
  //                   </div>
  //                 </div>
  //                 <div className='grid md:grid-cols-2 md:gap-6'>
  //                   <div className='relative z-0 w-full group'>
  //                     <div className='w-full mb-2'>
  //                       <textarea
  //                         id='info1'
  //                         rows={3}
  //                         className='block p-2.5 w-full text-sm text-gray-900 bg-gray-50 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500'
  //                         placeholder='Current pain points'
  //                         value={accountInfo.currentPainPoint}
  //                         onChange={(e) =>
  //                           setAccountInfo({ ...accountInfo, currentPainPoint: e.target.value })
  //                         }
  //                       ></textarea>
  //                     </div>
  //                   </div>
  //                   <div className='relative z-0 w-full group'>
  //                     <div className='w-full mb-2'>
  //                       <textarea
  //                         id='info2'
  //                         rows={3}
  //                         className='block p-2.5 w-full text-sm text-gray-900 bg-gray-50 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500'
  //                         placeholder='Desired features'
  //                         value={accountInfo.desiredFeatures}
  //                         onChange={(e) =>
  //                           setAccountInfo({ ...accountInfo, desiredFeatures: e.target.value })
  //                         }
  //                       ></textarea>
  //                     </div>
  //                   </div>
  //                 </div>
  //                 <div className='relative z-0 w-full mb-0 group'>
  //                 <div className='w-full mb-5 mt-2'>
  //                     <label className='cursor-pointer'>
  //                       <input
  //                         className='form-checkbox h-6 w-6 accent-gray-700  bg-grey-700 text-orange-500  rounded cursor-pointer mb-1'
  //                         type="checkbox" checked={accountInfo.optInForUpdates} onChange={handleTermsChange} />
  //                       <span className='text-white-dark'>Opt in for our newsletter for AI developments    </span>
  //                     </label>
  //                   </div>
  //                   <button
  //                     type='submit'
  //                     className='btn btn-primary'
  //                     disabled={!isBillingValid || !isBusinessValid}
  //                   >
  //                     Update
  //                   </button>
  //                 </div>
  //               </form>
  //             </div>

  //         </div>
  //       </div>
  //       <div className='grid grid-cols-1 gap-5 md:grid-cols-2'>
  //         <div className='panel'>
  //           <div className='mb-5 flex items-center justify-between'>
  //             <h3 className='mb-4 text-2xl font-bold'>Payment History</h3>
  //           </div>
  //           <div>
  //             <div className='border-b border-[#ebedf2] dark:border-[#1b2e4b]'>
  //               <div className='flex items-center justify-between py-2'>
  //                 <h6 className='font-semibold text-[#515365] dark:text-white-dark'>
  //                   March
  //                   <span className='block text-white-dark dark:text-white-light'>
  //                     Essentials Membership
  //                   </span>
  //                 </h6>
  //                 <div className='flex items-start justify-between ltr:ml-auto rtl:mr-auto'>
  //                   <div className='dropdown ltr:ml-4 rtl:mr-4'>
  //                     <Dropdown
  //                       offset={[0, 5]}
  //                       placement={`${isRtl ? 'bottom-start' : 'bottom-end'}`}
  //                       btnClassName='hover:text-primary'
  //                       button={
  //                         <svg
  //                           className='h-5 w-5 text-black/70 hover:!text-primary dark:text-white/70'
  //                           viewBox='0 0 24 24'
  //                           fill='none'
  //                           xmlns='http://www.w3.org/2000/svg'
  //                         >
  //                           <circle cx='5' cy='12' r='2' stroke='currentColor' strokeWidth='1.5' />
  //                           <circle
  //                             opacity='0.5'
  //                             cx='12'
  //                             cy='12'
  //                             r='2'
  //                             stroke='currentColor'
  //                             strokeWidth='1.5'
  //                           />
  //                           <circle cx='19' cy='12' r='2' stroke='currentColor' strokeWidth='1.5' />
  //                         </svg>
  //                       }
  //                     >
  //                       <ul className='!min-w-[150px]'>
  //                         <li>
  //                           <button type='button'>View Invoice</button>
  //                         </li>
  //                         <li>
  //                           <button type='button'>Download Invoice</button>
  //                         </li>
  //                       </ul>
  //                     </Dropdown>
  //                   </div>
  //                 </div>
  //               </div>
  //             </div>
  //             <div className='border-b border-[#ebedf2] dark:border-[#1b2e4b]'>
  //               <div className='flex items-center justify-between py-2'>
  //                 <h6 className='font-semibold text-[#515365] dark:text-white-dark'>
  //                   February
  //                   <span className='block text-white-dark dark:text-white-light'>
  //                     Essentials Membership
  //                   </span>
  //                 </h6>
  //                 <div className='flex items-start justify-between ltr:ml-auto rtl:mr-auto'>
  //                   <div className='dropdown ltr:ml-4 rtl:mr-4'>
  //                     <Dropdown
  //                       offset={[0, 5]}
  //                       placement={`${isRtl ? 'bottom-start' : 'bottom-end'}`}
  //                       button={
  //                         <svg
  //                           className='h-5 w-5 text-black/70 hover:!text-primary dark:text-white/70'
  //                           viewBox='0 0 24 24'
  //                           fill='none'
  //                           xmlns='http://www.w3.org/2000/svg'
  //                         >
  //                           <circle cx='5' cy='12' r='2' stroke='currentColor' strokeWidth='1.5' />
  //                           <circle
  //                             opacity='0.5'
  //                             cx='12'
  //                             cy='12'
  //                             r='2'
  //                             stroke='currentColor'
  //                             strokeWidth='1.5'
  //                           />
  //                           <circle cx='19' cy='12' r='2' stroke='currentColor' strokeWidth='1.5' />
  //                         </svg>
  //                       }
  //                     >
  //                       <ul className='!min-w-[150px]'>
  //                         <li>
  //                           <button type='button'>View Invoice</button>
  //                         </li>
  //                         <li>
  //                           <button type='button'>Download Invoice</button>
  //                         </li>
  //                       </ul>
  //                     </Dropdown>
  //                   </div>
  //                 </div>
  //               </div>
  //             </div>
  //             <div>
  //               <div className='flex items-center justify-between py-2'>
  //                 <h6 className='font-semibold text-[#515365] dark:text-white-dark'>
  //                   January
  //                   <span className='block text-white-dark dark:text-white-light'>
  //                     Essentials Membership
  //                   </span>
  //                 </h6>
  //                 <div className='flex items-start justify-between ltr:ml-auto rtl:mr-auto'>
  //                   <div className='dropdown ltr:ml-4 rtl:mr-4'>
  //                     <Dropdown
  //                       offset={[0, 5]}
  //                       placement={`${isRtl ? 'bottom-start' : 'bottom-end'}`}
  //                       button={
  //                         <svg
  //                           className='h-5 w-5 text-black/70 hover:!text-primary dark:text-white/70'
  //                           viewBox='0 0 24 24'
  //                           fill='none'
  //                           xmlns='http://www.w3.org/2000/svg'
  //                         >
  //                           <circle cx='5' cy='12' r='2' stroke='currentColor' strokeWidth='1.5' />
  //                           <circle
  //                             opacity='0.5'
  //                             cx='12'
  //                             cy='12'
  //                             r='2'
  //                             stroke='currentColor'
  //                             strokeWidth='1.5'
  //                           />
  //                           <circle cx='19' cy='12' r='2' stroke='currentColor' strokeWidth='1.5' />
  //                         </svg>
  //                       }
  //                     >
  //                       <ul className='!min-w-[150px]'>
  //                         <li>
  //                           <button type='button'>View Invoice</button>
  //                         </li>
  //                         <li>
  //                           <button type='button'>Download Invoice</button>
  //                         </li>
  //                       </ul>
  //                     </Dropdown>
  //                   </div>
  //                 </div>
  //               </div>
  //             </div>
  //           </div>
  //         </div>
  //         <div className='panel'>
  //           <div className='mb-5 flex items-center justify-between'>
  //             <h3 className='mb-4 text-2xl font-bold'>Card Details</h3>
  //           </div>
  //           <div>
  //             <div className='border-b border-[#ebedf2] dark:border-[#1b2e4b]'>
  //               <div className='flex items-center justify-between py-2'>
  //                 <div className='flex-none'>
  //                   <img src='/assets/images/card-americanexpress.svg' alt='img' />
  //                 </div>
  //                 <div className='flex flex-auto items-center justify-between ltr:ml-4 rtl:mr-4'>
  //                   <h6 className='font-semibold text-[#515365] dark:text-white-dark'>
  //                     American Express
  //                     <span className='block text-white-dark dark:text-white-light'>
  //                       Expires on 12/2025
  //                     </span>
  //                   </h6>
  //                   <span className='badge bg-success ltr:ml-auto rtl:mr-auto'>Primary</span>
  //                 </div>
  //               </div>
  //             </div>
  //             <div className='border-b border-[#ebedf2] dark:border-[#1b2e4b]'>
  //               <div className='flex items-center justify-between py-2'>
  //                 <div className='flex-none'>
  //                   <img src='/assets/images/card-mastercard.svg' alt='img' />
  //                 </div>
  //                 <div className='flex flex-auto items-center justify-between ltr:ml-4 rtl:mr-4'>
  //                   <h6 className='font-semibold text-[#515365] dark:text-white-dark'>
  //                     Mastercard
  //                     <span className='block text-white-dark dark:text-white-light'>
  //                       Expires on 03/2025
  //                     </span>
  //                   </h6>
  //                 </div>
  //               </div>
  //             </div>
  //             <div>
  //               <div className='flex items-center justify-between py-2'>
  //                 <div className='flex-none'>
  //                   <img src='/assets/images/card-visa.svg' alt='img' />
  //                 </div>
  //                 <div className='flex flex-auto items-center justify-between ltr:ml-4 rtl:mr-4'>
  //                   <h6 className='font-semibold text-[#515365] dark:text-white-dark'>
  //                     Visa
  //                     <span className='block text-white-dark dark:text-white-light'>
  //                       Expires on 10/2025
  //                     </span>
  //                   </h6>
  //                 </div>
  //               </div>
  //             </div>
  //           </div>
  //         </div>
  //       </div>
  //     </div>
  //   </div>
  // )
}

export default Profile
