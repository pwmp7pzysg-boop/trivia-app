import type { Metadata } from "next";
import { Fredoka } from "next/font/google";
import "./globals.css";

// Rounded, friendly cartoon font for the whole app.
const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "F1 Trivia",
  description: "A quick 5-question Formula 1 quiz",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fredoka.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
