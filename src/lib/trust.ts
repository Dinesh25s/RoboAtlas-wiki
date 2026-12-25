import type { Resource } from "@/lib/catalog";

export const LAST_VERIFIED = "2026-12";
export const MATRIX_SYNC = "2026-12-25";

export type VerificationTier = "L1" | "L2" | "L3";

export const TIER_LABEL: Record<VerificationTier, string> = {
  L1: "L1 · Doc-Checked",
  L2: "L2 · Sim / CI-Verified",
  L3: "L3 · Hardware-Tested",
};

export const DOMAIN_DEPTH: Record<string, "Flagship Deep" | "Reference Blueprint"> = {
  ground: "Flagship Deep",
  humanoids: "Flagship Deep",
  air: "Reference Blueprint",
  water: "Reference Blueprint",
  space: "Reference Blueprint",
};

export const DOMAIN_MIDDLEWARE: Record<string, string> = {
  ground: "ROS 2 Lyrical / Jazzy · Nav2",
  air: "PX4 · ArduPilot",
  water: "BlueOS · ArduSub",
  space: "NASA F´ · cFS",
  humanoids: "LeRobot · MuJoCo · Isaac Lab",
};

const ENDED_ROS = new Set(["Kilted", "Iron", "Foxy", "Galactic", "Noetic", "Melodic"]);

export function verificationTier(resource: Resource): VerificationTier {
  void resource;
  // Catalog records are metadata checks. No stack in this edition has a recorded sim, CI, or hardware trial.
  return "L1";
}

export function lastVerifiedLabel(resource: Resource) {
  const raw = resource.metadata_checked_at || resource.last_verified_at;
  if (!raw) return LAST_VERIFIED;
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return LAST_VERIFIED;
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function eolWarnings(resource: Resource) {
  const warnings: string[] = [];
  if (resource.ros_support_tier === "ros1_only") {
    warnings.push("ROS 1 Noetic reached end of life in May 2025.");
  }
  for (const distro of resource.eol_ros_distributions || []) {
    if (distro === "Kilted") warnings.push("ROS 2 Kilted ended on 30 Nov 2026. Gazebo Ionic ends in Dec 2026.");
    else if (ENDED_ROS.has(distro) || distro) warnings.push(`ROS ${distro} is an ended release.`);
  }
  const sims = (resource.simulators || []).join(" ").toLowerCase();
  if (sims.includes("gazebo classic") || sims.includes("gazebo 11")) {
    warnings.push("Gazebo Classic 11 reached end of life on 29 Jan 2025.");
  }
  if (sims.includes("ionic")) {
    warnings.push("Gazebo Ionic reaches end of life in December 2026.");
  }
  return [...new Set(warnings)];
}

export function stackGotchas(resource: Resource) {
  const gotchas: string[] = [];
  const haystack = [
    resource.slug,
    resource.title,
    resource.short_description,
    resource.primary_domain,
    ...(resource.tags || []),
    ...(resource.hardware_requirements || []),
  ]
    .join(" ")
    .toLowerCase();

  if (resource.ros_support_tier === "ros1_only" || ((resource.supported_ros_distributions || []) as string[]).includes("Noetic")) {
    gotchas.push("ROS 1 Noetic is end of life. New work should start on Jazzy or Lyrical, not a Noetic workspace.");
  }
  if (((resource.eol_ros_distributions || []) as string[]).includes("Kilted")) {
    gotchas.push("Upstream still lists Kilted. That release ended on 30 Nov 2026. Pin Jazzy or Lyrical for new robots.");
  }
  if (haystack.includes("px4") || resource.primary_domain === "aerial_robotics") {
    gotchas.push("PX4 uses NED. ROS uses ENU. Convert attitude and setpoints before offboard takeoff, or the vehicle can flip.");
  }
  if (["ros2", "nav2", "rmw-zenoh"].includes(resource.slug) || (resource.tags || []).some((tag) => /dds|zenoh|middleware/.test(tag))) {
    gotchas.push("Default Fast DDS discovery can storm a Wi-Fi link. For lossy or multi-robot networks, evaluate CycloneDDS or rmw_zenoh and do not leave RELIABLE + KEEP_LAST(10) on a high-rate LiDAR topic.");
  }
  if (haystack.includes("jetson") || haystack.includes("isaac")) {
    gotchas.push("Jetson images couple JetPack, Ubuntu, and CUDA. JetPack 6 is Ubuntu 22.04. JetPack 7 is Ubuntu 24.04. A desktop Jazzy container is not a drop-in Orin image.");
  }
  if (haystack.includes("urdf") || haystack.includes("moveit") || resource.slug === "ros2-control") {
    gotchas.push("STL meshes exported in millimetres make inertia and collision boxes 1000× too large. URDF lengths are metres.");
  }
  if (haystack.includes("colcon") || resource.slug === "ros2") {
    gotchas.push("A sourced ROS overlay and a Python venv or uv environment fight over PYTHONPATH. Build the workspace with colcon, then source install/setup.bash in a clean shell.");
  }
  if (resource.use_class === "restricted" || resource.use_class === "restricted_runtime" || resource.use_class === "restricted_data") {
    gotchas.push("The license class is restricted. Read the runtime or dataset terms before this stack goes on a commercial robot.");
  }
  if (resource.activity === "quiet" || resource.activity === "no_repo_signal") {
    gotchas.push("Upstream activity is quiet or missing. Check the last push date before you depend on this in the field.");
  }
  if (resource.use_class === "unverified") {
    gotchas.push("The license is not verified. Do not treat this page as permission to ship.");
  }
  if (gotchas.length === 0) {
    gotchas.push("No stack-specific gotcha is recorded beyond the license, ROS, and activity checks on this page. Confirm the upstream install notes before hardware moves.");
  }
  return gotchas;
}
