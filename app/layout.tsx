import type { Metadata } from "next";
import { Onest, Unbounded } from "next/font/google";

import { ThemeProvider } from "@/components/theme-provider";

import "./globals.css";
import { DotField } from "@/components/dot-field";
import { MotionEffects } from "@/components/motion-effects";

const onest = Onest({
  subsets: ["latin", "latin-ext"],
  variable: "--font-onest",
  display: "swap",
});
const unbounded = Unbounded({
  subsets: ["latin", "latin-ext"],
  variable: "--font-unbounded",
  display: "swap",
});

const description = "A minecraft server developer, linux user and a developer.";

export const metadata: Metadata = {
  metadataBase: new URL("https://lordpipon.com"),
  title: {
    default: "lordpipon",
    template: "%s | lordpipon",
  },
  description,
  openGraph: {
    type: "website",
    url: "/",
    siteName: "lordpipon",
    title: "lordpipon",
    description,
  },
  twitter: { card: "summary_large_image" },
};

/** Marks the first visit of a session, which opens with black and white rings. */
const FIRST_VISIT = `try{if(!sessionStorage.seen&&!matchMedia("(prefers-reduced-motion: reduce)").matches){sessionStorage.seen=1;document.documentElement.dataset.intro=""}}catch{}`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${onest.variable} ${unbounded.variable} font-sans antialiased`}>
        <script dangerouslySetInnerHTML={{ __html: FIRST_VISIT }} />
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <div className="glow" aria-hidden="true" />
          <DotField />
          <MotionEffects />
          {children}
          <div className="rings" aria-hidden="true" />
        </ThemeProvider>
      </body>
    </html>
  );
}
