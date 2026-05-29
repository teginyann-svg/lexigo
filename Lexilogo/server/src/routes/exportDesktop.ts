import type { FastifyInstance } from "fastify";
import { execFile } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

export async function exportDesktopRoutes(app: FastifyInstance) {
  app.post("/api/admin/export-desktop", async (_req, reply) => {
    if (process.env.LEXIGO_ENABLE_PROJECT_EXPORT !== "1") {
      return reply.code(403).send({ error: "EXPORT_DISABLED" });
    }

    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);
    const repoRoot = path.join(__dirname, "../../..");

    return await new Promise((resolve) => {
      execFile("npm", ["run", "-s", "export:desktop"], { cwd: repoRoot }, (err, stdout, stderr) => {
        if (err) {
          const msg = `${stderr || stdout || err.message || String(err)}`.trim();
          resolve(reply.code(500).send({ error: "EXPORT_FAILED", message: msg }));
          return;
        }
        resolve(reply.send({ ok: true }));
      });
    });
  });
}

