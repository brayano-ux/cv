import { ScrollViewStyleReset } from "expo-router/html";
import React, { type PropsWithChildren } from "react";

export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="fr">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, shrink-to-fit=no, viewport-fit=cover"
        />

        <title>CV Builder — Créez un CV qui décroche le job</title>
        <meta
          name="description"
          content="Créez un CV adapté à chaque offre, avec lettre de motivation, suivi des candidatures et export PDF."
        />

        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#0f3460" />
        <meta name="background-color" content="#f6f5f0" />

        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta
          name="apple-mobile-web-app-status-bar-style"
          content="default"
        />
        <meta name="apple-mobile-web-app-title" content="CV Builder" />
        <link
          rel="apple-touch-icon"
          href="/assets/images/icon.png"
        />
        <link rel="icon" href="/assets/images/icon.png" />

        <ScrollViewStyleReset />

        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function () {
                  navigator.serviceWorker.register('/sw.js').catch(function () {});
                });
              }
            `,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
