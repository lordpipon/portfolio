import type { Metadata } from "next";
import { Onest } from "next/font/google";

import { ThemeProvider } from "@/components/theme-provider";

import "./globals.css";
import { DepthEffects } from "@/components/depth-effects";
import { DustField } from "@/components/dust-field";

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
          <DepthEffects />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
