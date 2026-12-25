import Link from "next/link";
import { PageIntro } from "@/components/page-intro";
import { BMC_URL } from "@/lib/site";

export const metadata = { title: "Support" };

export default function SupportPage() {
  return (
    <div className="shell py-8">
      <PageIntro kicker="Support" title="Keep the wiki free">
        Wepidi Robotics is free, open source, and ad-free. Catalog checks, paper indexing, and the workbench stay available without an account.
      </PageIntro>
      <section className="float-card mt-6 max-w-2xl p-5">
        <h2 className="text-base">Buy Me a Coffee</h2>
        {BMC_URL ? (
          <>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              A coffee helps keep the catalog checked and the site online. The payment page opens on Buy Me a Coffee.
            </p>
            <a
              href={BMC_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex h-10 items-center rounded-full border border-[#1b49ed] bg-[linear-gradient(180deg,#a9d2ff_0%,#4a9bff_55%,#1b49ed_100%)] px-5 text-sm font-medium text-white"
            >
              Buy me a coffee
            </a>
          </>
        ) : (
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            The coffee button is ready. It stays off until a Buy Me a Coffee username is configured for this site, so the link cannot point at the wrong account.
          </p>
        )}
      </section>
      <p className="mt-6 text-sm">
        <Link href="/open-source" className="text-primary hover:underline">Read the open-source notes</Link>
      </p>
    </div>
  );
}
