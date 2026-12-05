// A video from the phone as a new source of the member's highlight reel: the same multipart upload as every other
// video (core/upload), sent to the reel's own upload.
import { uploads } from '@/core/services';
import type { PickedVideo } from '@/core/media/videos';
import { Cancelled, type Canceller } from '@/core/upload';
import { reelsApi } from '@/features/reels';

export const REEL_MAX_BYTES = 300 * 1024 ** 2;

/**
 * Uploads a video from the phone as a source of the member's highlight reel. Resolves with the source id.
 * Rejects with Cancelled or ApiError; an upload that did not finish is removed from the draft (when the server can be reached).
 */
export async function uploadReelSource(v: PickedVideo, o: { onProgress: (sentBytes: number, totalBytes: number) => void; cancel: Canceller }): Promise<string> {
  const ext = v.name.toLowerCase().split('.').pop();
  const made = await reelsApi.reelUploadStart(v.name, v.size, v.type || (ext === 'mov' ? 'video/quicktime' : 'video/mp4'));
  try {
    await uploads.putParts(`/api/reel/sources/${made.id}`, { uri: v.uri, size: v.size, blob: v.blob }, made.partSize, { onSent: (sent) => o.onProgress(sent, v.size), cancel: o.cancel });
    if (o.cancel.cancelled) throw new Cancelled();
    await reelsApi.reelUploadComplete(made.id);
  } catch (e) {
    await reelsApi.reelRemoveSource(made.id).catch(() => undefined);
    throw e;
  }
  return made.id;
}
