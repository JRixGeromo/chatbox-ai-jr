import { useEffect, useState, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { IRootState } from '../../store'
import { toggleLocale, toggleTheme } from '../../store/configSlice'
import { useTranslation } from 'react-i18next'
import { toggleSidebar } from '../../store/configSlice'
import Dropdown from '../Dropdown'
import { signOutFromAccount } from '../../store/userSlice'
import {
  setCredits,
  setPromoCodes,
  setSkillSelected,
  setIsCheckedApp,
} from '../../store/utilsSlice'
import Icons from '../elements/Icons'
import { initFirebase } from '../../lib/firebase'
import { getAuth, onAuthStateChanged } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
// import menu from '../../services/menu_new.json'
import { GetCredits } from '../../services/llm/GetCredits'
import { GetQueries } from '../../services/llm/GetQueries'
import { useSession, signIn, signOut, getSession } from 'next-auth/react'
import { ToggleSwitch } from '../elements/ToggleSwitch'

// const data = menu
let i: number = 0
let x: number = 0

let fn: number = 0
let skil: number = 0
let subskil: number = 0
let acti: number = 0

interface MenuItem {
  DEPARTMENT?: string
  text?: string
  path?: string
  qry?: {
    para?: string | null
    value?: string | null
    action?: string | null
    path?: string | null
  }
  icon?: string
  top?: number | null
  FUNCTION?: MenuItem[]
  SKILLS?: MenuItem[]
  SUBSKILLS?: MenuItem[]
  ACTIVITIES?: MenuItem[]
}

interface MenuCategory {
  cat: string
  data: MenuItem[]
}

type CreditsResponseType = {
  totalPrice: number
  totalCredits: number
  credits: any
  promoCodes: any
}

type QueriesResponseType = {
  totalCount: number
  queries: any
}

const Header = () => {
  const router = useRouter()
  initFirebase()
  const db = getFirestore()
  const auth = getAuth()
  const [isMounted, setIsMounted] = useState(false)
  const [show, setShow] = useState(false)
  const { data: session } = useSession()
  const menuData: any = useSelector((state: IRootState) => state.utilsSlice.menuData)
  const pageTitle: any = useSelector((state: IRootState) => state.themeConfig.pageTitle)
  const appUser: any = useSelector((state: IRootState) => state.userSlice.appUser)
  const recalculateCredits: any = useSelector(
    (state: IRootState) => state.utilsSlice.recalculateCredits,
  )
  const recalculateQueries: any = useSelector(
    (state: IRootState) => state.utilsSlice.recalculateQueries,
  )

  const credits: any = useSelector((state: IRootState) => state.utilsSlice.credits)
  const promoCodes: any = useSelector((state: IRootState) => state.utilsSlice.promoCodes)
  const isCheckedApp: any = useSelector((state: IRootState) => state.utilsSlice.isCheckedApp)
  const [isChecked, setIsChecked] = useState(false)
  const [creditsRes, setCreditsRes] = useState<CreditsResponseType | null>(null)
  const [queriesRes, setQueriesRes] = useState<QueriesResponseType | null>(null)

  const [showSwitch, setShowSwitch] = useState(false)

  const runGetCredits = async (email: string) => {
    const credRes: CreditsResponseType | null = (await GetCredits(
      email,
    )) as CreditsResponseType | null
    setCreditsRes(credRes)
  }

  const runGetQueries = async (email: string) => {
    const querRes: QueriesResponseType | null = (await GetQueries(
      email,
    )) as QueriesResponseType | null
    setQueriesRes(querRes)
  }

  useEffect(() => {
    setIsMounted(true)
    const timer = setTimeout(() => {
      setShowSwitch(true)
    }, 5000) // 5 seconds delay

    // Clean up the timer on unmount
    return () => {
      clearTimeout(timer)
    }
  }, [])

  useEffect(() => {
    console.log('recalculateCredits >', recalculateCredits)
    if ((session || appUser) && recalculateCredits > 0) {
      let email: any = ''
      if (session) {
        email = session?.user?.email
      } else if (appUser) {
        email = appUser?.account_email
      } else {
        email = null
      }
      console.log(
        'accessing firebase -[session, recalculateCredits, appUser > recalculateCredits]',
        email,
      )
      if (email) {
        runGetCredits(email)
      }
    }
  }, [recalculateCredits])

  useEffect(() => {
    console.log('recalculateQueries >', recalculateQueries)
    if ((session || appUser) && recalculateQueries > 0) {
      let email: any = ''
      if (session) {
        email = session?.user?.email
      } else if (appUser) {
        email = appUser?.account_email
      } else {
        email = null
      }
      console.log(
        'accessing firebase -[session, recalculateQueries, appUser > recalculateQueries]',
        email,
      )
      if (email) {
        runGetQueries(email)
      }
    }
  }, [recalculateQueries])

  useEffect(() => {
    if ((session || appUser) && isMounted) {
      let email: any = ''
      if (session) {
        email = session?.user?.email
      } else if (appUser) {
        email = appUser?.account_email
      } else {
        email = null
      }
      if (!creditsRes && email) {
        console.log('accessing firebase -[session, appUser, isMounted > runGetCredits] HERE', email)
        runGetCredits(email)
      }
      if (!queriesRes && email) {
        console.log('accessing firebase -[session, appUser, isMounted > runGetQueries] HERE', email)
        runGetQueries(email)
      }
    }
  }, [session, appUser, isMounted])

  useEffect(() => {
    if (creditsRes && queriesRes) {
      let totCredits = Math.round(creditsRes.totalPrice / 0.15 + creditsRes.totalCredits)
      dispatch(setPromoCodes(creditsRes.promoCodes))
      dispatch(setCredits(totCredits - queriesRes.totalCount))
      // dispatch(setCredits(4))
    }
  }, [queriesRes, creditsRes])

  useEffect(() => {
    if (appUser !== null && Object.keys(appUser).length !== 0) {
      console.log('appUser Menu', appUser)
      setShow(true)
    }
  }, [appUser])

  const handleSignOut = async () => {
    signOut()
    await auth.signOut()
    dispatch(signOutFromAccount())
  }

  useEffect(() => {
    console.log('credits ctr:', credits)
  }, [credits])

  useEffect(() => {
    if (isCheckedApp === null) {
      // dummy part
    } else { 
      if (isChecked && appUser) {
        dispatch(setIsCheckedApp(isChecked))
        router.push('/')
      } else {
        dispatch(setIsCheckedApp(isChecked))
        router.push('/knowledge')
      }
    }
    
  }, [isChecked])
  
  useEffect(() => {
    if (isCheckedApp === null) {
      setIsChecked(false)    
    } else { 
      setIsChecked(isCheckedApp ? true : false)    
    }
  }, [isCheckedApp])
  
  
  /////////

  const findInTree = (selectedSkill: any) => {
    for (const category of menuData) {
      if (category.data) {
        for (const department of category.data) {
          if (department.FUNCTION) {
            for (const func of department.FUNCTION) {
              if (func.SKILLS) {
                for (const skill of func.SKILLS) {
                  if (skill.text === selectedSkill) {
                    const skillSel = {
                      DEPARTMENT: department.DEPARTMENT,
                      FUNCTION: func.text,
                      SKILLS: skill.text,
                    }
                    dispatch(setSkillSelected(skillSel))
                    return department.DEPARTMENT
                  }
                }
              }
            }
          }
        }
      }
    }
    return null // Skill not found
  }

  useEffect(() => {
    const selector = document.querySelector(
      'ul.horizontal-menu a[href="' + window.location.pathname + '"]',
    )
    if (selector) {
      const all: any = document.querySelectorAll('ul.horizontal-menu .nav-link.active')
      for (let i = 0; i < all.length; i++) {
        all[0]?.classList.remove('active')
      }

      let allLinks = document.querySelectorAll('ul.horizontal-menu a.active')
      for (let i = 0; i < allLinks.length; i++) {
        const element = allLinks[i]
        element?.classList.remove('active')
      }
      selector?.classList.add('active')

      const ul: any = selector.closest('ul.sub-menu')
      if (ul) {
        let ele: any = ul.closest('li.menu').querySelectorAll('.nav-link')
        if (ele) {
          ele = ele[0]
          setTimeout(() => {
            ele?.classList.add('active')
          })
        }
      }
    }
  }, [router.pathname])

  const isRtl =
    useSelector((state: IRootState) => state.themeConfig.rtlClass) === 'rtl' ? true : false

  const themeConfig = useSelector((state: IRootState) => state.themeConfig)
  const [flag, setFlag] = useState('')
  useEffect(() => {
    setFlag(localStorage.getItem('i18nextLng') || themeConfig.locale)
  })
  const dispatch = useDispatch()

  const [messages, setMessages] = useState([
    {
      id: 1,
      image:
        '<span class="grid place-content-center w-9 h-9 rounded-full bg-success-light dark:bg-success text-success dark:text-success-light"><svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg></span>',
      title: 'Congratulations!',
      message: 'Your OS has been updated.',
      time: '1hr',
    },
  ])

  const removeMessage = (value: number) => {
    setMessages(messages.filter((user) => user.id !== value))
  }

  const [notifications, setNotifications] = useState([
    {
      id: 1,
      profile: 'user-profile.jpeg',
      message:
        '<strong class="text-sm mr-1">John Doe</strong>invite you to <strong>Prototyping</strong>',
      time: '45 min ago',
    },
  ])

  const [search, setSearch] = useState(false)

  const { t, i18n } = useTranslation()

  ////////////////
  const dropdownRef = useRef(null)
  const handleMouseOver = () => {
    const dropdownElem: any = dropdownRef.current
    if (!dropdownElem) return

    // Now, when a dropdown is hovered over, we add the scroll listener
    window.addEventListener('scroll', handleScrollPosition)

    const rect = dropdownElem.getBoundingClientRect()

    if (rect.bottom > window.innerHeight) {
      dropdownElem.style.bottom = '0'
    } else {
      dropdownElem.style.bottom = 'auto'
    }
  }

  const handleMouseOut = () => {
    // When the mouse is no longer over the dropdown, we remove the listener
    window.removeEventListener('scroll', handleScrollPosition)
  }

  const handleScrollPosition = () => {
    const dropdownElem: any = dropdownRef.current
    if (!dropdownElem) return

    const rect = dropdownElem.getBoundingClientRect()

    if (rect.bottom > window.innerHeight) {
      dropdownElem.style.bottom = '0'
    } else {
      dropdownElem.style.bottom = 'auto'
    }
  }

  useEffect(() => {
    // Clean up the event listener when the component is unmounted
    return () => {
      window.removeEventListener('scroll', handleScrollPosition)
    }
  }, [])

  ///////////////////

  return (
    <header className={themeConfig.semidark && themeConfig.menu === 'horizontal' ? 'dark' : ''}>
      <div className='shadow-sm'>
        <div className='relative flex w-full items-center bg-white px-5 py-2.5 dark:bg-black'>
          <div className='horizontal-logo flex items-center justify-between ltr:mr-2 rtl:ml-2 lg:hidden'>
            <Link href='/' className='main-logo flex shrink-0 items-center'>
              <img
                className='inline w-20 ltr:-ml-1 rtl:-mr-1'
                src='/assets/images/logo.png'
                alt='logo'
              />
            </Link>
            <button
              type='button'
              className='collapse-icon flex flex-none rounded-full bg-white-light/40 p-2 hover:bg-white-light/90 hover:text- warning ltr:ml-2 rtl:mr-2 dark:bg-dark/40 dark:text-[#d0d2d6] dark:hover:bg-dark/60 dark:hover:text- warning lg:hidden'
              onClick={() => dispatch(toggleSidebar())}
            >
              <Icons i={'24|side-toggle'} />
            </button>
          </div>

          <div className='hidden ltr:mr-2 rtl:ml-2 sm:block'></div>

          <div className='flex items-center space-x-1.5 ltr:ml-auto rtl:mr-auto rtl:space-x-reverse dark:text-[#d0d2d6] sm:flex-1 ltr:sm:ml-0 sm:rtl:mr-0 lg:space-x-2'>
            <div className='sm:ltr:mr-auto sm:rtl:ml-auto'></div>
            {!isChecked ? (
              <div>
                {pageTitle != 'Knowledge Import' ? (
                  <Link
                    href={{
                      pathname: '/import-knowledge',
                    }}
                  >
                    <button type='button' className='btn btn-warning mr-4 btn-custom'>
                      {/* <Icons i={'28|import'} /> */}
                      <span>Import Knowledge</span>
                    </button>
                  </Link>
                ) : null}
              </div>
            ) : null}

            {/* <div className='mt-1.5'>
              {showSwitch && <ToggleSwitch checked={isChecked} onToggle={setIsChecked} />}
            </div> */}
            {creditsRes && queriesRes && (
              <>
                {credits < 50 ? (
                  <div className='dropdown shrink-0'>
                    <Dropdown
                      button={
                        <div className='p-1 ml-auto mr-2 border-2 p-1 border-gray-300'>
                          {/* <button type='button' className='btn btn-primary custom-btn'> */}
                          Credits:
                          <span className='font-bold badge my-0 bg-white text-blue-500 rtl:mr-4'>
                            {credits}
                          </span>
                          {credits < 50 ? (
                            <Link
                              className='!py-3 text-blue-700'
                              href={{
                                pathname: '/credit-purchase',
                                // query: { f: 'i', email: session?.user?.email }, // i is inside
                                query: { f: 'i', email: appUser?.account_email }, // i is inside
                              }}
                            >
                              <span className='pl-1'>Buy credits now!</span>
                            </Link>
                          ) : null}
                          {/* </button> */}
                        </div>
                      }
                    >
                      <ul className='w-[250px] divide-y !py-0 text-dark dark:divide-white/10 dark:text-white-dark sm:w-[250px] border'>
                        <li onClick={(e) => e.stopPropagation()}>
                          <div className='flex items-center justify-between px-4 py-2 font-semibold'>
                            <h4 className='text-lg  font-bold'>Details</h4>
                          </div>
                        </li>

                        <>
                          <li className='dark:text-white-light/90 p-2 pl-5'>
                            Total Amount Paid:{' '}
                            <span className='text-green-500 text-md'>
                              £{creditsRes?.totalPrice} (
                              {creditsRes?.totalPrice && Math.round(creditsRes?.totalPrice / 0.15)})
                            </span>
                          </li>
                          <li className='dark:text-white-light/90 p-2 pl-5'>
                            Total Promo Credits:{' '}
                            <span className='text-green-500 text-md'>
                              {creditsRes?.totalCredits}
                            </span>
                          </li>
                          <li className='dark:text-white-light/90 p-2 pl-5'>
                            Total Queries:{' '}
                            <span className='text-red-500 text-md'>{queriesRes?.totalCount}</span>
                          </li>
                          <li className='dark:text-white-light/90 p-2  font-bold pl-5'>
                            Credit Balance: <span className='text-blue-500 text-md'>{credits}</span>
                          </li>
                        </>
                      </ul>
                    </Dropdown>
                  </div>
                ) : null}
              </>
            )}

            {/* {appUser.login_type !== 'super' ? (
              <div>
                {pageTitle != 'Knowledge Import' ? (
                  <Link
                    href={{
                      pathname: '/import-knowledge',
                    }}
                  >
                    <button type='button' className='btn btn-primary mr-4'>
                      <span>Create New Consultant</span>
                    </button>
                  </Link>
                ) : null}
              </div>
            ) : null} */}
            <div>
              {themeConfig.theme === 'light' ? (
                <button
                  className={`${
                    themeConfig.theme === 'light' &&
                    'flex items-center rounded-full bg-white-light/40 p-2 hover:bg-white-light/90 hover:text-warning dark:bg-dark/40 dark:hover:bg-dark/60'
                  }`}
                  onClick={() => dispatch(toggleTheme('dark'))}
                >
                  <Icons i={'24|theme-toggle-dark'} />
                </button>
              ) : (
                ''
              )}
              {themeConfig.theme === 'dark' && (
                <button
                  className={`${
                    themeConfig.theme === 'dark' &&
                    'flex items-center rounded-full bg-white-light/40 p-2 hover:bg-white-light/90 hover:text- warning dark:bg-dark/40 dark:hover:bg-dark/60'
                  }`}
                  onClick={() => dispatch(toggleTheme('system'))}
                >
                  <Icons i={'24|theme-toggle-system'} />
                </button>
              )}
              {themeConfig.theme === 'system' && (
                <button
                  className={`${
                    themeConfig.theme === 'system' &&
                    'flex items-center rounded-full bg-white-light/40 p-2 hover:bg-white-light/90 hover:text- warning dark:bg-dark/40 dark:hover:bg-dark/60'
                  }`}
                  onClick={() => dispatch(toggleTheme('light'))}
                >
                  <Icons i={'24|theme-toggle-light'} />
                </button>
              )}
            </div>
            <div className='dropdown flex shrink-0'>
              <Dropdown
                offset={[0, 8]}
                placement={`${isRtl ? 'bottom-start' : 'bottom-end'}`}
                btnClassName='relative group block'
                button={
                  <img
                    className='h-9 w-9 rounded-full object-cover saturate-50 group-hover:saturate-100'
                    src='/assets/images/usericon.png'
                    alt='userProfile'
                  />
                }
              >
                <ul className='w-[260px] !py-0 font-semibold text-dark dark:text-white-dark dark:text-white-light/90'>
                  <li>
                    <div className='flex items-center px-4 py-4'>
                      <img
                        className='h-10 w-10 rounded-md object-cover'
                        src='/assets/images/usericon.png'
                        alt='userProfile'
                      />
                      <div className='ltr:pl-4 rtl:pr-4'>
                        {/* <h4 className='text-base'>Jose</h4> */}
                        <button
                          type='button'
                          className='text-black/60 hover:text- warning dark:text-dark-light/60 dark:hover:text-white'
                        >
                          {appUser?.account_email === null ? '' : appUser?.account_email}
                        </button>
                        {/* <span className='rounded bg-success-light px-1 text-xs text-success'>
                          {appUser.plan_name}
                        </span> */}
                      </div>
                    </div>
                  </li>
                  {/* {appUser.user_type === 'admin' ? (
                    <>
                      {appUser.login_type !== 'super' ? (
                        <li>
                          <Link href='/users/profile' className='dark:hover:text-white'>
                            <Icons i={'24|profile'} />
                            Profile
                          </Link>
                        </li>
                      ) : null}

                      <li>
                        <Link href='/' className='dark:hover:text-white'>
                          <Icons i={'24|auth-link'} />
                          Sign up Auth Link
                        </Link>
                      </li>
                      <li>
                        <Link href='/' className='dark:hover:text-white'>
                          <Icons i={'24|presigned'} />
                          Presigned URL Files
                        </Link>
                      </li>
                    </>
                  ) : null} */}
                  {/* <li className='border-t border-white-light dark:border-white-light/10'>
                    {session?.user?.email && (
                      <Link
                        className='!py-3 text-slate-700'
                        href={{
                          pathname: '/book',
                        }}
                      >
                        <Icons i={'24|docu'} />
                        <span className='pl-1'>Recent</span>
                      </Link>
                    )}
                  </li> */}
                  {/* <li className='border-t border-white-light dark:border-white-light/10'>
                    {session?.user?.email && (
                      <Link
                        className='!py-3 text-slate-700'
                        href={{
                          pathname: '/pay',
                        }}
                      >
                        <Icons i={'24|dashboard'} />
                        <span className='pl-1'>pay</span>
                      </Link>
                    )}
                  </li> */}
                  <li className='border-t border-white-light dark:border-white-light/10'>
                    {/* {session?.user?.email && ( */}
                    <Link
                      className='!py-3 text-slate-700'
                      href={{
                        pathname: '/credit-purchase',
                        query: { f: 'i', email: appUser?.account_email }, // i is inside
                      }}
                    >
                      <Icons i={'24|dollar'} />
                      <span className='pl-1'>Credit Purchase</span>
                    </Link>
                    {/* )} */}
                  </li>
                  <li className='border-t border-white-light dark:border-white-light/10'>
                    <Link href='#' className='!py-3 text-danger' onClick={() => handleSignOut()}>
                      <Icons i={'24|signout'} />
                      Sign Out
                    </Link>
                  </li>
                </ul>
              </Dropdown>
            </div>
          </div>
        </div>

        {
          // menuData &&
          // isCheckedApp &&
          // menuData.map((category: MenuCategory) => {
          //   i++
          //   return (
          //     <ul
          //       key={`a${i}`}
          //       className='horizontal-menu hidden border-t border-[#ebedf2] bg-white py-1.5 px-6 font-semibold text-black rtl:space-x-reverse dark:border-[#191e3a] dark:bg-black dark:text-white-dark lg:space-x-1.5 xl:space-x-8'
          //     >
          //       {category.data.map((item) => {
          //         let dynamicQuery = null
          //         if (item.qry !== undefined) {
          //           let qryname: any = item.qry.para
          //           if (item.qry.value) {
          //             dynamicQuery = {
          //               [qryname]: item.qry.value,
          //             }
          //           } else {
          //             dynamicQuery = null
          //           }
          //         }
          //         i++
          //         return (
          //           <li key={`b${i}`} className='menu nav-item relative'>
          //             <Link
          //               href={{
          //                 pathname: item.path,
          //                 query: dynamicQuery,
          //               }}
          //             >
          //               <button type='button' className='nav-link'>
          //                 <div className='flex items-center'>
          //                   <Icons i={`24|${item.icon}`} />
          //                   <span className='px-1'>{item.DEPARTMENT}</span>
          //                 </div>
          //               </button>
          //             </Link>
          //             {item.FUNCTION && item.FUNCTION.length > 0 ? (
          //               <ul className='sub-menu' style={{ borderWidth: 1, borderColor: '#d7d7d7' }}>
          //                 {item.FUNCTION &&
          //                   item.FUNCTION.map((subItem) => {
          //                     i++
          //                     fn++
          //                     let t: any = 0
          //                     let b: any = undefined
          //                     // let t: any = undefined
          //                     // let b: any = undefined
          //                     if (item.DEPARTMENT === 'MARKETING') {
          //                       if (
          //                         subItem.text === 'Digital Marketing' ||
          //                         subItem.text === 'Branding' ||
          //                         subItem.text === 'Advertising' ||
          //                         subItem.text === 'Public Relations' ||
          //                         subItem.text === 'Social Media Management' ||
          //                         subItem.text === 'Event Marketing'
          //                       ) {
          //                         t = 0
          //                         b = undefined
          //                       } else {
          //                         t = undefined
          //                         b = -150
          //                       }
          //                     } else if (item.DEPARTMENT === 'FINANCE') {
          //                       if (
          //                         subItem.text === 'Financial Systems Management' ||
          //                         subItem.text === 'Regulatory Compliance' ||
          //                         subItem.text === 'Treasury Management' ||
          //                         subItem.text === 'Currency Management'
          //                       ) {
          //                         t = undefined
          //                         b = 0
          //                       } else {
          //                         t = 0
          //                         b = undefined
          //                       }
          //                     }

          //                     return (
          //                       <li
          //                         key={`c${i}`}
          //                         // className='relative'
          //                       >
          //                         <button type='button'>
          //                           {subItem.text}
          //                           <div className='ltr:ml-auto rtl:mr-auto rtl:rotate-180'>
          //                             <Icons i={'24|right-arrow'} />
          //                           </div>
          //                         </button>
          //                         <ul
          //                           style={{
          //                             position: 'absolute',
          //                             bottom: b,
          //                             top: t,
          //                             borderWidth: 1,
          //                             borderColor: '#d7d7d7',
          //                           }}
          //                           className='dropdown absolute z-[10] hidden min-w-[180px] rounded bg-white p-0 py-2 text-dark shadow ltr:left-[95%] rtl:right-[95%] dark:bg-[#1b2e4b] dark:text-white-dark'
          //                           ref={dropdownRef}
          //                           onMouseOver={handleMouseOver}
          //                           onMouseOut={handleMouseOut}
          //                         >
          //                           {subItem.SKILLS &&
          //                             subItem.SKILLS.map((subSubMenu) => {
          //                               skil++
          //                               //console.log('SKILLS', skil + ' ' + subSubMenu.text)

          //                               if (subSubMenu) {
          //                                 let value = null
          //                                 let path = null
          //                                 let qry = null
          //                                 let subItem = subSubMenu.text
          //                                 if (subSubMenu.qry && subSubMenu.qry.action) {
          //                                   let el: any = ['seo', 'ppc'] // for seo and ppc, can add more
          //                                   if (el.includes(subSubMenu.qry.action)) {
          //                                     if (subSubMenu.qry.value) {
          //                                       value = subSubMenu.qry.value
          //                                       path = subSubMenu.qry.path
          //                                       let qryname: any = subSubMenu.qry.para?.split('|')
          //                                       qry = {
          //                                         [qryname[0]]: subSubMenu.qry.value,
          //                                         [qryname[1]]: subSubMenu.qry.value.toUpperCase(),
          //                                       }
          //                                     }
          //                                     i++
          //                                     return (
          //                                       <li key={i}>
          //                                         <Link
          //                                           href={{
          //                                             pathname: path,
          //                                             query: qry,
          //                                           }}
          //                                         >
          //                                           {subSubMenu.text}
          //                                         </Link>
          //                                       </li>
          //                                     )
          //                                   }
          //                                 } else {
          //                                   // if (subSubMenu.SUBSKILLS) {
          //                                   //   i++
          //                                   //   return (
          //                                   //     <li key={`d${i}`} className='relative'>
          //                                   //       <button type='button'>
          //                                   //         {subSubMenu.text}
          //                                   //         <div className='ltr:ml-auto rtl:mr-auto rtl:rotate-180'>
          //                                   //           <Icons i={'24|right-arrow'} />
          //                                   //         </div>
          //                                   //       </button>
          //                                   //       <ul
          //                                   //         style={{
          //                                   //           position: 'absolute',
          //                                   //           top: -80,
          //                                   //           borderWidth: 1,
          //                                   //           borderColor: '#d7d7d7',
          //                                   //         }}
          //                                   //         className='absolute top-0 z-[10] hidden min-w-[180px] rounded bg-white p-0 py-2 text-dark shadow ltr:left-[95%] rtl:right-[95%] dark:bg-[#1b2e4b] dark:text-white-dark'
          //                                   //       >
          //                                   //         {subSubMenu.SUBSKILLS.map((subSubSubMenu) => {
          //                                   //           subskil++
          //                                   //           console.log("SUBSKILLS", subskil+" "+subSubSubMenu.text)
          //                                   //            /*if (subSubSubMenu.ACTIVITIES) {
          //                                   //             i++

          //                                   //             return (
          //                                   //               <li key={`f${i}`} className='relative'>
          //                                   //                 <button type='button'>
          //                                   //                   {subSubSubMenu.text}
          //                                   //                   <div className='ltr:ml-auto rtl:mr-auto rtl:rotate-180'>
          //                                   //                     <Icons i={'24|right-arrow'} />
          //                                   //                   </div>
          //                                   //                 </button>
          //                                   //                 <ul
          //                                   //                   style={{
          //                                   //                     position: 'absolute',
          //                                   //                     top: -80,
          //                                   //                     borderWidth: 1,
          //                                   //                     borderColor: '#d7d7d7',
          //                                   //                   }}
          //                                   //                   className='absolute top-0 z-[10] hidden min-w-[180px] rounded bg-white p-0 py-2 text-dark shadow ltr:left-[95%] rtl:right-[95%] dark:bg-[#1b2e4b] dark:text-white-dark'
          //                                   //                 >
          //                                   //                   {subSubSubMenu.ACTIVITIES.map(
          //                                   //                     (subSubSubSubMenu) => {
          //                                   //                       i++;
          //                                   //                       acti++
          //                                   //                       console.log("ACTIVITIES", acti);
          //                                   //                       return (
          //                                   //                         <li key={`g${i}`}>
          //                                   //                           <Link
          //                                   //                             href={{
          //                                   //                               pathname: '#',
          //                                   //                               query: '',
          //                                   //                             }}
          //                                   //                           >
          //                                   //                             {subSubSubSubMenu.text}
          //                                   //                           </Link>
          //                                   //                         </li>
          //                                   //                       )
          //                                   //                     },
          //                                   //                   )}

          //                                   //                 </ul>
          //                                   //               </li>
          //                                   //             )

          //                                   //           } else {
          //                                   //             if (subSubSubMenu) {
          //                                   //               i++
          //                                   //               return (
          //                                   //                 <li key={`e${i}`}>
          //                                   //                   <Link
          //                                   //                     href={{
          //                                   //                       pathname: '#',
          //                                   //                       query: '',
          //                                   //                     }}
          //                                   //                   >
          //                                   //                     {subSubSubMenu.text}
          //                                   //                   </Link>
          //                                   //                 </li>
          //                                   //               )
          //                                   //             }
          //                                   //           } */
          //                                   //           if (subSubSubMenu) {
          //                                   //             i++
          //                                   //             return (
          //                                   //               <li key={`e${i}`}>
          //                                   //                 <Link
          //                                   //                   href={{
          //                                   //                     pathname: '#',
          //                                   //                     query: '',
          //                                   //                   }}
          //                                   //                 >
          //                                   //                   {subSubSubMenu.text}
          //                                   //                 </Link>
          //                                   //               </li>
          //                                   //             )
          //                                   //           }
          //                                   //         })}
          //                                   //       </ul>
          //                                   //     </li>
          //                                   //   )
          //                                   // } else {
          //                                   i++
          //                                   return (
          //                                     <li key={`f${i}`}>
          //                                       <Link href='' onClick={() => findInTree(subItem)}>
          //                                         {subItem}
          //                                       </Link>
          //                                       {/* <p className='pl-4 pt-1 pb-1'>{subSubMenu.text}</p> */}
          //                                     </li>
          //                                   )
          //                                   // }
          //                                 }
          //                               }
          //                             })}
          //                         </ul>
          //                       </li>
          //                     )
          //                   })}
          //               </ul>
          //             ) : null}
          //           </li>
          //         )
          //       })}
          //     </ul>
          //   )
          // })
        }

        {!isCheckedApp && (
          <ul className='horizontal-menu hidden border-t border-[#ebedf2] bg-white py-1.5 px-6 font-semibold text-black rtl:space-x-reverse dark:border-[#191e3a] dark:bg-black dark:text-white-dark lg:space-x-1.5 xl:space-x-8'>
            <li className='menu nav-item relative'>
              <Link href='/knowledge'>
                <button type='button' className='nav-link'>
                  <div className='flex items-center'>
                    <Icons i={'24|dashboard'} />
                    <span className='px-1'>{t('Knowledge Base')}</span>
                  </div>
                </button>
              </Link>
            </li>
            <li className='menu nav-item relative'>
              <Link href='/support'>
                <button type='button' className='nav-link'>
                  <div className='flex items-center'>
                    <Icons i={'24|support'} />
                    <span className='px-1'>{t('Support')}</span>
                  </div>
                </button>
              </Link>
            </li>
            <li className='menu nav-item relative'>
              <Link href='/affiliate-partners'>
                <button type='button' className='nav-link'>
                  <div className='flex items-center'>
                    <Icons i={'24|partners'} />
                    <span className='px-1'>{t('Partners')}</span>
                  </div>
                </button>
              </Link>
            </li>
          </ul>
        )}
      </div>
    </header>
  )
}

export default Header
