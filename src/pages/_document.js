import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html lang="es">
      <Head>
        {/* Favicon - Múltiples formatos para mejor compatibilidad */}
        <link rel="icon" href="/favicon.ico?v=2" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon.png?v=2" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon.png?v=2" />
        <link rel="apple-touch-icon" href="/favicon.png?v=2" />
        <link rel="shortcut icon" href="/favicon.ico?v=2" />

        {/* Meta tags adicionales */}
        <meta name="theme-color" content="#D91F7E" />
        <meta name="msapplication-TileColor" content="#D91F7E" />
        <meta name="msapplication-TileImage" content="/favicon.png?v=2" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
