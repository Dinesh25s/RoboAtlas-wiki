import { Suspense } from "react";
import { LibraryBrowser } from "@/components/library-browser";
import { PageIntro } from "@/components/page-intro";
import { LIBRARY_CHECKED, libraryItems } from "@/lib/library";

export const metadata = { title: "Library" };

export default function LibraryPage() {
  const items = libraryItems();

  return (
    <div className="shell py-8">
      <PageIntro kicker={`Library · checked ${LIBRARY_CHECKED}`} title="Foundations, courses, docs, and starter projects">
        These are the resources a robotics software path actually uses: Linux and Git, math, university courses, official ROS 2 docs, simulators, and one documented demo. Access terms stay on the destination site. A catalog link opens the Wepidi Robotics record for license and ROS notes.
      </PageIntro>
      <Suspense fallback={<p className="mt-6 text-sm text-muted-foreground">Loading the library…</p>}>
        <LibraryBrowser items={items} />
      </Suspense>
    </div>
  );
}
