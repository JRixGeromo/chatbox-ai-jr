import { NextApiRequest, NextApiResponse } from 'next'
import 'cross-fetch/polyfill'
import {
  PINECONE_INDEX_NAME,
  PINECONE_NAME_SPACE,
  NEXT_AWS_ACCESS_KEY,
  NEXT_AWS_SECRET_KEY,
  NEXT_AWS_REGION,
  PINECONE_API_KEY,
  PINECONE_BASE_URL,
  PINECONE_ENVIRONMENT,
} from '@/config/pinecone'

import { PineconeClient } from '@pinecone-database/pinecone'

// Create a client
const client = new PineconeClient()

// Initialize the client
// import { PineconeClient } from 'pinecone-client'
// const pinecone = new PineconeClient({
//   apiKey: PINECONE_API_KEY,
//   baseUrl: PINECONE_BASE_URL,
//   namespace: "jrixgeromo@gmail.com|Finance",
// })

/*
PINECONE_API_KEY=cred here
PINECONE_ENVIRONMENT=eu-west4-gcp
# PINECONE_INDEX_NAME=doja-internal
PINECONE_INDEX_NAME=doja-ai
PINECONE_BASE_URL = https://doja-ai-e670294.svc.eu-west4-gcp.pinecone.io
*/

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  await client.init({
    apiKey: PINECONE_API_KEY,
    environment: PINECONE_ENVIRONMENT,
  })

  try {
    let indexName = PINECONE_INDEX_NAME
    const index = client.Index(indexName)

    // const indexDescription = await client.describeIndex({ indexName });
    // console.log('indexDescription', indexDescription)
    // res.status(200).json(indexDescription)

    const vector = [
      {
        id: '2',
        values: [1],
        metadata: { source: 'jrixgeromo@gmail.com/dojabase knowledge base.pdf' },
      },
    ]

    const queryRequest = {
      topK: 1,
      namespace: 'jrixgeromo@gmail.com|Accounting',
      includeMetadata: true,
      includeValues: true,
    }

    // const queryRequest: QueryRequest = {
    //   topK: 1,
    //   vector,
    //   namespace,
    //   includeMetadata: true,
    //   includeValues: true,
    // sparseVector: {
    //   indices: [15, 30, 11],
    //   values: [0.1, 0.2, 0.3],
    // },
    // };

    const result = await index.query({ queryRequest })

    console.log('result', result)
    res.status(200).json(result)
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch metrics' })
  }
}
