import pdfMake from 'pdfmake/build/pdfmake'
import htmlToPdfmake from 'html-to-pdfmake'
import { getBase64Image } from 'components/utilities/ImageLoader'

export async function generatePDF(messages: any[], selectedActivities: string): Promise<void> {
  let baseUrl = null
  if (typeof window !== 'undefined') {
    // Ensure window object is available
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      baseUrl = process.env.NEXT_PUBLIC_LOCAL_URL
    } else {
      baseUrl = process.env.NEXT_PUBLIC_REMOTE_URL
    }
  }

  const logo = await getBase64Image('/assets/images/dojagroup.png')
  const topImage = await getBase64Image('/assets/images/dg.png')

  const validContent = messages.filter((item) => {
    if (!item.messagePDF || item.messagePDF.trim() === '') {
      return false
    }

    const parser = new DOMParser()
    const doc = parser.parseFromString(item.messagePDF, 'text/html')
    const titleTag = doc.querySelector('title')
    if (titleTag) {
      titleTag.remove()
    }

    const updatedItem = Object.assign({}, item, { messagePDF: doc.documentElement.outerHTML })
    item = updatedItem
    return true
  })

  const pdfContents: any = []

  // Add the title to the start of the PDF content
  pdfContents.push({
    text: `${selectedActivities} Guide`,
    fontSize: 28,
    bold: true,
    alignment: 'center',
    margin: [0, 0, 0, 5], // [left, top, right, bottom]
  })

  // Add a divider to mimic <hr/>
  // pdfContents.push({
  //   canvas: [
  //     {
  //       type: 'line',
  //       x1: 0, y1: 5,
  //       x2: 515, y2: 5,
  //       lineWidth: 2
  //     }
  //   ],
  //   margin: [0, 0, 0, 10]
  // });

  validContent.forEach((item, index) => {
    console.log('messages', item.messagePDF)
    const pdfContent = htmlToPdfmake(item.messagePDF)
    pdfContents.push(pdfContent)
    if (index !== validContent.length - 1) {
      pdfContents.push({ text: '', pageBreak: 'after' })
    }
  })

  const pdfDocGenerator = pdfMake.createPdf({
    content: pdfContents,
    header: () => {
      return [
        {
          columns: [
            {
              image: logo,
              width: 100,
              margin: [-3, -3, 0, 200],
            },
            {
              image: topImage,
              width: 50,
              margin: [420, -10, 0, 200],
            },
          ],
        },
      ]
    },
    footer: (currentPage: any, pageCount: any) => {
      return [
        {
          text: currentPage.toString() + ' of ' + pageCount,
          alignment: 'center',
        },
      ]
    },
  })

  pdfDocGenerator.getDataUrl((dataUrl: any) => {
    const link = document.createElement('a')
    link.href = dataUrl
    link.download = 'document.pdf'
    link.click()
  })
}
