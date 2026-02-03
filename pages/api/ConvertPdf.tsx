import { loadPdfFromS3 } from '../../components/utilities/S3Utils'
import { NextApiRequest, NextApiResponse } from 'next'
import { NEXT_AWS_BUCKET } from '@/config/pinecone'
import { NextResponse } from 'next/server'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const param = JSON.parse(req.body)
    const total_words = await loadPdfFromS3(
      NEXT_AWS_BUCKET,
      param.doc_path,
      param.space,
      param.email,
    )
    // res.status(200).json({ result: 'ok', message: 'Failed to load and convert PDF', err: null })
    res.status(200).json({ result: 'Successful', total_words: total_words })
  } catch (error) {
    // console.error('Error loading PDF from S3:', error);
    res.status(500).json({ result: 'error', err: error })
  }
}
