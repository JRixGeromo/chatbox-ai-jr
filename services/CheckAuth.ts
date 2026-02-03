import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDoc,
  query,
  getDocs,
  where,
  Timestamp,
} from 'firebase/firestore'
import { initFirebase } from '../lib/firebase'
import { setUserAuthState, setUserSignUpState } from '../store/userSlice'
import { setIsLoadingUtils } from '../store/utilsSlice'

export async function CheckAuth(
  session: any,
  dispatch: any,
  router: any,
  manualLogin: any = null,
  action: any = null,
) {
  // action can be delete later when found out that need
  initFirebase()
  const db = getFirestore()
  console.log('manualLogin', manualLogin)
  try {
    let data: any = []
    let user_type = 'admin'
    let paid = false
    let plan_name = null
    let plan_code = null
    let login_type = null
    let account_name = null
    let account_email = null
    let uid = null
    let locAuthCtr = 0
    let userCredInfo = null
    if (manualLogin) {
      account_name = manualLogin.email
      account_email = manualLogin.email
      uid = manualLogin.uid
    } else {
      account_name = session?.user?.name
      account_email = session?.user?.email
      uid = 'next-auth'
    }
    userCredInfo = {
      account_name,
      account_email,
      uid,
    }
    if (account_email) {
      const docRefGetAcct = doc(db, 'accounts', account_email)
      const docSnapAcct = await getDoc(docRefGetAcct)
      if (docSnapAcct.exists()) {
        data = docSnapAcct.data()
        user_type = data.user_type
        account_name = data.account_name
        account_email = data.account_email
        login_type = data.login_type
        paid = false
        uid = data.uid
        const docRefGetPay = collection(db, 'credits')
        let q = query(docRefGetPay, where('account_email', '==', account_email))
        const docsSnap = await getDocs(q)
        docsSnap.forEach((doc) => {
          const data = doc.data()
          console.log('data', data)
          plan_name = data?.plan?.name ? data.plan.name : ''
          plan_code = data?.plan?.plan_code ? data.plan.plan_code : ''
          paid = data?.paid
        })
      } else {
        const toSave = {
          ...userCredInfo,
          user_type,
          login_type,
          doc_id: 'account',
          time_stamp: Timestamp.fromDate(new Date()),
        }
        const docRefSave = collection(db, 'accounts')
        await setDoc(doc(docRefSave, account_email), toSave)
        locAuthCtr++
      }
      const forAppUser = {
        ...userCredInfo,
        paid,
        plan_name,
        plan_code,
        login_type,
      }
      dispatch(setUserAuthState(forAppUser))
      if (paid || user_type === 'user') {
        //router.push('/select-app')
        router.push('/knowledge')
      } else {
        dispatch(setUserSignUpState(userCredInfo))
        dispatch(setIsLoadingUtils(false))
        router.push({
          pathname: '/credit-purchase',
          // pathname: '/quick-start', // redirect here to skip stripe error
          query: { f: 'e', uid: uid, email: account_email }, // e is external
        })
      }
    }
  } catch (e) {
    // error here
    console.log('CheckAuth Error!', e)
  }
}
