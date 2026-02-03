import PerfectScrollbar from 'react-perfect-scrollbar'
import { useTranslation } from 'react-i18next'
import { useDispatch, useSelector } from 'react-redux'
import Link from 'next/link'
import { toggleSidebar } from '../../store/configSlice'
import AnimateHeight from 'react-animate-height'
import { IRootState } from '../../store'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Icons from '../elements/Icons'
import { setSkillSelected } from '../../store/utilsSlice'
let i: number = 0
let fn: number = 0
let skil: number = 0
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
const Sidebar = () => {
  const router = useRouter()
  const [openSubmenus, setOpenSubmenus] = useState<string[]>([]) // Store open submenu IDs
  const [openSubSubmenus, setOpenSubSubmenus] = useState<string[]>([]) // Store open submenu IDs
  const menuData: any = useSelector((state: IRootState) => state.utilsSlice.menuData)
  const themeConfig = useSelector((state: IRootState) => state.themeConfig)
  const semidark = useSelector((state: IRootState) => state.themeConfig.semidark)
  const isCheckedApp: any = useSelector((state: IRootState) => state.utilsSlice.isCheckedApp)

  const toggleSubmenu = (submenuId: string) => {
    console.log('submenuId', submenuId)
    setOpenSubmenus((prevOpenSubmenus) => {
      if (prevOpenSubmenus.includes(submenuId)) {
        return prevOpenSubmenus.filter((id) => id !== submenuId)
      } else {
        return [...prevOpenSubmenus, submenuId]
      }
    })
  }

  const toggleSubSubmenu = (subsubmenuId: string) => {
    console.log('subsubmenuId', subsubmenuId)
    setOpenSubSubmenus((prevOpenSubmenus) => {
      if (prevOpenSubmenus.includes(subsubmenuId)) {
        return prevOpenSubmenus.filter((id) => id !== subsubmenuId)
      } else {
        return [...prevOpenSubmenus, subsubmenuId]
      }
    })
  }

  useEffect(() => {
    console.log(openSubmenus)
  }, [openSubmenus])

  const appUser: any = useSelector((state: IRootState) => state.userSlice.appUser)
  useEffect(() => {
    const selector = document.querySelector(
      '.sidebar ul a[href="' + window.location.pathname + '"]',
    )
    if (selector) {
      selector.classList.add('active')
      const ul: any = selector.closest('ul.sub-menu')
      if (ul) {
        let ele: any = ul.closest('li.menu').querySelectorAll('.nav-link') || []
        if (ele.length) {
          ele = ele[0]
          setTimeout(() => {
            ele.click()
          })
        }
      }
    }
  }, [])

  useEffect(() => {
    setActiveRoute()
    if (window.innerWidth < 1024 && themeConfig.sidebar) {
      dispatch(toggleSidebar())
    }
  }, [router.pathname])
  const setActiveRoute = () => {
    let allLinks = document.querySelectorAll('.sidebar ul a.active')
    for (let i = 0; i < allLinks.length; i++) {
      const element = allLinks[i]
      element?.classList.remove('active')
    }
    const selector = document.querySelector(
      '.sidebar ul a[href="' + window.location.pathname + '"]',
    )
    selector?.classList.add('active')
  }
  const dispatch = useDispatch()
  const { t } = useTranslation()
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
                    dispatch(toggleSidebar())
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

  return (
    <>
      {isCheckedApp ? (
        <>
          <div className={semidark ? 'dark' : ''}>
            <nav
              className={`sidebar fixed top-0 bottom-0 z-50 h-full min-h-screen w-[260px] shadow-[5px_0_25px_0_rgba(94,92,154,0.1)] transition-all duration-300 ${
                semidark ? 'text-white-dark' : ''
              }`}
            >
              <div className='h-full bg-white dark:bg-black'>
                <div className='flex items-center justify-between px-4 py-3'>
                  <Link href='/' className='main-logo flex shrink-0 items-center'>
                    <img
                      className='ml-[5px] w-20 flex-none'
                      src='/assets/images/logo.png'
                      alt='logo'
                    />
                  </Link>
                  <button
                    type='button'
                    className='collapse-icon flex h-8 w-8 items-center rounded-full transition duration-300 hover:bg-gray-500/10 rtl:rotate-180 dark:text-white-light dark:hover:bg-dark-light/10'
                    onClick={() => dispatch(toggleSidebar())}
                  >
                    <svg
                      width='24'
                      height='24'
                      viewBox='0 0 24 24'
                      fill='none'
                      xmlns='http://www.w3.org/2000/svg'
                      className='m-auto h-5 w-5'
                    >
                      <path
                        d='M13 19L7 12L13 5'
                        stroke='currentColor'
                        strokeWidth='1.5'
                        strokeLinecap='round'
                        strokeLinejoin='round'
                      />
                      <path
                        opacity='0.5'
                        d='M16.9998 19L10.9998 12L16.9998 5'
                        stroke='currentColor'
                        strokeWidth='1.5'
                        strokeLinecap='round'
                        strokeLinejoin='round'
                      />
                    </svg>
                  </button>
                </div>
                {/* <PerfectScrollbar className='relative h-[calc(100vh-80px)]'>
                  {menuData &&
                    menuData.map((category: MenuCategory) => {
                      i++
                      return (
                        <ul key={`a${i}`} className='relative space-y-0.5 p-4 py-0 font-semibold'>
                          {category.data.map((item: any) => {
                            let dynamicQuery = null
                            if (item.qry !== undefined) {
                              let qryname: any = item.qry.para
                              if (item.qry.value) {
                                dynamicQuery = {
                                  [qryname]: item.qry.value,
                                }
                              } else {
                                dynamicQuery = null
                              }
                            }
                            i++
                            return (
                              <li key={`b${i}`} className='menu nav-item'>
                                {item.FUNCTION && item.FUNCTION?.length > 0 ? (
                                  <button
                                    type='button'
                                    className={`${
                                      openSubmenus.includes(item.DEPARTMENT) ? 'active' : ''
                                    } nav-link group w-full`}
                                    onClick={() => toggleSubmenu(item.DEPARTMENT)}
                                  >
                                    <div className='flex items-center'>
                                      <Icons i={`24|${item.icon}`} />
                                      <span className='text-black ltr:pl-3 rtl:pr-3 dark:text-[#506690] dark:group-hover:text-white-dark'>
                                        {item.DEPARTMENT}
                                      </span>
                                    </div>
                                    <div
                                      className={
                                        openSubmenus.includes(item.DEPARTMENT)
                                          ? '!rotate-90'
                                          : 'rtl:rotate-180'
                                      }
                                    >
                                      <Icons i={'24|rotating'} />
                                    </div>
                                  </button>
                                ) : (
                                  <Link href='/' className='group'>
                                    <div className='flex items-center'>
                                      <Icons i={`24|${item.icon}`} />
                                      <span className='text-black ltr:pl-3 rtl:pr-3 dark:text-[#506690] dark:group-hover:text-white-dark'>
                                        {item.DEPARTMENT}
                                      </span>
                                    </div>
                                  </Link>
                                )}

                                {item.FUNCTION && item.FUNCTION.length > 0 ? (
                                  <AnimateHeight
                                    duration={300}
                                    height={openSubmenus.includes(item.DEPARTMENT) ? 'auto' : 0}
                                  >
                                    <ul className='sub-menu text-gray-500'>
                                      {item.FUNCTION &&
                                        item.FUNCTION.map((subItem: any) => {
                                          i++
                                          fn++
                                          let t: any = subItem.top
                                          return (
                                            <li key={`c${i}`} className='menu nav-item'>
                                              <button
                                                type='button'
                                                className={`w-full before:h-[5px] before:w-[5px] before:rounded before:bg-gray-300 hover:bg-gray-100 ltr:before:mr-2 rtl:before:ml-2 dark:text-[#888ea8] dark:hover:bg-gray-900`}
                                                onClick={() => toggleSubSubmenu(subItem.text)}
                                              >
                                                {subItem.text}
                                                <div
                                                  className={`${
                                                    openSubSubmenus.includes(subItem.text)
                                                      ? '!rotate-90'
                                                      : ''
                                                  } ltr:ml-auto rtl:mr-auto rtl:rotate-180`}
                                                >
                                                  <svg
                                                    width='16'
                                                    height='16'
                                                    viewBox='0 0 24 24'
                                                    fill='none'
                                                    xmlns='http://www.w3.org/2000/svg'
                                                  >
                                                    <path
                                                      d='M9 5L15 12L9 19'
                                                      stroke='currentColor'
                                                      strokeWidth='1.5'
                                                      strokeLinecap='round'
                                                      strokeLinejoin='round'
                                                    />
                                                  </svg>
                                                </div>
                                              </button>
                                              <AnimateHeight
                                                duration={300}
                                                height={
                                                  openSubSubmenus.includes(subItem.text)
                                                    ? 'auto'
                                                    : 0
                                                }
                                              >
                                                <ul className='subsub-menu text-gray-500'>
                                                  {subItem.SKILLS &&
                                                    subItem.SKILLS.map((subSubMenu: any) => {
                                                      skil++
                                                      if (subSubMenu) {
                                                        let value = null
                                                        let path = null
                                                        let qry = null
                                                        if (
                                                          subSubMenu.qry &&
                                                          subSubMenu.qry.action
                                                        ) {
                                                          // let el: any = ['seo', 'ppc'] // for seo and ppc, can add more
                                                          // if (el.includes(subSubMenu.qry.action)) {
                                                          //   if (subSubMenu.qry.value) {
                                                          //     value = subSubMenu.qry.value
                                                          //     path = subSubMenu.qry.path
                                                          //     let qryname: any =
                                                          //       subSubMenu.qry.para?.split('|')
                                                          //     qry = {
                                                          //       [qryname[0]]: subSubMenu.qry.value,
                                                          //       [qryname[1]]:
                                                          //         subSubMenu.qry.value.toUpperCase(),
                                                          //     }
                                                          //   }
                                                          //   i++
                                                          //   return (
                                                          //     <li key={i}>
                                                          //       <Link
                                                          //         href={{
                                                          //           pathname: path,
                                                          //           query: qry,
                                                          //         }}
                                                          //       >
                                                          //         {subSubMenu.text}
                                                          //       </Link>
                                                          //     </li>
                                                          //   )
                                                          // }
                                                        } else {
                                                          i++
                                                          return (
                                                            <li key={`f${i}`}>
                                                              <Link
                                                                href=''
                                                                onClick={() =>
                                                                  findInTree(subSubMenu.text)
                                                                }
                                                              >
                                                                {subSubMenu.text}
                                                              </Link>
                                                            </li>
                                                          )
                                                        }
                                                      }
                                                    })}
                                                </ul>
                                              </AnimateHeight>
                                            </li>
                                          )
                                        })}
                                    </ul>
                                  </AnimateHeight>
                                ) : null}
                              </li>
                            )
                          })}
                        </ul>
                      )
                    })}
                </PerfectScrollbar> */}
              </div>
            </nav>
          </div>
        </>
      ) : (
        <>
          <div className={semidark ? 'dark' : ''}>
            <nav
              className={`sidebar fixed top-0 bottom-0 z-50 h-full min-h-screen w-[260px] shadow-[5px_0_25px_0_rgba(94,92,154,0.1)] transition-all duration-300 ${
                semidark ? 'text-white-dark' : ''
              }`}
            >
              <div className='h-full bg-white dark:bg-black'>
                <div className='flex items-center justify-between px-4 py-3'>
                  <Link href='/' className='main-logo flex shrink-0 items-center'>
                    <img
                      className='inline w-20 ltr:-ml-1 rtl:-mr-1'
                      src='/assets/images/logo.png'
                      alt='logo'
                    />
                  </Link>

                  <button
                    type='button'
                    className='collapse-icon flex h-8 w-8 items-center rounded-full transition duration-300 hover:bg-gray-500/10 rtl:rotate-180 dark:text-white-light dark:hover:bg-dark-light/10'
                    onClick={() => dispatch(toggleSidebar())}
                  >
                    <Icons i={'24|toggle'} />
                  </button>
                </div>
                <PerfectScrollbar className='relative h-[calc(100vh-80px)]'>
                  <ul className='relative space-y-0.5 p-4 py-0 font-semibold'>
                    <li className='nav-item'>
                      <ul>
                        {appUser?.login_type !== 'super' ? (
                          <li className='nav-item'>
                            <Link href='/knowledge' className='group'>
                              <div className='flex items-center'>
                                <Icons i={'24|myspaces'} />

                                <span className='text-black ltr:pl-3 rtl:pr-3 dark:text-[#506690] dark:group-hover:text-white-dark'>
                                  {t('My Spaces')}
                                </span>
                              </div>
                            </Link>
                          </li>
                        ) : null}
                        {appUser?.user_type === 'admin' && appUser?.login_type !== 'super' ? (
                          <li className='nav-item'>
                            <Link href='/import-knowledge' className='group'>
                              <div className='flex items-center'>
                                <Icons i={'24|dash-import'} />

                                <span className='text-black ltr:pl-3 rtl:pr-3 dark:text-[#506690] dark:group-hover:text-white-dark'>
                                  {t('Import Knowledge')}
                                </span>
                              </div>
                            </Link>
                          </li>
                        ) : null}
                        <li className='nav-item'>
                          <Link href='/support' className='group'>
                            <div className='flex items-center'>
                              <Icons i={'24|support'} />
                              <span className='text-black ltr:pl-3 rtl:pr-3 dark:text-[#506690] dark:group-hover:text-white-dark'>
                                {t('Support')}
                              </span>
                            </div>
                          </Link>
                        </li>
                        <li className='nav-item'>
                          <Link href='/affiliate-partners' className='group'>
                            <div className='flex items-center'>
                              <Icons i={'24|partners'} />

                              <span className='text-black ltr:pl-3 rtl:pr-3 dark:text-[#506690] dark:group-hover:text-white-dark'>
                                {t('Affiliate Partners')}
                              </span>
                            </div>
                          </Link>
                        </li>
                      </ul>
                    </li>
                  </ul>
                </PerfectScrollbar>
              </div>
            </nav>
          </div>
        </>
      )}
    </>
  )
}
export default Sidebar
