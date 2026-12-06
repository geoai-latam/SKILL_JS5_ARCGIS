// snippet-worker.ts — an ES module custom worker with workers.open() (SDK 5.2). Smoke-tested.
// esriConfig.workers (AMD loader config) is deprecated in 5.2; isESM: true is the replacement until
// 6.0 makes ESM the default. The worker file (served next to the app):
//   export function getMaxNumber(numbers) { return Math.max(...numbers); }
import * as workers from "@arcgis/core/core/workers.js";

export async function maxInWorker(workerUrl: string, numbers: number[]): Promise<number> {
  const connection = await workers.open(workerUrl, { isESM: true });
  try {
    return (await connection.invoke("getMaxNumber", numbers)) as number;
  } finally {
    connection.close();
  }
}
