import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Red_Hat_Text } from "next/font/google";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const text = Red_Hat_Text({ subsets: ["latin"], variable: "--font-text", display: "swap" });

export const metadata: Metadata = {
  title: "Gassier Consulting — Software a la medida en Puebla",
  description: "Software factory en Puebla: sistemas, automatización, apps e integraciones que se adaptan a tu operación. Desde 2019.",
  icons: { icon: "/favicon.svg" },
};
export const viewport: Viewport = { themeColor: "#07142b", width: "device-width", initialScale: 1 };

// Antes de pintar: el modo cinematográfico solo si hay movimiento permitido y WebGL2.
const boot = `try{var c=document.createElement('canvas');if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!(navigator.connection&&navigator.connection.saveData)&&c.getContext('webgl2'))document.documentElement.classList.add('cine')}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX" className={`${display.variable} ${text.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
