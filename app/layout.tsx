import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Diagnóstico de Instagram para Corretores | BrokersBR",
  description:
    "Descubra por que seu Instagram não gera clientes qualificados. Diagnóstico automático e gratuito do seu perfil em minutos.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
