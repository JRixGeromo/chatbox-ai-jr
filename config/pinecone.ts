/**
 * Change the namespace to the namespace on Pinecone you'd like to store your embeddings.
 */

if (!process.env.PINECONE_INDEX_NAME) {
  throw new Error('Missing Pinecone index name in .env file')
}

const PINECONE_INDEX_NAME = process.env.PINECONE_INDEX_NAME ?? ''

// const PINECONE_NAME_SPACE = 'ffxcsdata3' //namespace is optional for your vectors
const PINECONE_NAME_SPACE = 'doja-ai' //namespace is optional for your vectors

const NEXT_AWS_ACCESS_KEY = process.env.NEXT_AWS_ACCESS_KEY ?? ''
const NEXT_AWS_SECRET_KEY = process.env.NEXT_AWS_SECRET_KEY ?? ''
const NEXT_AWS_BUCKET = process.env.NEXT_AWS_BUCKET ?? ''
const NEXT_AWS_REGION = process.env.NEXT_AWS_REGION ?? ''
const PINECONE_API_KEY = process.env.PINECONE_API_KEY ?? ''
const PINECONE_BASE_URL = process.env.PINECONE_BASE_URL ?? ''
const PINECONE_ENVIRONMENT = process.env.PINECONE_ENVIRONMENT ?? ''
const NEXT_CLOUD_CONVERT_API = process.env.NEXT_CLOUD_CONVERT_API ?? ''
const NEXT_RESEND_API_KEY = process.env.NEXT_RESEND_API_KEY ?? ''
const OPENAI_API_KEY = process.env.OPENAI_API_KEY ?? ''

export {
  PINECONE_INDEX_NAME,
  PINECONE_NAME_SPACE,
  NEXT_AWS_ACCESS_KEY,
  NEXT_AWS_SECRET_KEY,
  NEXT_AWS_BUCKET,
  NEXT_AWS_REGION,
  PINECONE_API_KEY,
  PINECONE_BASE_URL,
  PINECONE_ENVIRONMENT,
  NEXT_CLOUD_CONVERT_API,
  NEXT_RESEND_API_KEY,
  OPENAI_API_KEY,
}
