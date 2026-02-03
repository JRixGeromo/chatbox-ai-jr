export function SummariseData(data: any, condition: any) {
  try {
    // return result
    if (condition === 'space') {
      let totFileUploadsToday = 0
      let totFileUploadsThisMonth = 0
      let totFileUploadsAll = 0
      let totFileUploads = 0

      let totUploadSizeToday = 0
      let totUploadSizeThisMonth = 0
      let totUploadSizeAll = 0
      let totUploadSize = 0

      let totWordsUploadToday = 0
      let totWordsUploadThisMonth = 0
      let totWordsUploadAll = 0
      let totWordsUpload = 0

      data.forEach((item: any) => {
        totFileUploadsToday += item[0].total_docs
        totFileUploadsThisMonth += item[0].total_docs
        totFileUploadsAll += item[0].total_docs
        totFileUploads += item[0].total_docs

        totUploadSizeToday += item[0].filesize
        totUploadSizeThisMonth += item[0].filesize
        totUploadSizeAll += item[0].filesize
        totUploadSize += item[0].filesize

        totWordsUploadToday += item[0].total_words
        totWordsUploadThisMonth += item[0].total_words
        totWordsUploadAll += item[0].total_words
        totWordsUpload += item[0].total_words
      })

      return {
        totFileUploadsToday,
        totFileUploadsThisMonth,
        totFileUploadsAll,
        totFileUploads,

        totUploadSizeToday,
        totUploadSizeThisMonth,
        totUploadSizeAll,
        totUploadSize,

        totWordsUploadToday,
        totWordsUploadThisMonth,
        totWordsUploadAll,
        totWordsUpload,
      }
    } else if (condition === 'query') {
      let totQryToday = 0
      let totQryThisMonth = 0
      let totQryAll = 0
      let totQry = 0

      data.forEach((item: any) => {
        totQryToday += item[0].count
        totQryThisMonth += item[0].count
        totQryAll += item[0].count
        totQry += item[0].count
      })

      return {
        totQryToday,
        totQryThisMonth,
        totQryAll,
        totQry,
      }
    }
  } catch (e) {
    // error here
    return []
  }
}
