import { FunctionComponent, PropsWithChildren } from 'react'

interface LayoutProps {
  h?: number
  w?: number
}

const BoxContainer: FunctionComponent<PropsWithChildren<LayoutProps>> = ({ children, h, w }) => {
  return (
    <div className='mb-5 flex justify-center'>
      <div className='panel' style={{ minHeight: h, width: w }}>
        {children}
      </div>
    </div>
  )
}

export default BoxContainer
