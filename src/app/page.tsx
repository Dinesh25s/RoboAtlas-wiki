import { HomeStory } from "@/components/home-story";
import {
  DOMAIN_CHECKS,
  DOMAIN_IMAGES,
  caseGroup,
  caseStudies,
  domains,
  learningPaths,
  licenseCounts,
  resources,
  resourcesBySlugs,
} from "@/lib/catalog";

export default function HomePage() {
  const counts = licenseCounts();
  const openSource = (counts.osi || 0) + (counts.osi_with_commercial_option || 0);
  const restricted = (counts.restricted || 0) + (counts.restricted_runtime || 0) + (counts.restricted_data || 0);

  return (
    <HomeStory
      stackCount={resources.length}
      openSource={openSource}
      restricted={restricted}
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
        native: resourcesBySlugs(domain.nativeResourceSlugs).slice(0, 3),
        checks: DOMAIN_CHECKS[domain.slug] || [],
      }))}
      cases={caseStudies.map((item) => ({
        slug: item.slug,
        code: item.code,
        title: item.title,
        symptom: item.symptom,
        group: caseGroup(item.domain),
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
