import { runWorker } from "./worker.ts";

runWorker().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
