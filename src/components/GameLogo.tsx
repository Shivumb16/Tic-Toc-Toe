import { useState } from 'react';

interface GameLogoProps {
  size?: number;
  className?: string;
}

const LOGO_SRC =
  '/assets/aistudio/b635b20669fa730c789da574ad6563a67016a54f3a046bf5c1954f4c51ccebec_83903b07.png';

export function GameLogo({ size = 40, className = '' }: GameLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative shrink-0 overflow-hidden rounded-xl border-2 border-[#C6A15B] bg-[#F8F6F0] shadow-md ${className}`}
    >
      {!imgFailed ? (
        <img
          src={LOGO_SRC}
          alt="NAMM GAME logo"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-top"
        />
      ) : (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className="h-full w-full bg-[#172B4D]"
        >
          <path
            d="M16 16L48 48M48 16L16 48"
            stroke="#C6A15B"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx="32" cy="32" r="10" stroke="#FFFFFF" strokeWidth="4" />
        </svg>
      )}
    </div>
  );
}
