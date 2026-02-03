import { PropsWithChildren } from 'react'
import App from '../../App'

const FormWrapper = ({ children }: PropsWithChildren) => {
  return (
    // <div className="hidden h-[90vh] w-1/2 flex-col  items-center justify-center lg:flex">
    // <div className="hidden h-[90vh] w-1/2 flex-col  items-center justify-center bg-gradient-to-t from-[#a6a6a6] to-[#ffffff] p-4 text-white dark:text-black lg:flex">
    <div className='hidden min-h-screen w-1/2 flex-col  items-center justify-center border-r border-black-dark-light lg:flex'>
      {children}
    </div>
  )
}

export default FormWrapper
