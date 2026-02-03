import * as React from 'react'

interface EmailTemplateProps {
  name: string
  url: string
}

export const InviteSignupEmail: React.FC<Readonly<EmailTemplateProps>> = ({ name, url }) => {
  return (
    <div>
      <p style={{ fontWeight: 'bold', marginTop: 15 }}>Welcome, {name}!</p>
      <p style={{ marginBottom: 15 }}>
        Please click the link to <a href={url}>signup</a> for <a href='https://doja.ai'>DOJA.AI</a>
      </p>
      <p style={{ fontWeight: 'bold', marginTop: 15 }}>Team DOJA</p>
    </div>
  )
}
