import { ImageResponse } from 'next/og';

export const runtime = 'edge';

export const size = {
  width: 180,
  height: 180,
};
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'radial-gradient(circle at 50% 35%, #1e293b 0%, #0f172a 60%, #070b14 100%)',
          position: 'relative',
        }}
      >
        <div
          style={{
            fontSize: 55,
            lineHeight: 1,
            marginBottom: 6,
          }}
        >
          🎓
        </div>
        <span
          style={{
            fontSize: 22,
            fontWeight: 900,
            color: '#ffffff',
          }}
        >
          الشاطر
        </span>
        <span
          style={{
            fontSize: 14,
            fontWeight: 800,
            color: '#f97316',
          }}
        >
          أكاديمية
        </span>
      </div>
    ),
    {
      ...size,
    }
  );
}
