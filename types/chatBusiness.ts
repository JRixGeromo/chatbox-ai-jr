import { Document } from 'langchain/document'

export type Message = {
  type: 'apiMessage' | 'userMessage'
  message: string
  messagePDF: string
  messageflipBook: string
}
