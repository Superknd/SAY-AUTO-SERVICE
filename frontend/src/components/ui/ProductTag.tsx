import React from 'react';
import { TagName } from '../../types';
import { tags } from '../../data/tags';

interface ProductTagProps {
  name: TagName;
  size?: 'sm' | 'md';
}

export function ProductTag({ name, size = 'sm' }: ProductTagProps) {
  const tag = tags[name];
  if (!tag) return null;

  const sizeClasses = size === 'sm'
    ? 'text-xs px-2 py-0.5'
    : 'text-sm px-3 py-1';

  return (
    <span
      className={`inline-block font-semibold rounded-full ${sizeClasses}`}
      style={{ backgroundColor: tag.bgColor, color: tag.textColor }}
    >
      {tag.name}
    </span>
  );
}
