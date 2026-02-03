import type { NextApiRequest, NextApiResponse } from 'next'
import { InviteSignupEmail } from '../../components/utilities/InviteSignupEmail'
import { PresignedURLEmail } from '../../components/utilities/PresignedURLEmail'
import { Resend } from 'resend'
import { NEXT_RESEND_API_KEY } from '@/config/pinecone'

const resend = new Resend(NEXT_RESEND_API_KEY)

export default async (req: NextApiRequest, res: NextApiResponse) => {
  try {
    let data: any = ''
    const param = JSON.parse(req.body)
    if (param.feature === 'invite-user') {
      let n = param.email.split('@')
      data = await resend.emails.send({
        from: 'Acme <onboarding@resend.dev>',
        to: [param.email],
        subject: 'Invitation to sign up to DOJA.AI',
        text: 'Content here..',
        react: InviteSignupEmail({ name: n[0], url: param.url }),
      })
    } else if (param.feature === 'presigned-url') {
      let n = param.email.split('@')
      data = await resend.emails.send({
        from: 'Acme <onboarding@resend.dev>',
        to: [param.email],
        subject: 'Your presigned URL to upload file for ingestion',
        text: 'Content here..',
        react: PresignedURLEmail({ name: n[0], url: param.url, fn: param.fn }),
      })
    }
    res.status(200).json(data)
  } catch (error) {
    res.status(400).json(error)
  }
}
