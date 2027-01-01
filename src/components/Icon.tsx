import React from 'react';

interface IconProps {
  name: string;
  filled?: boolean;
  className?: string;
  'aria-hidden'?: boolean;
}

export const Icon: React.FC<IconProps> = ({
  name,
  filled = false,
  className = '',
  'aria-hidden': ariaHidden = true,
}) => (
  <span
    aria-hidden={ariaHidden}
    className={`material-symbols-outlined select-none ${filled ? 'icon-filled' : ''} ${className}`}
  >
    {name}
  </span>
);
