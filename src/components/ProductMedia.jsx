import React from 'react';
import { Play } from 'lucide-react';

// Shared rendering for product gallery media: photos and videos.
// A video shows native controls in the main/lightbox view and a
// play badge in thumbnails. Poster = first photo in the gallery.

export const isVideoMedia = (item) => item?.mediaType === 'video'
  || String(item?.contentType || '').startsWith('video/')
  || /\.(mp4|webm|mov)(\?|#|$)/i.test(String(item?.url || ''));

export const firstPhotoUrl = (gallery) => (gallery || [])
  .find((item) => item && !isVideoMedia(item))?.url;

export function GalleryMainMedia({ item, poster, alt, className, style }) {
  if (!item) return null;
  if (isVideoMedia(item)) {
    return (
      <video
        key={item.url}
        src={item.url}
        poster={poster || undefined}
        controls
        playsInline
        preload="metadata"
        className={className}
        style={{ backgroundColor: '#000', ...style }}
        onClick={(e) => e.stopPropagation()}
      />
    );
  }
  return <img src={item.url} alt={alt || item.label || ''} className={className} style={style} />;
}

export function MediaThumb({ item, poster, alt, fill = false }) {
  const imgStyle = fill
    ? { width: '100%', height: '100%', objectFit: 'cover', display: 'block' }
    : undefined;
  if (isVideoMedia(item)) {
    return (
      <span style={{ position: 'relative', display: 'block', width: '100%', height: '100%' }}>
        {poster
          ? <img src={poster} alt={alt || 'Product video'} style={imgStyle} />
          : (
            <video
              src={item.url}
              muted
              playsInline
              preload="metadata"
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          )}
        <span
          aria-hidden="true"
          style={{
            position: 'absolute', inset: 0, display: 'flex',
            alignItems: 'center', justifyContent: 'center',
            backgroundColor: 'rgba(15, 23, 42, 0.35)', color: '#fff',
          }}
        >
          <Play size={20} fill="currentColor" />
        </span>
      </span>
    );
  }
  return <img src={item.url} alt={alt || item.label || ''} style={imgStyle} />;
}
