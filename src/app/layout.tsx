import type { Metadata } from "next";
import { Fraunces, IBM_Plex_Mono, Source_Sans_3 } from "next/font/google";
import { ExperienceProvider } from "@/components/experience";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SITE_NAME, SITE_ORIGIN, SITE_TAGLINE } from "@/lib/site";
import "./globals.css";

const sans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-sans",
});

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: {
    default: SITE_NAME,
    template: `%s — ${SITE_NAME}`,
  },
  description:
    `${SITE_NAME}: ${SITE_TAGLINE}. An open wiki for robotics stacks, domains, papers, and browser-local engineering tools.`,
  icons: { icon: "/favicon.svg" },
  openGraph: {
    title: SITE_NAME,
    description: `${SITE_TAGLINE}. Open wiki for stacks, domains, papers, and local robotics tools.`,
    type: "website",
    url: "/",
  },
  twitter: {
    card: "summary",
    title: SITE_NAME,
    description: `${SITE_TAGLINE}. Open wiki for stacks, domains, papers, and local robotics tools.`,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning className={`${sans.variable} ${display.variable} ${mono.variable} h-full antialiased`}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var s=localStorage.getItem("roboatlas_theme")||localStorage.getItem("wepidi_theme")||localStorage.getItem("sarisa_theme");var d=s?s==="dark":false;document.documentElement.classList.toggle("dark",d);document.documentElement.style.colorScheme=d?"dark":"light";}catch(e){}`,
          }}
        />
      </head>
      <body className="flex min-h-full flex-col">
        <ExperienceProvider>
          <SiteHeader />
          <main className="relative flex-1">{children}</main>
          <SiteFooter />
        </ExperienceProvider>
      </body>
    </html>
  );
}
