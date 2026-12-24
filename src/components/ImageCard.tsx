import { useState } from 'react';
import { Briefcase } from 'lucide-react';
import { APP_IMAGES } from '../types';

interface ImageCardProps {
  imageKey?: string;
  src?: string;
  alt: string;
  className?: string;
  imgClassName?: string;
}

export function resolveImageSrc(imageKey?: string, src?: string): string | undefined {
  if (src) return src;
  switch (imageKey) {
    case 'hero':
      return APP_IMAGES.hero;
    case 'healthcare':
      return APP_IMAGES.healthcare;
    case 'hospitality':
      return APP_IMAGES.hospitality;
    case 'logistics':
      return APP_IMAGES.logistics;
    case 'technology':
      return APP_IMAGES.technology;
    case 'visa':
      return APP_IMAGES.visa;
    default:
      return undefined;
  }
}

export function SafeImage({ imageKey, src, alt, className = '', imgClassName = 'w-full h-full object-cover' }: ImageCardProps) {
  const [failed, setFailed] = useState(false);
  const resolved = resolveImageSrc(imageKey, src);

  if (!resolved || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F1DCE8] via-[#EBE2E2] to-[#DDE0F2] text-[#A94F68] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Briefcase className="w-8 h-8 opacity-70" />
      </div>
    );
  }

  return (
    <div className={`overflow-hidden ${className}`}>
      <img
        src={resolved}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={imgClassName}
      />
    </div>
  );
}
