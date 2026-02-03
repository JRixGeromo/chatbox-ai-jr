import { Document } from 'langchain/document'
import { RecursiveCharacterTextSplitter } from 'langchain/text_splitter'
import { OpenAIEmbeddings } from 'langchain/embeddings/openai'
import { PineconeStore } from 'langchain/vectorstores/pinecone'
import { pinecone } from '@/utils/pinecone-client'
import {
  PINECONE_INDEX_NAME,
  PINECONE_NAME_SPACE,
  NEXT_AWS_ACCESS_KEY,
  NEXT_AWS_SECRET_KEY,
  NEXT_AWS_REGION,
} from '@/config/pinecone'

import AWS, { S3 } from 'aws-sdk'
import PDFParser from 'pdf-parse'

const s3 = new AWS.S3({
  accessKeyId: NEXT_AWS_ACCESS_KEY,
  secretAccessKey: NEXT_AWS_SECRET_KEY,
  region: NEXT_AWS_REGION,
})

export const loadPdfFromS3 = async (
  bucketName: string,
  doc_path: string,
  space: string,
  email: string,
): Promise<string> => {
  const params: S3.GetObjectRequest = {
    Bucket: bucketName,
    Key: doc_path,
  }

  const response = await s3.getObject(params).promise()
  const buffer = response.Body as Buffer

  // PDF File here
  const pdfData = await PDFParser(buffer)

  const wordCount: any = pdfData.text.split(/\s+/).length

  const textData = new Document({
    pageContent: pdfData.text,
    metadata: {
      source: doc_path,
      numpages: pdfData.numpages,
    },
  })

  // End of: PDF File here

  // TXT File here
  // Codes here
  // End of: TXT File here

  // DOC File here
  // Codes here
  // End of: TXT File here

  const textSplitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,
    chunkOverlap: 200,
  })

  const docs = await textSplitter.splitDocuments([textData])
  console.log('split docs', docs)

  const embeddings = new OpenAIEmbeddings()
  const index = pinecone.Index(PINECONE_INDEX_NAME)

  await PineconeStore.fromDocuments(docs, embeddings, {
    pineconeIndex: index,
    namespace: email + '-' + space,
    textKey: 'text',
  })
  return wordCount
}
