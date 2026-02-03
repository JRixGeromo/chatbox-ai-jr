import { combineReducers, configureStore } from '@reduxjs/toolkit'
import themeConfigSlice from './configSlice'
import user from './userSlice'
import utilsSlice from './utilsSlice'

const rootReducer = combineReducers({
  themeConfig: themeConfigSlice,
  userSlice: user,
  utilsSlice: utilsSlice,
})

export default configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
})

export type IRootState = ReturnType<typeof rootReducer>
