import React, { useState } from 'react';
import { Icon } from './Icon';

interface ArtworkProps {
  src: string;
  alt: string;
  className?: string;
  fallbackIcon?: string;
}

export const Artwork: React.FC<ArtworkProps> = ({
  src,
  alt,
  className = '',
  fallbackIcon = 'music_note',
}) => {
  const [errored, setErrored] = useState(false);

  if (!src || errored) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-gradient-to-br from-primary-container via-surface-container-high to-surface text-on-primary-container ${className}`}
      >
        <Icon name={fallbackIcon} className="text-headline-md opacity-80" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setErrored(true)}
      className={className}
    />
  );
};
