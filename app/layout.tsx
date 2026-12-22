import type { Metadata } from "next";

import { ThemeProvider } from "@/components/theme-provider";

import "./globals.css";
import { DepthEffects } from "@/components/depth-effects";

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
        className="min-h-screen bg-background font-sans antialiased"
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <DepthEffects />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
