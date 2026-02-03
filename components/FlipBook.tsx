import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { parse } from 'node-html-parser'
import { Message } from '@/types/chatBusiness'

interface FlipBookProps {
  data: Message[] // Define the type of the data prop
}

const FlipBook: React.FC<FlipBookProps> = ({ data }) => {
  const [currentPage, setCurrentPage] = useState<number>(0) // Initialize with 0
  const [direction, setDirection] = useState<number>(1) // 1 for next, -1 for prev
  const [currentPageHtml, setCurrentPageHtml] = useState<any>(null) // Declare as a state variable

  let flipBook: any[] | null = data

  if (flipBook !== null) {
    flipBook = flipBook.filter((item) => item.messageflipBook.trim() !== '')
  }

  const nextPage = () => {
    setDirection(1)
    setCurrentPage((prev) => Math.min(prev + 1, flipBook ? flipBook.length - 1 : 0))
  }

  const prevPage = () => {
    setDirection(-1)
    setCurrentPage((prev) => Math.max(prev - 1, 0))
  }

  useEffect(() => {
    if (flipBook && flipBook.length > 0 && currentPage !== null) {
      const newPageHtml = parse(flipBook[currentPage].messageflipBook)
      setCurrentPageHtml(newPageHtml)
    }
  }, [currentPage]) // Notice, I've removed flipBook from the dependency list

  return (
    <>
      {flipBook && flipBook.length > 0 && (
        <div
          style={{
            position: 'absolute',
            top: 60,
            left: 0,
            right: 0,
            bottom: 0,
            width: '100%',
            height: '91vh',
            overflow: 'hidden',
            scrollBehavior: 'smooth',
            backgroundColor: '#dfdfdf',
          }}
        >
          <AnimatePresence initial={false} custom={direction} mode='wait'>
            <motion.div
              key={currentPage + direction}
              initial={{ x: direction > 0 ? '100%' : '-100%' }}
              animate={{ x: '0%' }}
              exit={{ x: direction > 0 ? '-100%' : '100%' }}
              transition={{ duration: 0.5 }}
              style={{ position: 'absolute', width: '100%', height: '100%', overflowY: 'auto' }}
            >
              <div
                style={{
                  margin: '3%',
                  padding: '5%',
                  textAlign: 'left',
                  lineHeight: '1.5',
                  height: '85%',
                  overflowY: 'auto',
                  backgroundColor: '#ffffff',
                }}
                dangerouslySetInnerHTML={{
                  __html: currentPageHtml ? currentPageHtml.toString() : '',
                }}
              />

              <div
                style={{
                  position: 'absolute',
                  bottom: '2%',
                  width: '100%',
                  textAlign: 'center',
                }}
              >
                Page {currentPage + 1} of {flipBook.length}
              </div>
            </motion.div>
          </AnimatePresence>
          <button
            onClick={prevPage}
            style={{
              position: 'absolute',
              top: '50%',
              left: '0',
              padding: '10px 20px',
              border: 'none',
              backgroundColor: '#01497c',
              color: 'white',
              cursor: 'pointer',
              fontSize: '16px',
              transform: 'translateY(-50%)',
            }}
          >
            <svg
              width='10'
              height='16'
              viewBox='0 0 10 16'
              fill='none'
              xmlns='http://www.w3.org/2000/svg'
            >
              <path d='M8.5 1L1.5 8L8.5 15' stroke='white' strokeWidth='2' />
            </svg>
            {/* Prev */}
          </button>
          <button
            onClick={nextPage}
            style={{
              position: 'absolute',
              top: '50%',
              right: '0',
              padding: '10px 20px',
              border: 'none',
              backgroundColor: '#01497c',
              color: 'white',
              cursor: 'pointer',
              fontSize: '16px',
              transform: 'translateY(-50%)',
            }}
          >
            {/* Next */}
            <svg
              width='10'
              height='16'
              viewBox='0 0 10 16'
              fill='none'
              xmlns='http://www.w3.org/2000/svg'
            >
              <path d='M1.5 1L8.5 8L1.5 15' stroke='white' strokeWidth='2' />
            </svg>
          </button>
        </div>
      )}
    </>
  )
}

export default FlipBook
