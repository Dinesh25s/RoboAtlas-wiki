import { notFound } from "next/navigation";
import { LabsClient } from "@/components/labs-client";
import type { RobotKind } from "@/lib/robot-bay";

const KINDS: RobotKind[] = ["ground", "air", "water", "space", "humanoids"];

export const instant = false;

export function generateStaticParams() {
  return KINDS.map((kind) => ({ kind }));
}

export async function generateMetadata({ params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  return { title: KINDS.includes(kind as RobotKind) ? `${kind} 3D bay` : "3D bay" };
}

export default async function LabPage({ params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  if (!KINDS.includes(kind as RobotKind)) notFound();
  return <LabsClient key={kind} kind={kind as RobotKind} />;
}
