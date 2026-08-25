import { ImageResponse } from 'next/og';

export const runtime = 'edge';

export const size = {
  width: 512,
  height: 512,
};
export const contentType = 'image/png';

export default function Icon() {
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
          borderRadius: 0,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Subtle decorative background circle */}
        <div
          style={{
            position: 'absolute',
            width: 320,
            height: 320,
            borderRadius: '50%',
            border: '2px solid rgba(99, 102, 241, 0.2)',
            top: 50,
          }}
        />

        {/* Graduation cap & Logo Graphic */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 20,
            position: 'relative',
          }}
        >
          {/* Graduation Cap Emoji/Graphic representation */}
          <div
            style={{
              fontSize: 140,
              lineHeight: 1,
              filter: 'drop-shadow(0 10px 25px rgba(249, 115, 22, 0.4))',
            }}
          >
            🎓
          </div>
        </div>

        {/* Arabic Brand Text */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span
            style={{
              fontSize: 56,
              fontWeight: 900,
              color: '#ffffff',
              letterSpacing: 2,
            }}
          >
            الشاطر
          </span>
          <span
            style={{
              fontSize: 34,
              fontWeight: 800,
              color: '#f97316',
              letterSpacing: 4,
              marginTop: 4,
            }}
          >
            أكاديمية
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
