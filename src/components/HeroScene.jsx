import React, { useId } from 'react';

const PHOTO = 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&w=1800&q=75';

// Outline of the Eiffel Tower in the photo, in the photo's own 1500 x 996 coordinates.
const TOWER =
  '953,72 958,72 960,105 972,128 977,150 973,175 971,205 977,300 986,400 1001,500 1016,506 1014,522 1010,530 1035,625 1050,637 1073,640 1073,690 835,720 848,645 868,637 893,530 897,506 912,500 924,400 933,300 938,205 936,175 933,150 940,128 950,105';

/**
 * The word sits between two copies of the photo: the whole scene behind it, and only the tower
 * in front. Being one SVG, everything scales together, so the overlap lines up at every size.
 */
export default function HeroScene({ viewBox, align = 'xMidYMid', textX, textY, fontSize, className }) {
  const id = useId();
  return (
    <svg viewBox={viewBox} preserveAspectRatio={`${align} slice`} aria-hidden="true" className={className}>
      <defs>
        <clipPath id={`${id}tower`}><polygon points={TOWER} /></clipPath>
        <linearGradient id={`${id}fade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.45" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id={`${id}shade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.35" stopColor="#243352" stopOpacity="0" />
          <stop offset="0.75" stopColor="#243352" stopOpacity="0.8" />
          <stop offset="1" stopColor="#1a2640" stopOpacity="0.92" />
        </linearGradient>
      </defs>
      <image href={PHOTO} width="1500" height="996" preserveAspectRatio="none" />
      <rect width="1500" height="996" fill={`url(#${id}shade)`} />
      <text x={textX} y={textY} fontSize={fontSize} fontWeight="900" letterSpacing="-0.02em" fill={`url(#${id}fade)`}>
        ABROAD
      </text>
      <g clipPath={`url(#${id}tower)`}>
        <image href={PHOTO} width="1500" height="996" preserveAspectRatio="none" />
        <rect width="1500" height="996" fill={`url(#${id}shade)`} />
      </g>
    </svg>
  );
}
