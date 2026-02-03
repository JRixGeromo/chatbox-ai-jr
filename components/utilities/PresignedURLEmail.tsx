import * as React from 'react'

interface EmailTemplateProps {
  name: string
  url: string
  fn: string
}

export const PresignedURLEmail: React.FC<Readonly<EmailTemplateProps>> = ({ name, url, fn }) => {
  return (
    <html>
      <head>
        <title>File Upload Email</title>
        <style>
          {`
            body {
                font-family: Arial, sans-serif;
                background-color: #f9f9f9;
                margin: 0;
                padding: 0;
            }

            .container {
                max-width: 100%;
                margin: 0 auto;
                padding: 20px;
                background-color: white;
                border-radius: 5px;
                box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
            }

            .header {
                font-size: 24px;
                margin-bottom: 20px;
                color: #333;
            }

            .filename {
                font-size: 18px;
                margin-bottom: 20px;
                color: #555;
            }

            .button {
                display: inline-block;
                padding: 2px 20px;
                background-color: orange;
                color: white !important;
                text-decoration: none;
                border-radius: 5px;
                font-size: 18px;
                transition: background-color 0.3s ease-in-out;
            }

            .button:hover {
                background-color: grey;
            }
        `}
        </style>
      </head>
      <body>
        <div className='container'>
          <div className='header'>Hello {name}!</div>
          <div className='filename'>
            This is the file to be uploaded
            <br />
            <strong>Filename: {fn}</strong>
          </div>
          <a href={`http://127.0.0.1:8000/upload?${url}`} className='button'>
            Upload Now
          </a>
          <div style={{ marginTop: '20px' }}>Doja Team</div>
        </div>
      </body>
    </html>
  )
}
