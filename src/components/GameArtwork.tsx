import {useEffect, useState} from 'react';
import {Gamepad2} from 'lucide-react';

interface GameArtworkProps {
  src: string;
  fallbackSrc: string;
  alt: string;
  title: string;
  platform: string;
  className?: string;
}

export function GameArtwork({
  src,
  fallbackSrc,
  alt,
  title,
  platform,
  className = '',
}: GameArtworkProps) {
  const [currentSrc, setCurrentSrc] = useState(src);
  const [failedAll, setFailedAll] = useState(false);

  useEffect(() => {
    setCurrentSrc(src);
    setFailedAll(false);
  }, [src, fallbackSrc]);

  const handleError = () => {
    if (currentSrc !== fallbackSrc && fallbackSrc) {
      setCurrentSrc(fallbackSrc);
    } else {
      setFailedAll(true);
    }
  };

  if (failedAll) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#151922] px-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Gamepad2 className="mb-2 h-8 w-8 text-emerald-400/80" aria-hidden="true" />
        <p className="text-xs font-medium text-[#9BA3B0]">{platform}</p>
        <p className="mt-1 line-clamp-2 text-sm font-semibold text-[#F3F5F8]">{title}</p>
      </div>
    );
  }

  return (
    <img
      src={currentSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={handleError}
      loading="lazy"
      className={className}
    />
  );
}
