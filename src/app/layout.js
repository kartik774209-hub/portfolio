import { Geist, Space_Grotesk, JetBrains_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import IntroLoader from "@/components/IntroLoader";
import SmoothScroll from "@/components/SmoothScroll";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-body",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-heading",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["italic"],
  variable: "--font-serif",
});

export const metadata = {
  title: "Kartik Maru | MERN Stack Developer",
  description:
    "Portfolio of Kartik Maru — MERN Stack Developer with 10 months of hands-on experience in React, Next.js, Node.js, Express, MongoDB, Redux Toolkit, and JWT.",
  keywords: ["MERN Stack", "React", "Next.js", "Node.js", "MongoDB", "Full Stack Developer", "Kartik Maru"],
};

// Inline script that runs before React hydrates — determines if the intro should play.
// Adds `intro-pending` class to <html> so the CSS shows the overlay from the first paint.
const introScript = `
try {
  var p = new URLSearchParams(location.search);
  var force = p.has('intro');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var seen = sessionStorage.getItem('portfolio-intro-seen');
  if ((force || !seen) && !reduce && !location.hash && window.scrollY === 0) {
    document.documentElement.classList.add('intro-pending');
  }
} catch (e) {}
`;

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className="scroll-smooth"
      suppressHydrationWarning
    >
      <head>
        {/* Must run synchronously before first paint — no defer, no async */}
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body
        className={`${geist.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} ${instrumentSerif.variable} bg-gray-950 text-white antialiased`}
        style={{ fontFamily: "var(--font-body), sans-serif" }}
      >
        {/* IntroLoader is first child — renders the fixed overlay markup */}
        <IntroLoader />

        {/* Site content wrapped in smooth-scroll provider */}
        <SmoothScroll>
          <div data-site-wrap suppressHydrationWarning>
            {children}
          </div>
        </SmoothScroll>
      </body>
    </html>
  );
}
