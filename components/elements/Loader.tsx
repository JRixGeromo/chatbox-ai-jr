import React, { useEffect, useState } from 'react'
import { IRootState } from '../../store'
import { useSelector } from 'react-redux'

const Loader = () => {
  const [localProgress, setLocalProgress] = useState(0)
  const [fakeProgress, setFakeProgress] = useState(0)
  const processingMessage: any = useSelector(
    (state: IRootState) => state.utilsSlice.processingMessage,
  )
  const showProgressBar: any = useSelector((state: IRootState) => state.utilsSlice.showProgressBar)
  const progress: any = useSelector((state: IRootState) => state.utilsSlice.progress)

  const runFakeProgress = (max: number) => {
    const totalTime = max // 90 seconds, for example
    const updatesPerSecond = 8 // 1 update every 0.125 seconds
    const incrementValue = 100 / (totalTime * updatesPerSecond)

    const interval = setInterval(() => {
      setLocalProgress((prevProgress: any) => {
        // Calculate the new progress value
        let newProgress = prevProgress + incrementValue
        if (newProgress > 100) {
          newProgress = 100
          clearInterval(interval) // Clear the interval if progress reaches 100
        }
        return newProgress
      })
    }, 125) // Update every 0.125 seconds (125 milliseconds)
    return () => clearInterval(interval)
  }

  useEffect(() => {
    console.log('processingMessage', processingMessage)
    if (processingMessage) {
      runFakeProgress(120)
    }
  }, [processingMessage])

  return (
    <div className='screen_loader animate__animated fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[#fafafa] dark:bg-[#060818]'>
      <svg
        width='64'
        height='64'
        viewBox='0 0 135 135'
        xmlns='http://www.w3.org/2000/svg'
        fill='#4361ee'
      >
        <path d='M67.447 58c5.523 0 10-4.477 10-10s-4.477-10-10-10-10 4.477-10 10 4.477 10 10 10zm9.448 9.447c0 5.523 4.477 10 10 10 5.522 0 10-4.477 10-10s-4.478-10-10-10c-5.523 0-10 4.477-10 10zm-9.448 9.448c-5.523 0-10 4.477-10 10 0 5.522 4.477 10 10 10s10-4.478 10-10c0-5.523-4.477-10-10-10zM58 67.447c0-5.523-4.477-10-10-10s-10 4.477-10 10 4.477 10 10 10 10-4.477 10-10z'>
          <animateTransform
            attributeName='transform'
            type='rotate'
            from='0 67 67'
            to='-360 67 67'
            dur='2.5s'
            repeatCount='indefinite'
          />
        </path>
        <path d='M28.19 40.31c6.627 0 12-5.374 12-12 0-6.628-5.373-12-12-12-6.628 0-12 5.372-12 12 0 6.626 5.372 12 12 12zm30.72-19.825c4.686 4.687 12.284 4.687 16.97 0 4.686-4.686 4.686-12.284 0-16.97-4.686-4.687-12.284-4.687-16.97 0-4.687 4.686-4.687 12.284 0 16.97zm35.74 7.705c0 6.627 5.37 12 12 12 6.626 0 12-5.373 12-12 0-6.628-5.374-12-12-12-6.63 0-12 5.372-12 12zm19.822 30.72c-4.686 4.686-4.686 12.284 0 16.97 4.687 4.686 12.285 4.686 16.97 0 4.687-4.686 4.687-12.284 0-16.97-4.685-4.687-12.283-4.687-16.97 0zm-7.704 35.74c-6.627 0-12 5.37-12 12 0 6.626 5.373 12 12 12s12-5.374 12-12c0-6.63-5.373-12-12-12zm-30.72 19.822c-4.686-4.686-12.284-4.686-16.97 0-4.686 4.687-4.686 12.285 0 16.97 4.686 4.687 12.284 4.687 16.97 0 4.687-4.685 4.687-12.283 0-16.97zm-35.74-7.704c0-6.627-5.372-12-12-12-6.626 0-12 5.373-12 12s5.374 12 12 12c6.628 0 12-5.373 12-12zm-19.823-30.72c4.687-4.686 4.687-12.284 0-16.97-4.686-4.686-12.284-4.686-16.97 0-4.687 4.686-4.687 12.284 0 16.97 4.686 4.687 12.284 4.687 16.97 0z'>
          <animateTransform
            attributeName='transform'
            type='rotate'
            from='0 67 67'
            to='360 67 67'
            dur='8s'
            repeatCount='indefinite'
          />
        </path>
      </svg>
      <div className='text-center'>{processingMessage}</div>
      {localProgress > 0 ? (
        <div className=' bg-black-dark-light rounded-lg mt-8' style={{ width: '80%' }}>
          <div
            className={`bg-primary h-2 rounded-full w-6/12 animated-progress`}
            style={{
              backgroundImage:
                'linear-gradient(45deg,hsla(0,0%,100%,.15) 25%,transparent 0,transparent 50%,hsla(0,0%,100%,.15) 0,hsla(0,0%,100%,.15) 75%,transparent 0,transparent)',
              backgroundSize: '1rem 1rem',
              width: `${localProgress}%`,
            }}
          ></div>
        </div>
      ) : null}
    </div>
  )
}

export default Loader

/*
import { IRootState } from '../../store'
import { useSelector } from 'react-redux'

const Loader = () => {
  const processingMessage: any = useSelector(
    (state: IRootState) => state.utilsSlice.processingMessage,
  )

  return (
    <div className='screen_loader animate__animated fixed inset-0 z-[60] grid place-content-center bg-[#fafafa] dark:bg-[#060818]'>
      <svg
        width='64'
        height='64'
        viewBox='0 0 135 135'
        xmlns='http://www.w3.org/2000/svg'
        fill='#4361ee'
      >
        <path d='M67.447 58c5.523 0 10-4.477 10-10s-4.477-10-10-10-10 4.477-10 10 4.477 10 10 10zm9.448 9.447c0 5.523 4.477 10 10 10 5.522 0 10-4.477 10-10s-4.478-10-10-10c-5.523 0-10 4.477-10 10zm-9.448 9.448c-5.523 0-10 4.477-10 10 0 5.522 4.477 10 10 10s10-4.478 10-10c0-5.523-4.477-10-10-10zM58 67.447c0-5.523-4.477-10-10-10s-10 4.477-10 10 4.477 10 10 10 10-4.477 10-10z'>
          <animateTransform
            attributeName='transform'
            type='rotate'
            from='0 67 67'
            to='-360 67 67'
            dur='2.5s'
            repeatCount='indefinite'
          />
        </path>
        <path d='M28.19 40.31c6.627 0 12-5.374 12-12 0-6.628-5.373-12-12-12-6.628 0-12 5.372-12 12 0 6.626 5.372 12 12 12zm30.72-19.825c4.686 4.687 12.284 4.687 16.97 0 4.686-4.686 4.686-12.284 0-16.97-4.686-4.687-12.284-4.687-16.97 0-4.687 4.686-4.687 12.284 0 16.97zm35.74 7.705c0 6.627 5.37 12 12 12 6.626 0 12-5.373 12-12 0-6.628-5.374-12-12-12-6.63 0-12 5.372-12 12zm19.822 30.72c-4.686 4.686-4.686 12.284 0 16.97 4.687 4.686 12.285 4.686 16.97 0 4.687-4.686 4.687-12.284 0-16.97-4.685-4.687-12.283-4.687-16.97 0zm-7.704 35.74c-6.627 0-12 5.37-12 12 0 6.626 5.373 12 12 12s12-5.374 12-12c0-6.63-5.373-12-12-12zm-30.72 19.822c-4.686-4.686-12.284-4.686-16.97 0-4.686 4.687-4.686 12.285 0 16.97 4.686 4.687 12.284 4.687 16.97 0 4.687-4.685 4.687-12.283 0-16.97zm-35.74-7.704c0-6.627-5.372-12-12-12-6.626 0-12 5.373-12 12s5.374 12 12 12c6.628 0 12-5.373 12-12zm-19.823-30.72c4.687-4.686 4.687-12.284 0-16.97-4.686-4.686-12.284-4.686-16.97 0-4.687 4.686-4.687 12.284 0 16.97 4.686 4.687 12.284 4.687 16.97 0z'>
          <animateTransform
            attributeName='transform'
            type='rotate'
            from='0 67 67'
            to='360 67 67'
            dur='8s'
            repeatCount='indefinite'
          />
        </path>
      </svg>
      <p className='justify-center'>{processingMessage}</p>
    </div>
  )
}

export default Loader
*/
/*

export default function Loader({ message }) {
  console.log("message", message)
  return (
    <div className='screen_loader animate__animated fixed inset-0 z-[60] grid place-content-center bg-[#fafafa] dark:bg-[#060818]'>
      <svg
        width='64'
        height='64'
        viewBox='0 0 135 135'
        xmlns='http://www.w3.org/2000/svg'
        fill='#4361ee'
      >
        <path d='M67.447 58c5.523 0 10-4.477 10-10s-4.477-10-10-10-10 4.477-10 10 4.477 10 10 10zm9.448 9.447c0 5.523 4.477 10 10 10 5.522 0 10-4.477 10-10s-4.478-10-10-10c-5.523 0-10 4.477-10 10zm-9.448 9.448c-5.523 0-10 4.477-10 10 0 5.522 4.477 10 10 10s10-4.478 10-10c0-5.523-4.477-10-10-10zM58 67.447c0-5.523-4.477-10-10-10s-10 4.477-10 10 4.477 10 10 10 10-4.477 10-10z'>
          <animateTransform
            attributeName='transform'
            type='rotate'
            from='0 67 67'
            to='-360 67 67'
            dur='2.5s'
            repeatCount='indefinite'
          />
        </path>
        <path d='M28.19 40.31c6.627 0 12-5.374 12-12 0-6.628-5.373-12-12-12-6.628 0-12 5.372-12 12 0 6.626 5.372 12 12 12zm30.72-19.825c4.686 4.687 12.284 4.687 16.97 0 4.686-4.686 4.686-12.284 0-16.97-4.686-4.687-12.284-4.687-16.97 0-4.687 4.686-4.687 12.284 0 16.97zm35.74 7.705c0 6.627 5.37 12 12 12 6.626 0 12-5.373 12-12 0-6.628-5.374-12-12-12-6.63 0-12 5.372-12 12zm19.822 30.72c-4.686 4.686-4.686 12.284 0 16.97 4.687 4.686 12.285 4.686 16.97 0 4.687-4.686 4.687-12.284 0-16.97-4.685-4.687-12.283-4.687-16.97 0zm-7.704 35.74c-6.627 0-12 5.37-12 12 0 6.626 5.373 12 12 12s12-5.374 12-12c0-6.63-5.373-12-12-12zm-30.72 19.822c-4.686-4.686-12.284-4.686-16.97 0-4.686 4.687-4.686 12.285 0 16.97 4.686 4.687 12.284 4.687 16.97 0 4.687-4.685 4.687-12.283 0-16.97zm-35.74-7.704c0-6.627-5.372-12-12-12-6.626 0-12 5.373-12 12s5.374 12 12 12c6.628 0 12-5.373 12-12zm-19.823-30.72c4.687-4.686 4.687-12.284 0-16.97-4.686-4.686-12.284-4.686-16.97 0-4.687 4.686-4.687 12.284 0 16.97 4.686 4.687 12.284 4.687 16.97 0z'>
          <animateTransform
            attributeName='transform'
            type='rotate'
            from='0 67 67'
            to='360 67 67'
            dur='8s'
            repeatCount='indefinite'
          />
        </path>
      </svg>
      {message  && <p>{message}</p>}
    </div>
  )
}
*/
