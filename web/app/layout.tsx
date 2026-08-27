import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Babelforge — Any-language, prompt-to-published mobile apps",
  description:
    "Describe an app in plain language, in any language. Babelforge builds it, previews it live, and pauses for your approval before anything ships.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
