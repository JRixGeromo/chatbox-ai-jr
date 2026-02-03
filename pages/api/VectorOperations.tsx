import { NextApiRequest, NextApiResponse } from 'next'
// import axiosClient from '../../utils/axios-client'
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

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const param = JSON.parse(req.body)

    const pinecone = new PineconeClient({
      apiKey: PINECONE_API_KEY,
      baseUrl: PINECONE_BASE_URL,
      namespace: param.email + '-' + param.space,
    })

    // const a = await pinecone.describeIndexStats()
    // console.log('a', a)
    // res.status(200).json(a)

    // const b = await pinecone.query({
    //   topK: 10,
    //   id: '08882eda-0c7c-48fa-abeb-c71e716a2e0b',
    //   filter: {"metadata.source":"jrixgeromo@gmail.com/View-Bill-Detail-2020-7-24-20-6-55.pdf" },
    //   includeMetadata: true,
    // })

    // const c = await pinecone.delete({ deleteAll: true })
    // const c = await pinecone.delete({ filter: {"metadata.source":"jrixgeromo@gmail.com/View-Bill-Detail-2020-8-24-16-35-27.pdf" } })
    if (param.toDelete === 'document') {
      let filter = param.email + '/' + param.filename
      const delDoc = await pinecone.delete({ filter: { source: filter } })

      console.log('delDoc', delDoc)
      res.status(200).json(delDoc)
    } else if (param.toDelete === 'space') {
      const delDoc = await pinecone.delete({ deleteAll: true })

      console.log('delDoc', delDoc)
      res.status(200).json(delDoc)
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch metrics' })
  }
}
