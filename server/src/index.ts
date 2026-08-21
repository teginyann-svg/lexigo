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
import { childRoutes } from "./routes/child";
import { progressRoutes } from "./routes/progress";
import { fuseeProgressRoutes } from "./routes/fuseeProgress";
import { fabriqueProgressRoutes } from "./routes/fabriqueProgress";
import { billingRoutes } from "./routes/billing";
import { stripeWebhookRoutes } from "./routes/stripeWebhook";
import { conjugationRoutes } from "./routes/conjugation";
import { dictationTtsRoutes } from "./routes/dictationTts";
import { listStoreMode } from "./store/listStore";
import { initLexigoListsDbCapabilities, listTracksColumnEnabled } from "./store/lexigoListsDbCapabilities";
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
await app.register(billingRoutes);
await app.register(stripeWebhookRoutes);
await app.register(childRoutes);
await app.register(progressRoutes);
await app.register(fuseeProgressRoutes);
await app.register(fabriqueProgressRoutes);
await app.register(conjugationRoutes);
await app.register(dictationTtsRoutes);

const host = process.env.HOST ?? "127.0.0.1";
const port = Number(process.env.PORT ?? "3001");

const storeMode = listStoreMode();
app.log.info({ storeMode }, "List store backend");

if (storeMode === "supabase") {
  await initLexigoListsDbCapabilities();
  if (!listTracksColumnEnabled()) {
    app.log.warn(
      "lexigo_lists.tracks absent — filières VG1/VG2/VP liste non persistées en base. " +
        "Exécute supabase/migrations/004_list_tracks.sql (npm run migrate:004-tracks).",
    );
  }
}

await app.listen({ host, port });
