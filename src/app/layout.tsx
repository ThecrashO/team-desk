import type { Metadata } from "next";
import { Fraunces, Manrope, Noto_Sans_Myanmar } from "next/font/google";
import "./globals.css";

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
});

const body = Manrope({
  subsets: ["latin"],
  variable: "--font-body",
});

const myanmar = Noto_Sans_Myanmar({
  subsets: ["myanmar"],
  weight: ["400", "600", "700"],
  variable: "--font-myanmar",
});

export const metadata: Metadata = {
  title: "Team Desk",
  description: "Work and study together with your Cursor team.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${myanmar.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
