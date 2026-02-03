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
} from '@/config/pinecone'

//import { PineconeClient } from "@pinecone-database/pinecone";
//const pinecone = new PineconeClient();

import { PineconeClient } from 'pinecone-client'
const pinecone = new PineconeClient({
  apiKey: PINECONE_API_KEY,
  baseUrl: PINECONE_BASE_URL,
  namespace: '',
})
/*


jose.geromo@dojagroup.com-interna
























*/

/*
PINECONE_API_KEY=cred here
PINECONE_ENVIRONMENT=eu-west4-gcp
# PINECONE_INDEX_NAME=doja-internal
PINECONE_INDEX_NAME=doja-ai
PINECONE_BASE_URL = https://doja-ai-e670294.svc.eu-west4-gcp.pinecone.io
*/

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // const a = await pinecone.describeIndexStats()
    // console.log('a', a)
    // res.status(200).json(a)

    // const b = await pinecone.query({
    //   topK: 10,
    //   id: '08882eda-0c7c-48fa-abeb-c71e716a2e0b',
    //   filter: {"metadata.source":"jrixgeromo@gmail.com/View-Bill-Detail-2020-7-24-20-6-55.pdf" },
    //   includeMetadata: true,
    // })

    const c = await pinecone.delete({ deleteAll: true })

    // const c = await pinecone.delete({ filter: {"metadata.source":"jrixgeromo@gmail.com/View-Bill-Detail-2020-8-24-16-35-27.pdf" } })

    // let filter = param.email + "/" + param.f;
    // const delDoc = await pinecone.delete({ filter: { source: filter } })
    /*
    const c = await pinecone.delete({
      filter: { 'metadata.source': 'jrixgeromo@gmail.com/View-Bill-Detail-2020-8-24-16-35-27.pdf' },
    })
    */

    console.log('c', c)
    res.status(200).json(c)
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch metrics' })
  }
}
