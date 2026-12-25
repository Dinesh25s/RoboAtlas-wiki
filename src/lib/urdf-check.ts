export type UrdfFinding = {
  level: "error" | "warn";
  message: string;
  fix: string;
};

export function validateUrdf(source: string): UrdfFinding[] {
  const findings: UrdfFinding[] = [];
  const text = source.trim();
  if (!text) {
    return [{ level: "error", message: "No URDF or Xacro text was provided.", fix: "Paste a robot description or drop a .urdf / .xacro file." }];
  }
  if (typeof DOMParser === "undefined") {
    return [{ level: "error", message: "This check runs in the browser.", fix: "Open the workbench in a browser and paste the file again." }];
  }

  const doc = new DOMParser().parseFromString(text, "application/xml");
  const parseError = doc.querySelector("parsererror");
  if (parseError) {
    findings.push({
      level: "error",
      message: "The XML does not parse.",
      fix: "Fix the first unclosed tag or stray character, then run the check again.",
    });
    return findings;
  }

  if (/xacro:|\$\{|xmlns:xacro/.test(text)) {
    findings.push({
      level: "warn",
      message: "Xacro syntax is still present.",
      fix: "Run xacro on the file and validate the expanded URDF. This checker does not expand macros.",
    });
  }

  const links = [...doc.querySelectorAll("link")];
  const joints = [...doc.querySelectorAll("joint")];
  if (links.length === 0) {
    findings.push({ level: "error", message: "No <link> elements were found.", fix: "A URDF needs at least one link, usually base_link." });
  }

  const linkNames = new Set(links.map((link) => link.getAttribute("name") || "").filter(Boolean));
  for (const link of links) {
    const name = link.getAttribute("name") || "(unnamed link)";
    const inertial = link.querySelector(":scope > inertial");
    if (!inertial) {
      findings.push({
        level: "warn",
        message: `${name} has no <inertial> block.`,
        fix: "Add mass and a diagonal inertia tensor, or mark the link as fixed and massless only if the simulator allows it.",
      });
      continue;
    }
    const mass = Number(inertial.querySelector("mass")?.getAttribute("value"));
    if (!Number.isFinite(mass) || mass <= 0) {
      findings.push({
        level: "error",
        message: `${name} has a missing, zero, or negative mass.`,
        fix: "Set mass to the measured link mass in kilograms.",
      });
    }
    const inertia = inertial.querySelector("inertia");
    const ixx = Number(inertia?.getAttribute("ixx"));
    const iyy = Number(inertia?.getAttribute("iyy"));
    const izz = Number(inertia?.getAttribute("izz"));
    if (![ixx, iyy, izz].every((value) => Number.isFinite(value) && value > 0)) {
      findings.push({
        level: "error",
        message: `${name} has a missing or non-positive diagonal inertia.`,
        fix: "Compute ixx, iyy, and izz from the link shape. Do not leave them at zero.",
      });
    }
  }

  for (const mesh of [...doc.querySelectorAll("mesh")]) {
    const scale = mesh.getAttribute("scale");
    if (!scale) continue;
    const parts = scale.split(/\s+/).map(Number);
    if (parts.some((value) => Number.isFinite(value) && value >= 10)) {
      findings.push({
        level: "warn",
        message: `A mesh scale of ${scale} looks like a millimetre export.`,
        fix: "URDF units are metres. A millimetre STL usually needs scale=\"0.001 0.001 0.001\".",
      });
    }
  }

  const children = new Set<string>();
  for (const joint of joints) {
    const name = joint.getAttribute("name") || "(unnamed joint)";
    const parent = joint.querySelector("parent")?.getAttribute("link") || "";
    const child = joint.querySelector("child")?.getAttribute("link") || "";
    if (!parent || !child) {
      findings.push({ level: "error", message: `${name} is missing a parent or child link.`, fix: "Every joint needs <parent link=\"...\"/> and <child link=\"...\"/>." });
      continue;
    }
    if (!linkNames.has(parent) || !linkNames.has(child)) {
      findings.push({
        level: "error",
        message: `${name} points at a link that is not defined.`,
        fix: `Define both ${parent} and ${child} before the joint, or fix the spelling.`,
      });
    }
    if (children.has(child)) {
      findings.push({
        level: "error",
        message: `${child} is the child of more than one joint.`,
        fix: "A URDF tree gives each link one parent joint.",
      });
    }
    children.add(child);
  }

  const roots = [...linkNames].filter((name) => !children.has(name));
  if (linkNames.size > 1 && roots.length !== 1) {
    findings.push({
      level: "error",
      message: `The link graph has ${roots.length} roots: ${roots.join(", ") || "none"}.`,
      fix: "Connect every link through joints so the robot has one root, usually base_link.",
    });
  }

  if (findings.length === 0) {
    findings.push({
      level: "warn",
      message: "No structural faults were found in this pass.",
      fix: "This is a local sanity check, not a simulator load. Still open the model in RViz or the target simulator.",
    });
  }
  return findings;
}
