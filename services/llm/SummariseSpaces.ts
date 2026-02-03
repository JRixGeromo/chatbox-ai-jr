export function SummariseSpaces(spaces: any, qrys: any = null, spacesLkup: any = null) {
  console.log('spaces', spaces)
  console.log('qrys', qrys)
  console.log('spacesLkup', spacesLkup)
  try {
    interface AggregatedData {
      space_other: string
      tag: string
      account_email: string
      space_raw: string
      space_lookup: string
      description: string
      space: string
      filesize: number
      total_docs: number
      total_words: number
    }

    const aggregatedData: AggregatedData = {
      space_other: '',
      tag: '',
      account_email: '',
      space_raw: '',
      space_lookup: '',
      description: '',
      space: '',
      filesize: 0,
      total_docs: 0,
      total_words: 0,
    }

    const aggregatedDataMap: Record<string, AggregatedData> = {}
    for (const subArray of spaces) {
      for (const item of subArray) {
        const space = item.space

        if (!aggregatedDataMap[space]) {
          aggregatedDataMap[space] = {
            space_other: '',
            tag: '',
            account_email: '',
            space_raw: '',
            space_lookup: '',
            description: '',
            space,
            filesize: 0,
            total_docs: 0,
            total_words: 0,
          }
        }

        const aggregatedData = aggregatedDataMap[space]
        aggregatedData.space = space
        aggregatedData.space_other = item.space_other
        aggregatedData.tag = item.tag
        aggregatedData.account_email = item.account_email
        aggregatedData.space_raw = item.space_raw
        aggregatedData.space_lookup = item.space_lookup
        aggregatedData.description = item.description

        aggregatedData.filesize += item.filesize || 0
        aggregatedData.total_docs += item.total_docs || 0
        aggregatedData.total_words += item.total_words || 0
      }
    }

    const resultArray = Object.values(aggregatedDataMap)

    let i = 0
    const finalArray: any = []
    for (const sourceItem of resultArray) {
      const space = sourceItem.space
      const account_email = sourceItem.account_email

      const qryInfo = qrys[space]
      const lookupInfo = spacesLkup[space]

      console.log('lookupInfo' + i, lookupInfo)

      const finalItem = {
        id: i,
        total_docs: sourceItem.total_docs,
        total_words: sourceItem.total_words,
        total_qrys: qryInfo ? qryInfo.count : 0,
        total_filesize: sourceItem.filesize.toFixed(3),
        space: space,
        account_email: account_email,
        space_raw: lookupInfo ? lookupInfo.name : '',
        description: lookupInfo ? lookupInfo.description : '',
        tag: lookupInfo ? lookupInfo.tag : '',
        sharing: '',
      }
      i++
      finalArray.push(finalItem)
    }

    console.log('finalArray.push(finalItem) ', finalArray)
    return finalArray
  } catch (e) {
    return []
  }
}
