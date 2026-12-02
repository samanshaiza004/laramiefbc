import { rmSync } from "node:fs";

// Start every design run from an empty folder, so the report never mixes in stale pages.
export default function globalSetup() {
  rmSync("design-screenshots", { recursive: true, force: true });
}
