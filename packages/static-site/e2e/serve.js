// Serves the built static site for the e2e tests (see ../README.md).
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { startServer } from "../scripts/static-server.js";

const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "build");
const port = Number(process.env.E2E_PORT ?? 4173);
const server = await startServer({ dir, basePath: "/", mapData: true, port });
console.log(`serving ${dir} on http://127.0.0.1:${server.port}/`);
