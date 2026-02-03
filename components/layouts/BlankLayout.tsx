import { PropsWithChildren } from 'react'
import App from '../../App'
import { IRootState } from '@/store'
import { useSelector } from 'react-redux'
import Loader from '../elements/Loader'

const BlankLayout = ({ children }: PropsWithChildren) => {
  const utilIsLoading = useSelector((state: IRootState) => state.utilsSlice.utilIsLoading)

  return (
    <>
      {utilIsLoading ? (
        <Loader />
      ) : (
        <App>
          <div className='min-h-screen text-black dark:text-white-dark'>{children} </div>
        </App>
      )}
    </>
  )
}

export default BlankLayout
