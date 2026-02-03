import { FunctionComponent, PropsWithChildren } from 'react'

interface LayoutProps {
  h?: number
  w?: number
}

const ShadowedBox: FunctionComponent<PropsWithChildren<LayoutProps>> = ({ children, h, w }) => {
  return (
    // flex justify-center items-center h-screen
    <div
      className='mb-5 flex justify-center items-center'
      style={{
        // width: "200px",
        // height: "200px",
        backgroundColor: '#fff',
        border: '1px solid #ddd',
        borderRadius: '10px' /* Add rounded corners */,
        boxShadow: '0 0 10px rgba(0, 0, 0, 0.3)',
      }}
    >
      <div className='panel w-full' style={{ minHeight: h, width: w }}>
        {children}
      </div>
    </div>
  )
}

export default ShadowedBox
