import { NextApiRequest, NextApiResponse } from 'next'
import * as AWS from 'aws-sdk'
import {
  NEXT_AWS_ACCESS_KEY,
  NEXT_AWS_SECRET_KEY,
  NEXT_AWS_REGION,
  NEXT_AWS_BUCKET,
} from '@/config/pinecone'

// Configure AWS with your credentials and region from the environment variables
AWS.config.update({
  accessKeyId: NEXT_AWS_ACCESS_KEY,
  secretAccessKey: NEXT_AWS_SECRET_KEY,
  region: NEXT_AWS_REGION,
})

const bucketName = NEXT_AWS_BUCKET

async function downloadFileFromS3(req: NextApiRequest, res: NextApiResponse): Promise<void> {
  const { filename } = req.query
  if (!filename || typeof filename !== 'string') {
    res.status(400).end('Bad Request: Invalid filename.')
    return
  }

  const params = {
    Bucket: bucketName,
    Key: filename,
  }

  const s3 = new AWS.S3()
  try {
    const data = await s3.getObject(params).promise()
    if (data.Body) {
      // Handle the downloaded file data here (e.g., set appropriate headers for download)
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`)
      res.setHeader('Content-Type', data.ContentType || 'application/octet-stream')
      res.send(data.Body)
    } else {
      res.status(404).end('Error: File not found in S3 bucket.')
    }
  } catch (err) {
    console.error('Error downloading the file:', err)
    res.status(500).end('Error downloading the file.')
  }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse): Promise<void> {
  if (req.method === 'GET') {
    await downloadFileFromS3(req, res)
  } else {
    res.status(405).end('Method Not Allowed')
  }
}
