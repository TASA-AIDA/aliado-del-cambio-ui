import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Aliado del Cambio",
  description:
    "Chatbot asistente de gestion del cambio con respuestas en tiempo real.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="h-full">
      <body className="antialiased h-full overflow-hidden">{children}</body>
    </html>
  );
}
