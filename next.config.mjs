/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "oldaetherlynweb.vercel.app",
      },
    ],
  },
  async redirects() {
    // The contact page is now a section on the home page.
    return [{ source: "/contact", destination: "/#contact", permanent: false }];
  },
};

export default nextConfig;
