export function SummariseSpaces(spaces: any, qrys: any = null, spacesLkup: any = null) {
  try {
    console.log('summarize(spaces)', spaces)
    // summarizing the spaces
    type Document = {
      filename: string
      doc_path: string
      filesize: number
      doc_id: string
      space: string
      account_email: string
      total_docs: number
      total_words: number
    }

    const documents: Document[][] = spaces

    const summarize = (data: Document[][]): Document[] => {
      const result: { [key: string]: Document } = {}
      data.forEach((group) => {
        group.forEach((doc) => {
          if (!result[doc.space]) {
            result[doc.space] = {
              filename: '',
              doc_path: '',
              filesize: 0,
              doc_id: '',
              space: doc.space,
              account_email: '',
              total_docs: 0,
              total_words: 0,
            }
          }

          const summary = result[doc.space]

          // concatenate filename
          summary.filename = summary.filename
            ? `${summary.filename}, ${doc.filename}`
            : doc.filename

          summary.doc_path = summary.doc_path ? `${summary.doc_path}|${doc.doc_path}` : doc.doc_path

          // sum filesize, total_docs, and total_words
          summary.filesize += doc.filesize
          summary.total_docs += doc.total_docs
          summary.total_words += doc.total_words

          // take other details
          summary.doc_id = doc.doc_id
          summary.account_email = doc.account_email
        })
      })
      return Object.values(result)
    }

    const summarizedSpaces: any = summarize(documents)
    console.log('summarize(documents)', summarizedSpaces)
    // end of: summarizing the spaces

    ////////////////////
    const finalArray: any = []
    // for (const sourceItem of spaces) {
    for (const sourceItem of summarizedSpaces) {
      const space = sourceItem.space
      const file = sourceItem.filename
      const doc_path = sourceItem.doc_path

      // const space_raw = sourceItem[0].space_raw;
      const account_email = sourceItem.account_email

      const qryInfo = qrys[space]
      const lookupInfo = spacesLkup[space]
      const name = spacesLkup[space].name
      const id = spacesLkup[space].id

      const finalItem = {
        id: id,
        file: file,
        doc_path: doc_path,
        total_docs: sourceItem.total_docs,
        filesize: sourceItem.filesize.toFixed(2),
        total_words: sourceItem.total_words,
        total_qrys: qryInfo ? qryInfo.count : 0,
        space: space,
        account_email: account_email,
        name: name,
        space_raw: name,
        description: lookupInfo ? lookupInfo.description : '',
        tag: lookupInfo ? lookupInfo.tag : '',
        sharing: '',
      }

      finalArray.push(finalItem)
    }
    return finalArray
  } catch (e) {
    // error here
    return []
  }
}
