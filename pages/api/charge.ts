import { NextApiRequest, NextApiResponse } from 'next'
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2020-08-27' })

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    try {
      const { amount, description, email } = req.body

      const paymentIntent = await stripe.paymentIntents.create({
        amount,
        currency: 'gbp',
        description,
        receipt_email: email,
      })

      res.status(200).json({ success: true, clientSecret: paymentIntent.client_secret })
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ success: false, error: error.message })
      } else {
        res.status(400).json({ success: false, error: 'An unknown error occurred' })
      }
    }
  } else {
    res.setHeader('Allow', 'POST')
    res.status(405).end('Method Not Allowed')
  }
}
