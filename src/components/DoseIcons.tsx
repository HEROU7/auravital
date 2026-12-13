import React from 'react';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import { SupplementColor, SupplementForm } from '../types/models';

const COLOR_STOPS: Record<
  SupplementColor,
  { light: string; mid: string; dark: string; pairLight: string; pairDark: string }
> = {
  gold: {
    light: '#FCE48B',
    mid: '#E2B23B',
    dark: '#9E6E14',
    pairLight: '#FDE89D',
    pairDark: '#C99322',
  },
  sage: {
    light: '#C8E4D3',
    mid: '#6DAA89',
    dark: '#356F52',
    pairLight: '#C5E3D1',
    pairDark: '#4D8E6D',
  },
  white: {
    light: '#FFFFFF',
    mid: '#EAEEF0',
    dark: '#C5CDD2',
    pairLight: '#FFFFFF',
    pairDark: '#D2D9DD',
  },
  amber: {
    light: '#E7C896',
    mid: '#C48E48',
    dark: '#7D511E',
    pairLight: '#E8CC9E',
    pairDark: '#8D5B22',
  },
};

export function DoseIcon3D({
  form,
  color,
  size = 36,
}: {
  form: SupplementForm;
  color: SupplementColor;
  size?: number;
}) {
  const palette = COLOR_STOPS[color] ?? COLOR_STOPS.gold;
  const uid = `${form}-${color}`;

  if (form === 'tablet') {
    return (
      <Svg width={size} height={size} viewBox="0 0 40 40">
        <Defs>
          <RadialGradient id={`tab-${uid}`} cx="35%" cy="30%" r="70%">
            <Stop offset="0%" stopColor={palette.light} />
            <Stop offset="65%" stopColor={palette.mid} />
            <Stop offset="100%" stopColor={palette.dark} />
          </RadialGradient>
        </Defs>
        <Circle cx="20" cy="21" r="12.5" fill="rgba(0,0,0,0.10)" />
        <Circle cx="20" cy="20" r="12.5" fill={`url(#tab-${uid})`} />
        <Line
          x1="11.5"
          y1="24.5"
          x2="28.5"
          y2="15.5"
          stroke="rgba(90,100,106,0.45)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <Ellipse
          cx="16"
          cy="14"
          rx="5"
          ry="2.2"
          rotation={-25}
          origin="16, 14"
          fill="#FFFFFF"
          opacity={0.78}
        />
      </Svg>
    );
  }

  if (form === 'dropper') {
    return (
      <Svg width={size} height={size} viewBox="0 0 40 40">
        <Defs>
          <LinearGradient id={`drop-${uid}`} x1="20%" y1="0%" x2="80%" y2="100%">
            <Stop offset="0%" stopColor={palette.light} />
            <Stop offset="55%" stopColor={palette.mid} />
            <Stop offset="100%" stopColor={palette.dark} />
          </LinearGradient>
        </Defs>
        <Path
          d="M20 6C20 6 10 17.8 10 24.5C10 30.1 14.5 34.5 20 34.5C25.5 34.5 30 30.1 30 24.5C30 17.8 20 6 20 6Z"
          fill={`url(#drop-${uid})`}
        />
        <Ellipse
          cx="16"
          cy="22.5"
          rx="2.3"
          ry="5.2"
          rotation={14}
          origin="16, 22.5"
          fill="#FFFFFF"
          opacity={0.62}
        />
      </Svg>
    );
  }

  if (form === 'gummy') {
    return (
      <Svg width={size} height={size} viewBox="0 0 40 40">
        <Defs>
          <LinearGradient id={`gum-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={palette.light} />
            <Stop offset="55%" stopColor={palette.mid} />
            <Stop offset="100%" stopColor={palette.dark} />
          </LinearGradient>
        </Defs>
        <Rect x="8" y="10" width="24" height="20" rx="8" fill={`url(#gum-${uid})`} />
        <Ellipse cx="17" cy="15" rx="6" ry="2.4" fill="#FFFFFF" opacity={0.6} />
      </Svg>
    );
  }

  if (form === 'scoop') {
    return (
      <Svg width={size} height={size} viewBox="0 0 40 40">
        <Defs>
          <LinearGradient id={`scp-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={palette.light} />
            <Stop offset="60%" stopColor={palette.mid} />
            <Stop offset="100%" stopColor={palette.dark} />
          </LinearGradient>
        </Defs>
        <Path
          d="M7 18H23V24C23 28.4 19.4 32 15 32C10.6 32 7 28.4 7 24V18Z"
          fill={`url(#scp-${uid})`}
        />
        <Rect x="22" y="17.5" width="12" height="3.6" rx="1.8" fill={palette.dark} />
        <Ellipse cx="15" cy="18" rx="8" ry="2.8" fill={palette.light} />
      </Svg>
    );
  }

  // Default: realistic 3D capsule (two-tone for sage, softgel glossy for gold/amber/white)
  const isTwoTone = color === 'sage';
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Defs>
        <LinearGradient id={`capA-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor={palette.light} />
          <Stop offset="50%" stopColor={palette.mid} />
          <Stop offset="100%" stopColor={palette.dark} />
        </LinearGradient>
        <LinearGradient id={`capB-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor={palette.pairLight} />
          <Stop offset="100%" stopColor={palette.pairDark} />
        </LinearGradient>
      </Defs>
      <G rotation={-48} origin="20, 20">
        {isTwoTone ? (
          <>
            <Path
              d="M20 12.5H13.5C9.36 12.5 6 15.86 6 20C6 24.14 9.36 27.5 13.5 27.5H20V12.5Z"
              fill={`url(#capB-${uid})`}
            />
            <Path
              d="M20 12.5H26.5C30.64 12.5 34 15.86 34 20C34 24.14 30.64 27.5 26.5 27.5H20V12.5Z"
              fill={`url(#capA-${uid})`}
            />
          </>
        ) : (
          <Rect
            x="6"
            y="12.5"
            width="28"
            height="15"
            rx="7.5"
            fill={`url(#capA-${uid})`}
          />
        )}
        <Ellipse cx="16.5" cy="16.4" rx="7.2" ry="2.1" fill="#FFFDF5" opacity={0.68} />
      </G>
    </Svg>
  );
}

export function ProgressRing({
  progress,
  size = 98,
  strokeWidth = 8.5,
  trackColor,
}: {
  progress: number; // 0..1
  size?: number;
  strokeWidth?: number;
  trackColor: string;
}) {
  const clamped = Math.max(0, Math.min(1, progress));
  const r = 41;
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - clamped);

  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <LinearGradient id="auraRingGrad" x1="50%" y1="0%" x2="50%" y2="100%">
          <Stop offset="0%" stopColor="#D9A75B" />
          <Stop offset="55%" stopColor="#9BB474" />
          <Stop offset="100%" stopColor="#4FA077" />
        </LinearGradient>
      </Defs>
      <Circle
        cx="50"
        cy="50"
        r={r}
        fill="none"
        stroke={trackColor}
        strokeWidth={strokeWidth}
      />
      <Circle
        cx="50"
        cy="50"
        r={r}
        fill="none"
        stroke="url(#auraRingGrad)"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={`${circumference}`}
        strokeDashoffset={`${offset}`}
        rotation={-90}
        origin="50, 50"
      />
    </Svg>
  );
}
