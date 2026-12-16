import { useEffect, useState } from 'react';
import { MediaAsset } from '../types/site';
import { getMediaBlob } from '../utils/mediaStore';

export function useMediaUrl(asset: MediaAsset | null | undefined): string | null {
  const [url, setUrl] = useState<string | null>(() => {
    if (!asset) return null;
    if (asset.source === 'default') return asset.value || null;
    return null;
  });

  useEffect(() => {
    if (!asset) {
      setUrl(null);
      return;
    }
    if (asset.source === 'default') {
      setUrl(asset.value || null);
      return;
    }

    let revoked = false;
    let objectUrl: string | null = null;

    getMediaBlob(asset.value)
      .then((blob) => {
        if (revoked) return;
        if (blob) {
          objectUrl = URL.createObjectURL(blob);
          setUrl(objectUrl);
        } else {
          setUrl(null);
        }
      })
      .catch(() => {
        if (!revoked) setUrl(null);
      });

    return () => {
      revoked = true;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [asset?.source, asset?.value]);

  return url;
}

export function useBlobUrl(blobKey: string | null | undefined): {
  url: string | null;
  loading: boolean;
} {
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!blobKey) {
      setUrl(null);
      setLoading(false);
      return;
    }

    let revoked = false;
    let objectUrl: string | null = null;
    setLoading(true);

    getMediaBlob(blobKey)
      .then((blob) => {
        if (revoked) return;
        if (blob) {
          objectUrl = URL.createObjectURL(blob);
          setUrl(objectUrl);
        } else {
          setUrl(null);
        }
      })
      .catch(() => {
        if (!revoked) setUrl(null);
      })
      .finally(() => {
        if (!revoked) setLoading(false);
      });

    return () => {
      revoked = true;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [blobKey]);

  return { url, loading };
}
