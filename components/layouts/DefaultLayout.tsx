import { IRootState } from '@/store'
import { toggleSidebar } from '@/store/configSlice'
import { PropsWithChildren, useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import App from '../../App'
import Footer from './Footer'
import Header from './Header'
import Sidebar from './Sidebar'
import Setting from './Setting'
import Portals from '../../components/Portals'
import { useRouter } from 'next/router'

import Loader from '../elements/Loader'
import { initFirebase } from '../../lib/firebase'
import { getAuth, onAuthStateChanged } from 'firebase/auth'
import { setUserAuthState } from '../../store/userSlice'
import { setIsLoadingUtils, getMenu } from '../../store/utilsSlice'
import { getFirestore, getDoc, doc } from 'firebase/firestore'

// import menuData from '../../services/menu_new.json'
import menuData from '../../services/menu-final.json'
import { useSession, signIn, signOut, getSession } from 'next-auth/react'
import { CheckAuth } from '../../services/CheckAuth'

const DefaultLayout = ({ children }: PropsWithChildren) => {
  const { data: session } = useSession()
  ///////////////
  initFirebase()
  const db = getFirestore()
  const router = useRouter()
  const dispatch = useDispatch()
  const auth = getAuth()
  const utilIsLoading = useSelector((state: IRootState) => state.utilsSlice.utilIsLoading)
  const [isMounted, setIsMounted] = useState(false)
  const [isMenuLoaded, setIsMenuLoaded] = useState(menuData)
  const appUser: any = useSelector((state: IRootState) => state.userSlice.appUser)
  // const auth = getAuth()
  useEffect(() => {
    if (isMenuLoaded) {
      dispatch(getMenu(menuData))
    }
  }, [isMenuLoaded])

  useEffect(() => {
    if (isMounted) {
      if (!session && !appUser) {
        onAuthStateChanged(auth, async (user) => {
          console.log('user', user)
          if (user) {
            let manualLogin: any = user
            CheckAuth(null, dispatch, router, manualLogin, 'login')
          } else {
            router.push('/auth/login')
          }
        })
      }
    }
  }, [session, appUser, isMounted])

  useEffect(() => {
    setIsMounted(true)
    dispatch(setIsLoadingUtils(false))
  }, [])

  useEffect(() => {}, [isMounted])

  ///////////////

  const [showLoader, setShowLoader] = useState(true)
  const [showTopButton, setShowTopButton] = useState(false)
  const themeConfig = useSelector((state: IRootState) => state.themeConfig)
  const [animation, setAnimation] = useState(themeConfig.animation)

  const goToTop = () => {
    document.body.scrollTop = 0
    document.documentElement.scrollTop = 0
  }

  const onScrollHandler = () => {
    if (document.body.scrollTop > 50 || document.documentElement.scrollTop > 50) {
      setShowTopButton(true)
    } else {
      setShowTopButton(false)
    }
  }

  useEffect(() => {
    window.addEventListener('scroll', onScrollHandler)

    const screenLoader = document.getElementsByClassName('screen_loader')
    if (screenLoader?.length) {
      setTimeout(() => {
        setShowLoader(false)
      }, 200)
    }

    router.events.on('beforeHistoryChange', () => {
      setAnimation(themeConfig.animation)
    })
    return () => {
      window.removeEventListener('onscroll', onScrollHandler)
    }
  })

  useEffect(() => {
    setAnimation(themeConfig.animation)
  }, [themeConfig.animation])

  useEffect(() => {
    setTimeout(() => {
      setAnimation('')
    }, 1100)
  }, [router.asPath])

  return (
    <App>
      {/* BEGIN MAIN CONTAINER */}
      <div className='relative max-h-screen bg-[#efefef] dark:bg-[#060818]'>
        {/* <div className="relative"> */}
        {/* screen loader  */}
        {utilIsLoading && <Loader />}
        {/* sidebar menu overlay */}
        <div
          className={`${
            (!themeConfig.sidebar && 'hidden') || ''
          } fixed inset-0 z-50 bg-[black]/60 lg:hidden`}
          onClick={() => dispatch(toggleSidebar())}
        ></div>
        <div className='fixed z-50 ltr:right-6 rtl:left-6 bottom-2'>
          {showTopButton && (
            <button
              type='button'
              className='btn btn-outline-primary animate-pulse rounded-full bg-[#fafafa] p-2 dark:bg-[#060818] dark:hover:bg-primary'
              onClick={goToTop}
            >
              <svg
                width='24'
                height='24'
                className='h-4 w-4'
                viewBox='0 0 24 24'
                fill='none'
                xmlns='http://www.w3.org/2000/svg'
              >
                <path
                  opacity='0.5'
                  fillRule='evenodd'
                  clipRule='evenodd'
                  d='M12 20.75C12.4142 20.75 12.75 20.4142 12.75 20L12.75 10.75L11.25 10.75L11.25 20C11.25 20.4142 11.5858 20.75 12 20.75Z'
                  fill='currentColor'
                ></path>
                <path
                  d='M6.00002 10.75C5.69667 10.75 5.4232 10.5673 5.30711 10.287C5.19103 10.0068 5.25519 9.68417 5.46969 9.46967L11.4697 3.46967C11.6103 3.32902 11.8011 3.25 12 3.25C12.1989 3.25 12.3897 3.32902 12.5304 3.46967L18.5304 9.46967C18.7449 9.68417 18.809 10.0068 18.6929 10.287C18.5768 10.5673 18.3034 10.75 18 10.75L6.00002 10.75Z'
                  fill='currentColor'
                ></path>
              </svg>
            </button>
          )}
        </div>
        {/* BEGIN APP SETTING LAUNCHER */}
        <Setting />
        {/* END APP SETTING LAUNCHER */}
        <div
          className={`${themeConfig.navbar} main-container min-h-screen text-black dark:text-white-dark`}
        >
          {/* BEGIN SIDEBAR */}
          <Sidebar />
          {/* END SIDEBAR */}
          {/* BEGIN CONTENT AREA */}
          <div className='main-content'>
            {/* BEGIN TOP NAVBAR */}
            <Header />
            {/* END TOP NAVBAR */}
            <div className={`${animation} animate__animated p-6`}>
              {children}
              {/* BEGIN FOOTER */}
              {/* <Footer /> */}
              {/* END FOOTER */}
            </div>
            <Portals />
          </div>
          {/* END CONTENT AREA */}
        </div>
      </div>
    </App>
  )
}

export default DefaultLayout
