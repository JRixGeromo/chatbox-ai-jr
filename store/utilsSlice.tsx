import { createSlice } from '@reduxjs/toolkit'
import { Message } from '@/types/chatBusiness'

// Define a type for the user state
interface UtilsType {
  utilIsLoading: boolean
  menuData: any
  promptData: any
  processingMessage: any
  showProgressBar: boolean
  progress: number
  credits: number | null
  recalculateCredits: number
  recalculateQueries: number
  promoCodes: any
  flipBook: any
  messagesData: any
  messages: Message[]
  skillSelected: any
  isCheckedApp: boolean | null
}

const initialState: UtilsType = {
  utilIsLoading: false,
  menuData: null,
  promptData: null,
  processingMessage: null,
  showProgressBar: false,
  progress: 1,
  credits: null,
  recalculateCredits: 0,
  recalculateQueries: 0,
  promoCodes: null,
  flipBook: null,
  messagesData: null,
  isCheckedApp: null,
  messages: [
    {
      message: '',
      messagePDF: '',
      messageflipBook: '',
      type: 'apiMessage',
    },
  ],
  skillSelected: null,
}

const utilsSlice = createSlice({
  name: 'utils',
  initialState: initialState,
  reducers: {
    setIsLoadingUtils: (state, { payload }) => {
      state.utilIsLoading = payload
    },
    getMenu: (state, { payload }) => {
      state.menuData = payload
    },
    setPrompt: (state, { payload }) => {
      state.promptData = payload
    },
    setProcessingMessage: (state, { payload }) => {
      state.processingMessage = payload
    },
    setShowProgressBar: (state, { payload }) => {
      state.showProgressBar = payload
    },
    setProgress: (state, { payload }) => {
      state.progress = payload
    },
    setCredits: (state, { payload }) => {
      state.credits = payload
    },
    setRecalculateCredits: (state, { payload }) => {
      state.recalculateCredits = payload
    },
    setRecalculateQueries: (state, { payload }) => {
      state.recalculateQueries = payload
    },
    setPromoCodes: (state, { payload }) => {
      state.promoCodes = payload
    },
    setFlipBook: (state, { payload }) => {
      state.flipBook = payload
    },
    setMessagesData: (state, { payload }) => {
      state.messagesData = payload
    },
    setMessages: (state, { payload }) => {
      state.messages = payload
    },
    setSkillSelected: (state, { payload }) => {
      state.skillSelected = payload
    },
    setIsCheckedApp: (state, { payload }) => {
      state.isCheckedApp = payload
    },
  },
})

export const {
  setIsLoadingUtils,
  getMenu,
  setPrompt,
  setProcessingMessage,
  setShowProgressBar,
  setProgress,
  setCredits,
  setRecalculateCredits,
  setPromoCodes,
  setFlipBook,
  setMessagesData,
  setMessages,
  setSkillSelected,
  setRecalculateQueries,
  setIsCheckedApp,
} = utilsSlice.actions

export default utilsSlice.reducer
