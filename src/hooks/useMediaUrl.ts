import { MediaAsset } from '../types/site';
import { isSafeMediaUrl } from '../utils/storageHelper';

export function useMediaUrl(asset: MediaAsset | null | undefined): string | null {
  if (!asset || !asset.value) return null;
  return isSafeMediaUrl(asset.value) ? asset.value : null;
}
