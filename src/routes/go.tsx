import { createFileRoute } from "@tanstack/react-router";
import { MobileFindApp } from "@/components/mobile-find-app";

export const Route = createFileRoute("/go")({
  head: () => ({
    meta: [
      { title: "AHSR Find — mobile pad hunt" },
      {
        name: "description",
        content:
          "Phone-first OSINT find: paste a claim, pin the place, open Copernicus and work a pad checklist. You write the post.",
      },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "theme-color", content: "#07090b" },
    ],
  }),
  component: GoPage,
});

function GoPage() {
  return <MobileFindApp />;
}
