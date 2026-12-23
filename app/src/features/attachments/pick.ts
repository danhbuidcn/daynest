import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

import { CameraPermissionError, FULL_QUALITY, FULL_SIDE, THUMB_QUALITY, THUMB_SIDE, fitSide } from '@/lib/attachments';

export type CompressedPhoto = {
  uri: string;
  thumbUri: string;
  width: number;
  height: number;
};

async function resize(uri: string, w: number, h: number, max: number, quality: number) {
  const size = fitSide(w, h, max);
  return ImageManipulator.manipulateAsync(uri, size ? [{ resize: size }] : [], {
    compress: quality,
    format: ImageManipulator.SaveFormat.JPEG,
  });
}

// Full photo: long side ≤ 1280 px at quality 0.7; thumbnail: long side ≤ 256 px.
export async function compress(uri: string, width: number, height: number): Promise<CompressedPhoto> {
  const full = await resize(uri, width, height, FULL_SIDE, FULL_QUALITY);
  const thumb = await resize(full.uri, full.width, full.height, THUMB_SIDE, THUMB_QUALITY);
  return { uri: full.uri, thumbUri: thumb.uri, width: full.width, height: full.height };
}

type Asset = { uri: string; width: number; height: number };

// System photo picker: no permission needed.
export async function pickFromLibrary(limit: number): Promise<CompressedPhoto[]> {
  if (limit <= 0) return [];
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: limit > 1,
    selectionLimit: limit,
    quality: 1,
  });
  if (result.canceled) return [];
  return Promise.all(result.assets.slice(0, limit).map((a: Asset) => compress(a.uri, a.width, a.height)));
}

export async function cameraPermission(): Promise<'granted' | 'ask' | 'blocked'> {
  const p = await ImagePicker.getCameraPermissionsAsync();
  if (p.granted) return 'granted';
  return p.canAskAgain ? 'ask' : 'blocked';
}

// Throws CameraPermissionError when the user refuses; the UI then shows PermissionDialog.
export async function takePhoto(): Promise<CompressedPhoto | null> {
  const p = await ImagePicker.requestCameraPermissionsAsync();
  if (!p.granted) throw new CameraPermissionError();
  const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 1 });
  if (result.canceled || !result.assets[0]) return null;
  const a = result.assets[0];
  return compress(a.uri, a.width, a.height);
}
