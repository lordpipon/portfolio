import type { Metadata } from "next";
import { Onest } from "next/font/google";

import { ThemeProvider } from "@/components/theme-provider";

import "./globals.css";
import { DustField } from "@/components/dust-field";
import { MotionEffects } from "@/components/motion-effects";

const onest = Onest({
  subsets: ["latin", "latin-ext"],
  variable: "--font-onest",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "lordpipon",
    template: "%s | lordpipon",
  },
  description: "A minecraft server developer, linux user and a developer.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${onest.variable} min-h-screen font-sans antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <DustField />
          <MotionEffects />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
