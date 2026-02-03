import { FunctionComponent, PropsWithChildren } from 'react'

interface LayoutProps {
  h?: number
  w?: number
}

const BoxNoShadow: FunctionComponent<PropsWithChildren<LayoutProps>> = ({ children, h, w }) => {
  return (
    <div className='mb-5 flex justify-center'>
      <div className='panel w-full' style={{ minHeight: h, width: w }}>
        {children}
      </div>
    </div>
  )
}

export default BoxNoShadow
