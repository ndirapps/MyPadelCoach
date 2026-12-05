// A match video on its way to the server, with the server's resumable multipart protocol: the server names the
// part size, parts are recorded server-side, so an interrupted upload continues when the same file is chosen
// again. Sending the parts (retries, progress, cancelling, phone or browser) is core/upload's UploadService.
import { deviceStore, uploads } from '@/core/services';
import type { Canceller } from '@/core/upload';
import { coachApi, type Mode } from '@/features/coach';
import type { PickedVideo } from '@/core/media/videos';
import { ApiError } from '@/core/http/ApiError';

const KEY = 'vibora.uploads';

// ---- unfinished uploads remembered on this device (a handful: the store is small) ----
type Pending = Record<string, { videoId: string; at: number }>;
// the library hands out a new temporary name on every pick, so the file is recognised by its length and duration
const fingerprint = (v: PickedVideo) => `${v.size}:${v.duration === null ? v.name : Math.round(v.duration * 10)}`;
async function loadPending(): Promise<Pending> { try { return JSON.parse((await deviceStore.get(KEY)) || '{}') as Pending; } catch { return {}; } }
async function savePending(p: Pending) {
  const keep = Object.entries(p).sort((a, b) => b[1].at - a[1].at).slice(0, 6);
  await deviceStore.set(KEY, keep.length ? JSON.stringify(Object.fromEntries(keep)) : null);
}
async function forget(v: PickedVideo) { const p = await loadPending(); delete p[fingerprint(v)]; await savePending(p); }
/** Video id of an unfinished upload of this file, if this device remembers one. */
export async function pendingUploadFor(v: PickedVideo): Promise<string | null> { return (await loadPending())[fingerprint(v)]?.videoId ?? null; }

// ---- the parts ----
/** Sends parts `1..total` of the file to `${base}/parts/<n>`, skipping `done`. Rejects with Cancelled or ApiError. */
export function putParts(v: PickedVideo, base: string, partSize: number, done: Set<number>, onSent: (bytes: number) => void, c: Canceller): Promise<void> {
  return uploads.putParts(base, { uri: v.uri, size: v.size, blob: v.blob }, partSize, { done, onSent, cancel: c });
}

export interface UploadProgress { sentBytes: number; totalBytes: number; resumed: boolean }
export interface UploadOptions { mode: Mode; focus: string[]; level: string; onProgress: (p: UploadProgress) => void; cancel: Canceller }

/** Uploads (or continues uploading) a match video for analysis. Resolves with the video id. Rejects with Cancelled or ApiError. */
export async function uploadVideo(v: PickedVideo, o: UploadOptions): Promise<string> {
  const fp = fingerprint(v);
  const pending = await loadPending();
  let videoId: string | null = pending[fp]?.videoId ?? null;
  let partSize = 0;
  let done = new Set<number>();
  let resumed = false;
  if (videoId) {
    try {
      const st = await coachApi.uploadState(videoId);
      if (st.status === 'uploading' && st.size === v.size) { partSize = st.partSize; done = new Set(st.uploadedParts); resumed = done.size > 0; }
      else if (st.status !== 'uploading') { await forget(v); return videoId; } // completed earlier
      else videoId = null;
    } catch (e) {
      if (e instanceof ApiError && e.status === 0) throw e;
      videoId = null; // deleted, or it belongs to another account: start over
    }
  }
  if (!videoId) {
    const ext = v.name.toLowerCase().split('.').pop();
    const created = await coachApi.createVideo({ filename: v.name, size: v.size, contentType: v.type || (ext === 'mov' ? 'video/quicktime' : 'video/mp4'), mode: o.mode, focus: o.focus, level: o.level });
    videoId = created.videoId;
    partSize = created.partSize;
    pending[fp] = { videoId, at: Date.now() };
    await savePending(pending);
  }
  await putParts(v, `/api/videos/${videoId}`, partSize, done, (sentBytes) => o.onProgress({ sentBytes, totalBytes: v.size, resumed }), o.cancel);
  await coachApi.completeUpload(videoId);
  await forget(v);
  return videoId;
}
