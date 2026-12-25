import { HomeStory } from "@/components/home-story";
import {
  DOMAIN_IMAGES,
  caseStudies,
  domains,
  learningPaths,
  licenseCounts,
  resources,
} from "@/lib/catalog";

export default function HomePage() {
  const counts = licenseCounts();
  const openSource = (counts.osi || 0) + (counts.osi_with_commercial_option || 0);
  const featured = resources.filter((item) => item.featured).slice(0, 6);

  return (
    <HomeStory
      stackCount={resources.length}
      openSource={openSource}
      featured={featured}
      domains={domains.map((domain) => ({
        slug: domain.slug,
        name: domain.name,
        shortLabel: domain.shortLabel,
        code: domain.code,
        tagline: domain.tagline,
        image: DOMAIN_IMAGES[domain.slug],
        frame: domain.frameConvention,
        rates: domain.controlRates,
        stacks: domain.nativeResourceSlugs.length,
        failureTitle: domain.failureModes[0]?.title || "Failure mode not recorded",
        failureSymptom: domain.failureModes[0]?.symptom || "",
      }))}
      cases={caseStudies.map((item) => ({
        slug: item.slug,
        code: item.code,
        title: item.title,
        symptom: item.symptom,
      }))}
      tracks={learningPaths.map((path) => ({
        slug: path.slug,
        title: path.title,
        hours: path.estimated_hours,
        difficulty: path.difficulty_level,
      }))}
    />
  );
}
