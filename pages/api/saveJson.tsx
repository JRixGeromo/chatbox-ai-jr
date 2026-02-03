import fs from 'fs'
import path from 'path'
import { NextApiRequest, NextApiResponse } from 'next'

export default async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method === 'POST') {
    try {
      // Get the data to save from the request body
      const data = req.body
      // Define the path and filename for the JSON file (adjust as needed)
      const filePath = path.join(process.cwd(), '/', 'result.json')

      // Write the JSON data to the file
      fs.writeFileSync(filePath, data)

      res.status(200).json({ success: true })
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to save data.' })
    }
  } else {
    res.status(405).json({ success: false, error: 'Method not allowed.' })
  }
}
