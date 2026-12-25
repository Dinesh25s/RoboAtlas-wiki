import type { Metadata } from "next";
import { Chakra_Petch, IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { ExperienceProvider } from "@/components/experience";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-sans",
});

const chakra = Chakra_Petch({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-chakra",
});

const plex = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex",
});

export const metadata: Metadata = {
  title: {
    default: "SARISA Robotics — Field console for open robotics",
    template: "%s — SARISA Robotics",
  },
  description:
    "A story-driven briefing for Ground, Air, Water, Space, and Humanoid robotics: failure modes, verified stacks, learning paths, and local engineering tools.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning className={`${plexSans.variable} ${chakra.variable} ${plex.variable} h-full antialiased`}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var s=localStorage.getItem("sarisa_theme");var d=s?s==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d);document.documentElement.style.colorScheme=d?"dark":"light";}catch(e){}`,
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
