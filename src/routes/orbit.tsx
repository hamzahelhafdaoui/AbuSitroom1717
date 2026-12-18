import { createFileRoute } from "@tanstack/react-router";
import { OrbitStudio } from "@/components/orbit-studio";

/** Lean find → scan → guess workbench kept alongside the sitroom. */
export const Route = createFileRoute("/orbit")({ component: OrbitPage });

function OrbitPage() {
  return <OrbitStudio />;
}
