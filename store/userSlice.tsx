import { createSlice } from '@reduxjs/toolkit'
import { User as FirebaseUser } from 'firebase/auth'
import type { PayloadAction } from '@reduxjs/toolkit'
// Define a type for the user state
interface UserType {
  // isLoggedIn: boolean,
  // user: FirebaseUser | null | any
  appUser: null | any
  authCtr: number
  signUpUser: null | any
  plan: {
    plan_code: string | null
    price_id: string | null
    name: string | null
    price: string | null
    contract: string | null
    feature1: string | null
    feature2: string | null
    feature3: string | null
    spaces: string | null
    uid: string | null
    email: string | null
  }
  acctInformation: {
    account_email: string
    email: string
    uid: string
    fullname: string
    position: string
    businessName: string
    industry: string
    businessSize: string
    currentPainPoint: string
    desiredFeatures: string
    optInForUpdates: false
    paid: boolean
    subscription_id: string
    time_stamp: string
    user_type: string
    billingAddress: {
      address: string
      country: string
      zipCode: string
    }
    shippingAddress: {
      address: string
      country: string
      zipCode: string
    }
    plan: {
      plan_code: string
      price_id: string
      price: string
      subscription_id: string
      name: string
      payload: string | null
    }
  }
  importLog: {
    email: string | null
    upload: string | null
    upload_time_Stamp: string | null
    save: string | null
    save_time_Stamp: string | null
    space: string | null
    doc_name: string | null
    total_words: number
  }
  userIsLoading: boolean
  userHasLimits: {
    totalSpacePerDay: number
    totalSpacePerMonth: number
    totalSpacePerAll: number
    totalSpace: number

    totalFileUploadsPerDay: number
    totalFileUploadsPerMonth: number
    totalFileUploadsAll: number
    totalFileUploads: number

    totalQryPerDay: number
    totalQryPerMonth: number
    totalQryAll: number
    totalQry: number

    totalUploadSize: number
    totalUploadSizePerDay: number
    totalUploadSizePerMonth: number
    totalUploadSizeAll: number

    totalWordsUploadPerDay: number
    totalWordsUploadPerMonth: number
    totalWordsUploadAll: number
    totalWordsUpload: number

    currentDate: string
  }
  userHasConsumed: {
    totalSpacePerDay: number
    totalSpacePerMonth: number
    totalSpacePerAll: number
    totalSpace: number

    totalFileUploadsPerDay: number
    totalFileUploadsPerMonth: number
    totalFileUploadsAll: number
    totalFileUploads: number

    totalQryPerDay: number
    totalQryPerMonth: number
    totalQryAll: number
    totalQry: number

    totalUploadSize: number
    totalUploadSizePerDay: number
    totalUploadSizePerMonth: number
    totalUploadSizeAll: number

    totalWordsUploadPerDay: number
    totalWordsUploadPerMonth: number
    totalWordsUploadAll: number
    totalWordsUpload: number

    currentDate: string
  }
}

const initialState: UserType = {
  // isLoggedIn: false,
  appUser: null,
  authCtr: 0,
  signUpUser: null,
  plan: {
    plan_code: null,
    price_id: null,
    name: null,
    price: null,
    contract: null,
    feature1: null,
    feature2: null,
    feature3: null,
    spaces: null,
    uid: null,
    email: null,
  },
  acctInformation: {
    account_email: '',
    email: '',
    uid: '',
    fullname: '',
    position: '',
    businessName: '',
    industry: '',
    businessSize: '',
    currentPainPoint: '',
    desiredFeatures: '',
    optInForUpdates: false,
    paid: false,
    subscription_id: '',
    time_stamp: '',
    user_type: '',
    billingAddress: {
      address: '',
      country: '',
      zipCode: '',
    },
    shippingAddress: {
      address: '',
      country: '',
      zipCode: '',
    },
    plan: {
      plan_code: '',
      price_id: '',
      price: '',
      subscription_id: '',
      name: '',
      payload: null,
    },
  },
  importLog: {
    email: '',
    upload: '',
    upload_time_Stamp: '',
    save: '',
    save_time_Stamp: '',
    space: '',
    doc_name: '',
    total_words: 0,
  },
  userIsLoading: false,

  userHasLimits: {
    totalSpacePerDay: 0,
    totalSpacePerMonth: 0,
    totalSpacePerAll: 1,
    totalSpace: 1,

    totalFileUploadsPerDay: 0,
    totalFileUploadsPerMonth: 0,
    totalFileUploadsAll: 20,
    totalFileUploads: 20,

    totalQryPerDay: 10,
    totalQryPerMonth: 0,
    totalQryAll: 0,
    totalQry: 10,

    totalUploadSizePerDay: 0,
    totalUploadSizePerMonth: 0,
    totalUploadSizeAll: 20,
    totalUploadSize: 20,

    totalWordsUploadPerDay: 0,
    totalWordsUploadPerMonth: 0,
    totalWordsUploadAll: 100000,
    totalWordsUpload: 100000,

    currentDate: '',
  },

  userHasConsumed: {
    totalSpacePerDay: 0,
    totalSpacePerMonth: 0,
    totalSpacePerAll: 0,
    totalSpace: 0,

    totalFileUploadsPerDay: 0,
    totalFileUploadsPerMonth: 0,
    totalFileUploadsAll: 0,
    totalFileUploads: 0,

    totalQryPerDay: 0,
    totalQryPerMonth: 0,
    totalQryAll: 0,
    totalQry: 0,

    totalUploadSize: 0,
    totalUploadSizePerDay: 0,
    totalUploadSizePerMonth: 0,
    totalUploadSizeAll: 0,

    totalWordsUploadPerDay: 0,
    totalWordsUploadPerMonth: 0,
    totalWordsUploadAll: 0,
    totalWordsUpload: 0,

    currentDate: '',
  },
}

const userSlice = createSlice({
  name: 'user',
  initialState: initialState,
  reducers: {
    signInToAccount: (state, { payload }) => {
      state.appUser = payload
    },
    signOutFromAccount: (state) => {
      setUserAuthState(null)
      setAccountInformation(null)
    },
    setUserAuthState: (state, { payload }) => {
      let user = payload
      if (user) {
        state.appUser = {
          uid: user.uid,
          user_email: user.email, // reserved for other users under this account holder
          user_type: user.user_type,
          paid: user.paid,
          account_email: user.account_email,
          login_type: user.login_type,
          plan_name: user.plan_name,
          plan_code: user.plan_code,
        }
        setUserHasLimit(user.plan_name)
      } else {
        state.appUser = null
        setUserHasLimit(null)
      }
    },
    setUserSignUpState: (state, { payload }) => {
      let user = payload
      if (user) {
        state.signUpUser = { uid: user.uid, email: user.email }
      }
    },
    selectPlan: (state, { payload }) => {
      state.plan = payload
    },
    setAccountInformation: (state, { payload }) => {
      state.acctInformation = payload
    },
    setIsLoadingUser: (state, { payload }) => {
      state.userIsLoading = payload
    },
    setImportLog: (state, { payload }) => {
      state.importLog = payload
    },
    setUserHasConsumed: (state, { payload }) => {
      state.userHasConsumed = payload
    },
    setAuthCtr: (state, { payload }) => {
      state.authCtr = payload
    },
    setUserHasLimit: (state, { payload }) => {
      if (payload === 'Growth') {
        state.userHasLimits = {
          totalSpacePerDay: 0,
          totalSpacePerMonth: 0,
          totalSpacePerAll: 50,
          totalSpace: 50,

          totalFileUploadsPerDay: 0,
          totalFileUploadsPerMonth: 0,
          totalFileUploadsAll: 1000,
          totalFileUploads: 1000,

          totalQryPerDay: 0,
          totalQryPerMonth: 500,
          totalQryAll: 0,
          totalQry: 500,

          totalUploadSizePerDay: 0,
          totalUploadSizePerMonth: 0,
          totalUploadSizeAll: 1000,
          totalUploadSize: 1000,

          totalWordsUploadPerDay: 0,
          totalWordsUploadPerMonth: 0,
          totalWordsUploadAll: 10000000,
          totalWordsUpload: 10000000,

          currentDate: '',
        }
      } else {
        state.userHasLimits = {
          totalSpacePerDay: 0,
          totalSpacePerMonth: 0,
          totalSpacePerAll: 1,
          totalSpace: 1,

          totalFileUploadsPerDay: 0,
          totalFileUploadsPerMonth: 0,
          totalFileUploadsAll: 20,
          totalFileUploads: 20,

          totalQryPerDay: 10,
          totalQryPerMonth: 0,
          totalQryAll: 0,
          totalQry: 10,

          totalUploadSizePerDay: 0,
          totalUploadSizePerMonth: 0,
          totalUploadSizeAll: 20,
          totalUploadSize: 20,

          totalWordsUploadPerDay: 0,
          totalWordsUploadPerMonth: 0,
          totalWordsUploadAll: 100000,
          totalWordsUpload: 100000,

          currentDate: '',
        }
      }
    },
  },
})

export const {
  signInToAccount,
  signOutFromAccount,
  selectPlan,
  setAccountInformation,
  setUserHasConsumed,
  setUserHasLimit,
  setIsLoadingUser,
  setImportLog,
  setUserAuthState,
  setUserSignUpState,
  setAuthCtr,
} = userSlice.actions

export default userSlice.reducer
