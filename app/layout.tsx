import "./global.css";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import Navbar from "../components/Navbar";
import ScrollProgress from "../components/ScrollProgress";
import Providers from "../components/Providers";
import PullCord from "../components/PullCord";
import SmoothScroll from "../components/SmoothScroll";
import BackToTop from "../components/BackToTop";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });
const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const title = "Shivam Singh — Full Stack Developer";
const description =
  "Full stack developer (web, mobile, APIs, cloud). Case studies from a production EdTech LMS and Ride-It, a car-rental platform: Next.js, React Native, NestJS, MongoDB and Google Cloud.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0b",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${geistMono.variable} ${instrumentSerif.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Apply the saved light/dark choice before the first paint, so there is no flash */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("mode")==="light")document.documentElement.dataset.mode="light"}catch(e){}`,
          }}
        />
      </head>
      <body>
        <noscript>
          <style>{`#portrait-intro{display:none!important}`}</style>
        </noscript>
        <a
          href="#main"
          className="fixed left-4 top-4 z-[90] -translate-y-24 rounded-full bg-accent px-4 py-2 text-sm font-medium text-ink-950 transition-transform focus:translate-y-0"
        >
          Skip to content
        </a>
        <Providers>
          <SmoothScroll />
          <ScrollProgress />
          <PullCord />
          <Navbar />
          {children}
          <BackToTop />
        </Providers>
      </body>
    </html>
  );
}
