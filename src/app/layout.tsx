import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ExperienceProvider } from "@/components/experience";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SiteNav } from "@/components/site-nav";
import "./globals.css";

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  title: {
    default: "SARISA Robotics",
    template: "%s — SARISA Robotics",
  },
  description:
    "A robotics catalog for Ground, Air, Water, Space, and Humanoid systems: failure modes, license and ROS checks, learning paths, and local engineering tools.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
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
          <div className="flex flex-1">
            <SiteNav />
            <div className="flex min-w-0 flex-1 flex-col">
              <main className="relative flex-1">{children}</main>
              <SiteFooter />
            </div>
          </div>
        </ExperienceProvider>
      </body>
    </html>
  );
}
