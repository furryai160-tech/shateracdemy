import { ImageResponse } from 'next/og';

export const runtime = 'edge';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Extract data from the URL query params
    const teacherName = searchParams.get('name') || 'مدرس شاطر';
    const subject = searchParams.get('subject') || 'مادة تعليمية';
    const teacherImg = searchParams.get('img') || 'https://alshateracademy.com/og-image.png';

    return new ImageResponse(
      (
        <div style={{
          height: '100%', 
          width: '100%', 
          display: 'flex', 
          flexDirection: 'column',
          alignItems: 'center', 
          justifyContent: 'center', 
          backgroundColor: '#1e40af', // Royal Blue
          backgroundImage: 'linear-gradient(to bottom right, #1e40af, #3b82f6)',
          color: 'white', 
          padding: '40px', 
          fontFamily: 'sans-serif'
        }}>
          {/* Logo Context */}
          <div style={{ fontSize: 32, marginBottom: 20, color: '#bfdbfe', letterSpacing: '2px' }}>
            أكاديمية شاطر 🎓
          </div>
          
          {/* Teacher Image */}
          <img 
            src={teacherImg} 
            alt={teacherName} 
            style={{ 
              width: 200, 
              height: 200, 
              borderRadius: '50%', 
              border: '8px solid white',
              boxShadow: '0 10px 25px rgba(0,0,0,0.3)',
              objectFit: 'cover'
            }} 
          />
          
          {/* Teacher Info */}
          <div style={{ 
            fontSize: 70, 
            marginTop: 30, 
            fontWeight: 'bold', 
            textAlign: 'center',
            textShadow: '2px 2px 4px rgba(0,0,0,0.5)' 
          }}>
            {teacherName}
          </div>
          <div style={{ 
            fontSize: 40, 
            marginTop: 15, 
            color: '#bfdbfe',
            fontWeight: '500',
            letterSpacing: '1px'
          }}>
            مدرس {subject}
          </div>
          
          {/* Developer Tag */}
          <div style={{ 
            position: 'absolute', 
            bottom: 30, 
            right: 40, 
            fontSize: 22, 
            opacity: 0.9,
            backgroundColor: 'rgba(0,0,0,0.2)',
            padding: '10px 20px',
            borderRadius: '20px',
            border: '1px solid rgba(255,255,255,0.1)'
          }}>
            Developed by: Yaseen
          </div>
        </div>
      ),
      { 
        width: 1200, 
        height: 630,
        headers: {
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      }
    );
  } catch (e: any) {
    return new Response(`Failed to generate image`, {
      status: 500,
    });
  }
}
