export function SpacesLookupKey(spacesLookup: any) {
  console.log(spacesLookup)
  try {
    const resultObject: any = {}
    spacesLookup.forEach((subArray: any) => {
      const innerObject = subArray[0]
      const key = innerObject.space
      resultObject[key] = innerObject
    })

    console.log(resultObject)
    return resultObject
  } catch (e) {
    // error here
    return []
  }
}
