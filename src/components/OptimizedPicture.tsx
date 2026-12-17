import React from 'react';

export function toWebpPath(src: string): string | null {
  if (!src) return null;
  if (src.endsWith('.webp')) return src;
  if (/^https?:\/\//i.test(src)) return null;
  if (/\.(png|jpe?g)$/i.test(src)) {
    return src.replace(/\.(png|jpe?g)$/i, '.webp');
  }
  return null;
}

interface OptimizedPictureProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  webpSrcSet?: string;
  sizes?: string;
  pictureClassName?: string;
}

export function OptimizedPicture({
  src,
  webpSrcSet,
  sizes,
  pictureClassName = 'contents',
  loading = 'lazy',
  decoding = 'async',
  ...imgProps
}: OptimizedPictureProps) {
  const webpSrc = webpSrcSet ? undefined : toWebpPath(src);

  return (
    <picture className={pictureClassName}>
      {(webpSrcSet || webpSrc) && (
        <source type="image/webp" srcSet={webpSrcSet ?? webpSrc ?? undefined} sizes={sizes} />
      )}
      <img src={src} loading={loading} decoding={decoding} {...imgProps} />
    </picture>
  );
}
