// Choosing a video on the device: from the library or the camera, as the original file (not a re-encoded copy).
// Used by every feature that uploads video.
import { Platform } from 'react-native';
import { File } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';

const web = Platform.OS === 'web';
/** The largest video the server accepts. */
export const MAX_BYTES = 8 * 1024 ** 3;

export interface PickedVideo { uri: string; name: string; size: number; type: string; duration: number | null; blob?: Blob }
export type FileProblem = 'type' | 'size' | 'empty';

/** Opens the library or the camera for one video. null: the member backed out. Throws Error('permission') when the camera was refused. */
export async function pickVideo(from: 'camera' | 'library'): Promise<PickedVideo | null> {
  if (from === 'camera') {
    const p = await ImagePicker.requestCameraPermissionsAsync();
    if (!p.granted) throw new Error('permission');
  }
  // the original file is wanted, not a re-encoded copy: no editing, passthrough export on iOS
  const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['videos'], allowsMultipleSelection: false, allowsEditing: false, quality: 1, videoExportPreset: ImagePicker.VideoExportPreset.Passthrough };
  const r = from === 'camera' ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
  if (r.canceled || !r.assets?.[0]) return null;
  const a = r.assets[0];
  const blob = web ? (a.file as Blob | undefined) : undefined;
  const fromUri = decodeURIComponent(a.uri.split(/[?#]/)[0].split('/').pop() ?? '');
  const name = a.fileName || (blob as { name?: string } | undefined)?.name || (/\.\w{2,4}$/.test(fromUri) ? fromUri : 'video.mp4');
  let size = blob?.size ?? a.fileSize ?? 0;
  if (!size && !web) { try { size = new File(a.uri).size ?? 0; } catch { size = 0; } }
  return { uri: a.uri, name, size, type: blob?.type || a.mimeType || '', duration: a.duration ? a.duration / 1000 : null, blob };
}

export function validateVideo(v: PickedVideo, maxBytes = MAX_BYTES): FileProblem | null {
  const ext = v.name.toLowerCase().split('.').pop() ?? '';
  if (!['mp4', 'mov', 'm4v'].includes(ext) && !['video/mp4', 'video/quicktime', 'video/x-m4v'].includes(v.type)) return 'type';
  if (v.size === 0) return 'empty';
  if (v.size > maxBytes) return 'size';
  return null;
}
