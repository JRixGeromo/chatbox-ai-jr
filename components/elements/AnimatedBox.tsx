import { PropsWithChildren } from 'react'

const AnimatedBox = ({ children }: PropsWithChildren) => {
  return (
    <span className='bg-white dark:bg-black text-[#525256] dark:text-white-light border border-warning w-[150px] h-[70px] lg:w-[200px] lg:h-[60px] rounded flex justify-center items-center text-xl lg:text-3xl font-bold -mt-[30px] shadow-[0_0_15px_1px_rgba(113,106,202,0.20)] transition-all duration-300 group-hover:-translate-y-[10px]'>
      {children}
    </span>
  )
}

export default AnimatedBox
