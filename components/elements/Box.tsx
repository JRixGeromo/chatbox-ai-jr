import { PropsWithChildren } from 'react'

const BoxLayout = ({ children }: PropsWithChildren) => {
  return (
    <div className='py-1 px-6'>
      <div className='mb-5 flex items-center justify-center'>
        {/* <div className='panel w-full min-w-[140px] bg-white shadow-[4px_6px_10px_-3px_#bfc9d4] rounded border border-white-light dark:border-[#1b2e4b] dark:bg-[#191e3a] dark:shadow-none'>
          {children}
        </div> */}
        <div className='panel w-full min-w-[140px] rounded border border-white-light dark:border-[#1b2e4b] dark:bg-[#191e3a] dark:shadow-none'>
          {children}
        </div>
      </div>
    </div>
  )
}

export default BoxLayout
