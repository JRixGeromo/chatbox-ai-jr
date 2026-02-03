import { Html, Head, Main, NextScript } from 'next/document'

export default function Document() {
  return (
    <Html lang='en'>
      <Head>
        <link
          rel='stylesheet'
          href='https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800&display=swap'
        />

        {/* <link href="https://fonts.googleapis.com/css2?family=Inter:wght@100&family=Nunito:wght@200&display=swap" rel="stylesheet"></link> */}
        {/* <link
          href='https://fonts.googleapis.com/css2?family=Inter:wght@100;200&family=Nunito:wght@200&display=swap'
          rel='stylesheet'
        ></link> */}

        {/* <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin> */}

        {/* <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@100&display=swap" rel="stylesheet"></link> */}

        {/* <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin> */}
        {/* <link
          href='https://fonts.googleapis.com/css2?family=Poppins:wght@100;200&display=swap'
          rel='stylesheet'
        ></link> */}
        {/* <link href="https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,100;0,200;0,700;0,800;1,700&display=swap" rel="stylesheet"></link> */}

        {/* <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@300&family=Open+Sans:wght@800&family=Rubik:wght@300&display=swap" rel="stylesheet"></link> */}

        {/* <link href="https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,100;0,200;0,500;0,700;0,800;1,700&display=swap" rel="stylesheet"></link> */}
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
