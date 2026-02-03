export async function RunIngestion(space: any, email: any, doc_path: any) {
  try {
    const response = await fetch('/api/ConvertPdf', {
      method: 'POST',
      body: JSON.stringify({
        doc_path: doc_path,
        space: space,
        email: email,
      }),
    })
      .then((res) => {
        if (!res.ok) {
          return null
        } else {
          const result: any = res.json().then((data) => {
            return data
          })
          return result
        }
      })
      .catch((err) => {
        console.log('error', err)
        return null
      })
    return response
  } catch (e) {
    console.log('error', e)
    return null
  }
}
