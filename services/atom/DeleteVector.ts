export async function DeleteVector(email: any, space: any, filename: any, to_delete: any) {
  try {
    const response = await fetch('/api/VectorOperations', {
      method: 'POST',
      body: JSON.stringify({
        toDelete: to_delete,
        filename,
        space,
        email,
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
