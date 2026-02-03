// Import the functions you need from the SDKs you need
import { initializeApp } from 'firebase/app'
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// JRixHome
// const firebaseConfig = {
//   apiKey: 'cred here',
//   authDomain: 'dojaai.firebaseapp.com',
//   projectId: 'dojaai',
//   storageBucket: 'dojaai.appspot.com',
//   messagingSenderId: '651206392757',
//   appId: '1:651206392757:web:06d26b78b62a10c060f7fc',
// }

// Your web app's Firebase configuration
// Official

const firebaseConfig = {
  // subscription@dojagroup.com
  apiKey: 'cred here',
  authDomain: 'doja-ai.firebaseapp.com',
  projectId: 'doja-ai',
  storageBucket: 'doja-ai.appspot.com',
  messagingSenderId: '341072156727',
  appId: '1:341072156727:web:d3b4c9e5b80262f549c7b2',
}

/*
const firebaseConfig = {
  apiKey: 'cred here',
  authDomain: 'chatbox-ai-fafd7.firebaseapp.com',
  projectId: 'chatbox-ai-fafd7',
  storageBucket: 'chatbox-ai-fafd7.appspot.com',
  messagingSenderId: '58894953913',
  appId: '1:58894953913:web:a395b9e35ce3c1b9985a68',
  measurementId: 'G-WX0NHBYMPT',
}
*/

// Initialize Firebase
// const app = initializeApp(firebaseConfig)
// export const auth = getAuth(app)

// Initialize Firebase
export const app = initializeApp(firebaseConfig)

// Export function to initialize firebase.
export const initFirebase = () => {
  return app
}
