// snippet-version-check.ts — fail fast when the SDK that loaded is not the one the code was written for.
import { fullVersion } from "@arcgis/core/kernel.js";

export function assertSdk(expectedMajorMinor: string): string {
  const [major, minor] = fullVersion.split(".");
  if (`${major}.${minor}` !== expectedMajorMinor) {
    throw new Error(`Written for SDK ${expectedMajorMinor}, running ${fullVersion}`);
  }
  return fullVersion; // "5.2.12" measured
}
