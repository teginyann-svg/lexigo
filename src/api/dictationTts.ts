import {
  DEFAULT_EDGE_DICTATION_VOICE_ID,
  type EdgeDictationVoice,
} from "../dictation/edgeVoices";

export type DictationTtsSpeakOpts = {
  text: string;
  voice?: string;
  rate?: number;
  signal?: AbortSignal;
};

export async function fetchDictationEdgeVoices(): Promise<EdgeDictationVoice[]> {
  const res = await fetch("/api/dictation/voices");
  if (!res.ok) {
    throw new Error(`Voix Edge indisponibles (${res.status})`);
  }
  const data = (await res.json()) as { voices?: EdgeDictationVoice[] };
  return Array.isArray(data.voices) ? data.voices : [];
}

/** Fetch Microsoft Edge neural MP3 for one utterance. */
export async function fetchDictationEdgeTtsMp3(
  opts: DictationTtsSpeakOpts,
): Promise<Blob> {
  const res = await fetch("/api/dictation/tts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text: opts.text,
      voice: opts.voice || DEFAULT_EDGE_DICTATION_VOICE_ID,
      rate: opts.rate,
    }),
    signal: opts.signal,
  });
  if (!res.ok) {
    let message = `Lecture impossible (${res.status})`;
    try {
      const data = (await res.json()) as { message?: string };
      if (data.message) message = data.message;
    } catch {
      /* ignore */
    }
    throw new Error(message);
  }
  return res.blob();
}

/** Play an MP3 blob; resolves when playback ends (or rejects on error/abort). */
export function playDictationMp3Blob(
  blob: Blob,
  opts?: {
    signal?: AbortSignal;
    onAudio?: (audio: HTMLAudioElement) => void;
  },
): Promise<void> {
  const url = URL.createObjectURL(blob);
  const audio = new Audio(url);
  opts?.onAudio?.(audio);

  return new Promise((resolve, reject) => {
    let settled = false;
    const cleanup = () => {
      audio.onended = null;
      audio.onerror = null;
      audio.onpause = null;
      URL.revokeObjectURL(url);
    };
    const finishOk = () => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve();
    };
    const finishErr = (err: Error) => {
      if (settled) return;
      settled = true;
      cleanup();
      try {
        audio.pause();
      } catch {
        /* ignore */
      }
      reject(err);
    };

    const onAbort = () => {
      try {
        audio.pause();
      } catch {
        /* ignore */
      }
      finishErr(new DOMException("Aborted", "AbortError"));
    };

    if (opts?.signal?.aborted) {
      onAbort();
      return;
    }
    opts?.signal?.addEventListener("abort", onAbort, { once: true });

    audio.onended = () => finishOk();
    audio.onerror = () => finishErr(new Error("Lecture audio interrompue"));
    void audio.play().catch((err) => {
      finishErr(err instanceof Error ? err : new Error(String(err)));
    });
  });
}
