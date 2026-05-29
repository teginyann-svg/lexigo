import Fastify from "fastify";
import cors from "@fastify/cors";
import multipart from "@fastify/multipart";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { listsRoutes } from "./routes/lists";
import { playListsRoutes } from "./routes/playLists";
import { pdfExtractRoutes } from "./routes/pdfExtract";
import { exportDesktopRoutes } from "./routes/exportDesktop";
import { meRoutes } from "./routes/me";
import { listStoreMode } from "./store/listStore";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, "../../.env"), override: true });

const app = Fastify({ logger: true });

app.get("/", async () => ({
  name: "lexilogo-api",
  ok: true,
  message: "Lexilogo API. Example: GET /api/lists",
}));

await app.register(cors, { origin: true });
await app.register(multipart);

await app.register(listsRoutes);
await app.register(playListsRoutes);
await app.register(pdfExtractRoutes);
await app.register(exportDesktopRoutes);
await app.register(meRoutes);

const host = process.env.HOST ?? "127.0.0.1";
const port = Number(process.env.PORT ?? "3001");

const storeMode = listStoreMode();
app.log.info({ storeMode }, "List store backend");

await app.listen({ host, port });
