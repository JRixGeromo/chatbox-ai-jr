import { loadPdfFromS3 } from '../../components/utilities/S3Utils'
import {
  NEXT_AWS_ACCESS_KEY,
  NEXT_AWS_SECRET_KEY,
  NEXT_AWS_BUCKET,
  NEXT_AWS_REGION,
} from '@/config/pinecone'
import AWS, { S3 } from 'aws-sdk'
import { NextApiRequest, NextApiResponse } from 'next'

AWS.config.update({
  accessKeyId: NEXT_AWS_ACCESS_KEY,
  secretAccessKey: NEXT_AWS_SECRET_KEY,
  region: NEXT_AWS_REGION,
})

const s3 = new AWS.S3()

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '100mb',
    },
  },
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    //const { name, type, data, fn } = req.body;
    const param = JSON.parse(req.body)
    // console.log("NEXT_AWS_BUCKET", NEXT_AWS_BUCKET)
    // console.log("NEXT_AWS_ACCESS_KEY", NEXT_AWS_ACCESS_KEY)
    // console.log("NEXT_AWS_SECRET_KEY", NEXT_AWS_SECRET_KEY)
    // console.log("NEXT_AWS_REGION", NEXT_AWS_REGION)
    // console.log("param", param)

    const params: S3.Types.PutObjectRequest = {
      Bucket: NEXT_AWS_BUCKET,
      Key: param.filename,
      Body: Buffer.from(param.data, 'base64'),
      ContentType: param.type,
    }
    await s3.upload(params).promise()
    res.status(200).json({ message: 'Succesfully uploaded file to S3' })
  } catch (error) {
    res.status(500).json({ message: 'Error uploading file to S3' })
  }
}
