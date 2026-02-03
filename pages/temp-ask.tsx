import React, { useRef, useEffect, useState } from 'react'
// import styles from './YourStyles.module.css'; // Import your CSS styles

const m: any = [
  '<p>I am</p>',
  'looking for a streaming',
  'effect where words appear one by one, similar to how a person would type them in real-time. Achieving a',
  'true streaming effect that looks like someone typing can be a bit challenging, maintain the HTML tags',
  'within the messages.',
]

export default function StreamingEffect({ messages = m }) {
  const [renderedMessages, setRenderedMessages] = useState<string[]>([])

  useEffect(() => {
    const interval = setInterval(() => {
      if (messages.length === 0) {
        clearInterval(interval)
        return
      }

      setRenderedMessages((prevRenderedMessages: string[]) => {
        if (prevRenderedMessages.length === 0) {
          return [messages[0].substring(0, 1)]
        }

        const currentMessageIndex = prevRenderedMessages.length - 1
        const currentMessage = prevRenderedMessages[currentMessageIndex]
        const nextCharIndex = currentMessage.length

        if (nextCharIndex >= messages[currentMessageIndex].length) {
          if (currentMessageIndex < messages.length - 1) {
            return [...prevRenderedMessages, messages[currentMessageIndex + 1].substring(0, 1)]
          } else {
            clearInterval(interval)
          }
        }

        const nextChar = messages[currentMessageIndex][nextCharIndex]
        const newRenderedMessages = [...prevRenderedMessages]
        newRenderedMessages[currentMessageIndex] += nextChar
        return newRenderedMessages
      })
    }, 100) // Adjust the delay as needed

    return () => clearInterval(interval)
  }, [messages])

  return (
    <div>
      {renderedMessages.map((message, index) => (
        <div key={index}>{message}</div>
      ))}
    </div>
  )
}
