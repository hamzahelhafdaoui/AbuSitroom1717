import { createFileRoute } from "@tanstack/react-router";
import { Workspace } from "@/components/workspace";

export const Route = createFileRoute("/sitroom")({ component: Sitroom });

function Sitroom() {
  return <Workspace />;
}
