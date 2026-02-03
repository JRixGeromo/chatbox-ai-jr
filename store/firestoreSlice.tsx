import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import {
  getFirestore,
  collection,
  addDoc,
  query,
  where,
  getDocs,
  deleteDoc,
  doc,
  setDoc,
  updateDoc,
  orderBy,
  Timestamp,
} from 'firebase/firestore'
import { initFirebase } from '../lib/firebase'

/*
export const fetchCollections = createAsyncThunk(
  'firestore/fetchCollections',
  async () => {
    const collectionRef = collection('yourCollectionName');
    const snapshot = await collectionRef.get();
    const collections = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    return collections;
  }
);
*/

interface FirestoreState {
  spaces: any[] // Replace 'any' with your collection type
  isLoading: boolean
  error: string | null
}

const initialState: FirestoreState = {
  spaces: [],
  isLoading: false,
  error: null,
}

const firestoreSlice = createSlice({
  name: 'firestore',
  initialState,
  reducers: {
    setSpaces: (state, { payload }) => {
      state.spaces = payload
    },
  },
})

export const { setSpaces } = firestoreSlice.actions

export default firestoreSlice.reducer
