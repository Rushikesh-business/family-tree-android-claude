import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

export const isNative = Capacitor.isNativePlatform();

/** Writes a file to the app cache and opens the Android share sheet. */
export async function shareFile(name: string, data: string, isText = false): Promise<boolean> {
  try {
    const { uri } = await Filesystem.writeFile({
      path: name,
      data: isText ? data : data.slice(data.indexOf(',') + 1),
      directory: Directory.Cache,
      ...(isText ? { encoding: Encoding.UTF8 } : {}),
    });
    await Share.share({ title: name, files: [uri] });
    return true;
  } catch {
    return false; // cancelled or failed
  }
}
