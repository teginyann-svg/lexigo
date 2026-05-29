import type { FastifyInstance } from "fastify";
import type { MultipartFile } from "@fastify/multipart";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
// pdf-parse is CommonJS; import via require for ESM runtime
// eslint-disable-next-line @typescript-eslint/no-var-requires
const pdfParseModule = require("pdf-parse") as unknown;

async function parsePdfText(dataBuffer: Buffer): Promise<{ text: string; numpages?: number }> {
  // `pdf-parse` has multiple export shapes across versions.
  // - Some versions export a function returning { text, numpages }.
  // - Newer versions export a `PDFParse` class with `load()` + `getText()`.
  const maybeFn =
    (typeof (pdfParseModule as any)?.default === "function" ? (pdfParseModule as any).default : undefined) ??
    (typeof pdfParseModule === "function" ? (pdfParseModule as any) : undefined);

  if (typeof maybeFn === "function") {
    const parsed = (await maybeFn(dataBuffer)) as { text?: string; numpages?: number };
    return { text: parsed.text ?? "", numpages: parsed.numpages };
  }

  const PDFParse = (pdfParseModule as any)?.PDFParse as
    | undefined
    | (new (opts: { verbosity?: number; max?: number; data?: Buffer }) => {
        load: () => Promise<void>;
        getText: () => Promise<{ text?: string; pages?: unknown[]; total?: number }>;
        getInfo?: () => Promise<{ numpages?: number }>;
      });

  if (PDFParse) {
    // PDF.js expects a `data` option (Buffer/Uint8Array) when parsing in-memory PDFs.
    const parser = new PDFParse({ verbosity: 0, data: dataBuffer });
    await parser.load();
    const textResult = await parser.getText();
    const info = (await parser.getInfo?.()) ?? undefined;
    return { text: textResult?.text ?? "", numpages: info?.numpages };
  }

  throw new Error("pdf-parse: unsupported module export shape");
}

export async function pdfExtractRoutes(app: FastifyInstance) {
  app.post("/api/pdf/extract", async (req, reply) => {
    const mp = (await req.file?.()) as MultipartFile | undefined;
    if (!mp) return reply.code(400).send({ error: "MISSING_FILE" });
    if (mp.mimetype !== "application/pdf" && !mp.filename?.toLowerCase().endsWith(".pdf")) {
      return reply.code(400).send({ error: "NOT_A_PDF", mimetype: mp.mimetype });
    }

    const buf = await mp.toBuffer();
    const parsed = await parsePdfText(buf);
    const text = (parsed.text ?? "").trim();

    if (!text) {
      // Common case: scanned PDF without an embedded text layer.
      return reply.code(422).send({ error: "PDF_NO_TEXT_LAYER" });
    }

    return {
      pages: parsed.numpages ?? undefined,
      text,
    };
  });
}

