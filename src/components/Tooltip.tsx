import React, { useState, useRef, useEffect } from 'react';
import { HelpOutlineIcon } from './Icons';

interface InfoTooltipProps {
  text: string;
  light?: boolean;
  align?: 'left' | 'center' | 'right';
}

export const InfoTooltip: React.FC<InfoTooltipProps> = ({
  text,
  light = false,
  align = 'center',
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [open]);

  const alignClass =
    align === 'left'
      ? 'left-0'
      : align === 'right'
        ? 'right-0'
        : 'left-1/2 -translate-x-1/2';

  return (
    <span
      ref={containerRef}
      className="relative inline-flex items-center align-middle ml-1.5"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        aria-label={text}
        className={`inline-flex items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1a73e8] transition-opacity ${
          light
            ? 'text-[#e8eaed] hover:text-white opacity-90 hover:opacity-100'
            : 'text-[#5f6368] hover:text-[#202124]'
        }`}
      >
        <HelpOutlineIcon className="w-[16px] h-[16px]" />
      </button>

      {open && (
        <div
          role="tooltip"
          className={`absolute bottom-full mb-2 z-50 w-[236px] sm:w-[264px] rounded bg-[#3c4043] px-3 py-2.5 text-[12px] leading-[1.45] text-white shadow-lg pointer-events-none ${alignClass}`}
        >
          {text}
        </div>
      )}
    </span>
  );
};
