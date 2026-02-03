export async function SummariseQueries(queries: any) {
  try {
    const result = queries.reduce((acc: any, currentArr: any) => {
      const { count, space } = currentArr[0]
      if (acc[space]) {
        acc[space].count += parseInt(count)
      } else {
        acc[space] = { count, space }
      }
      return acc
    }, {})
    return result
  } catch (e) {
    // error here
    return []
  }
}
