import React, { useId } from 'react';

const PHOTO = 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&w=2400&q=75';

// Outline of the Eiffel Tower in the photo, in the photo's own 1500 x 996 coordinates.
const TOWER =
  '953,72 958,72 960,105 972,128 977,150 973,175 971,205 977,300 986,400 1001,500 1016,506 1014,522 1010,530 1035,625 1050,637 1073,640 1073,690 835,690 848,645 868,637 893,530 897,506 912,500 924,400 933,300 938,205 936,175 933,150 940,128 950,105';

/**
 * The tower stands in front of the word, on the white of the page. The photo is turned black and white
 * and multiplied, which makes its pale sky disappear. Being one SVG, it all scales together.
 */
export default function HeroScene({ className }) {
  const id = useId();
  return (
    <svg viewBox="672 64 564 626" preserveAspectRatio="xMidYMax meet" aria-hidden="true" className={className}>
      <defs>
        <clipPath id={`${id}tower`}><polygon points={TOWER} /></clipPath>
        <filter id={`${id}ink`} colorInterpolationFilters="sRGB">
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            {['R', 'G', 'B'].map((channel) => {
              const Channel = `feFunc${channel}`;
              return <Channel key={channel} type="linear" slope="2.1" intercept="-0.12" />;
            })}
          </feComponentTransfer>
        </filter>
      </defs>
      <rect x="672" y="64" width="564" height="626" fill="#fff" />
      <text x="954" y="400" textAnchor="middle" textLength="552" lengthAdjust="spacingAndGlyphs" fontSize="146" fontWeight="900" className="fill-orange">
        ABROAD
      </text>
      <g clipPath={`url(#${id}tower)`} style={{ mixBlendMode: 'multiply' }}>
        <image href={PHOTO} width="1500" height="996" preserveAspectRatio="none" filter={`url(#${id}ink)`} />
      </g>
    </svg>
  );
}
