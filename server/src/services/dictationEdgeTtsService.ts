import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import { resolveEdgeDictationVoiceId } from "../../../src/dictation/edgeVoices";

const MAX_TEXT_CHARS = 2_500;

export function clampEdgeTtsRate(rate: number): number {
  if (!Number.isFinite(rate)) return 1.1;
  return Math.min(1.1, Math.max(0.6, rate));
}

export async function synthesizeEdgeDictationMp3(opts: {
  text: string;
  voice?: string;
  rate?: number;
}): Promise<Buffer> {
  const text = String(opts.text ?? "").trim();
  if (!text) {
    throw new Error("Texte vide");
  }
  if (text.length > MAX_TEXT_CHARS) {
    throw new Error(`Texte trop long (max ${MAX_TEXT_CHARS} caractères)`);
  }

  const voice = resolveEdgeDictationVoiceId(String(opts.voice ?? ""));
  const rate = clampEdgeTtsRate(Number(opts.rate));

  const tts = new MsEdgeTTS();
  await tts.setMetadata(
    voice,
    OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3,
  );
  const { audioStream } = await tts.toStream(text, { rate });
  const chunks: Buffer[] = [];
  for await (const chunk of audioStream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const buf = Buffer.concat(chunks);
  if (buf.length === 0) {
    throw new Error("Aucun audio généré");
  }
  return buf;
}
