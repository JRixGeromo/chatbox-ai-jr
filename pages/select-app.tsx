//prevent from closing app when selecting outside the modal
import { Dialog, Transition } from '@headlessui/react';
import React, { Fragment, useState } from 'react';
import { useRouter } from 'next/router';
import { useDispatch, useSelector } from 'react-redux'
import {
  setIsCheckedApp,
} from '../store/utilsSlice'
import Icons from '../components/elements/Icons'
import { setIsLoadingUtils } from '../store/utilsSlice'

const SelectApp = () => {
  const [appModal, setAppModal] = useState(true);
  const router = useRouter();
  const dispatch = useDispatch()
  
  const goApp = (lnk: any) => {
    dispatch(setIsLoadingUtils(true))
    if (lnk === "/") {
      dispatch(setIsCheckedApp(true))
    } else { 
      dispatch(setIsCheckedApp(false))
    }
    router.push(lnk);
    setAppModal(false)
  }

  return (
    <div className='mb-5'>
      <div className='flex flex-wrap items-center justify-center gap-2'>
        <Transition appear show={appModal} as={Fragment}>
          {/* <Dialog as='div' open={appModal} onClose={() => setAppModal(false)}> */}
          <Dialog as='div' open={appModal} onClose={() => {}}>
            <Transition.Child
              as={Fragment}
              enter='ease-out duration-300'
              enterFrom='opacity-0'
              enterTo='opacity-100'
              leave='ease-in duration-200'
              leaveFrom='opacity-100'
              leaveTo='opacity-0'
            >
              <div className='fixed inset-0' />
            </Transition.Child>
            <div
              id='rotatein_left_modal'
              className='fixed inset-0 z-[999] overflow-y-auto select-app-bg'
            >
              <div className='flex items-start justify-center min-h-screen px-4'>
                <Dialog.Panel className='panel border-0 p-0 rounded-lg overflow-hidden w-full max-w-lg my-8 text-black dark:text-white-dark animate__animated'>
                <img
                  className='absolute top-0 right-0 h-9 w-auto'
                  src='/assets/images/dojagroup.png'
                  alt='logo'
                />
                  <div className='flex bg-[#fbfbfb] dark:bg-[#121c2c] items-center justify-between px-5 py-3 mt-4'>
                    <h5 className='font-bold text-lg'>Select What Application to Use</h5>
                  </div>
                  <div className='flex flex-col items-center p-5 mb-10 mt-5'>
                    <button
                      className='p-4 border border-gray-200 rounded hover:border-blue-500 w-[300px]'
                      onClick={() => goApp('/')}
                    >
                      <div className='flex items-center'>
                        <Icons i={'28|dashboard'} />
                        <span className='text-black-500 ltr:pl-3 rtl:pr-3 dark:text-[#506690] dark:hover:text-white-dark'>
                          Use Quick Start Application
                        </span>
                      </div>
                    </button>
                    <button
                      className='p-4 border border-gray-200 rounded hover:border-orange-500 w-[300px] mt-5'
                      onClick={() => goApp('/knowledge')}
                    >
                      <div className='flex items-center'>
                        <Icons i={'28|myspaces'} />
                        <span className='text-black ltr:pl-3 rtl:pr-3 dark:text-[#506690] dark:hover:text-white-dark'>
                          Use Atom Application
                        </span>
                      </div>
                    </button>
                  </div>
                </Dialog.Panel>
              </div>
            </div>
          </Dialog>
        </Transition>
      </div>
    </div>
  );
}

export default SelectApp;
