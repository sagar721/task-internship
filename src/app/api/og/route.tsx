import { ImageResponse } from '@vercel/og';

export const runtime = 'edge';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const hasSavings = searchParams.has('savings');
    const savings = hasSavings ? searchParams.get('savings') : null;

    return new ImageResponse(
      (
        <div
          style={{
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            padding: '80px',
            backgroundColor: '#000000',
            backgroundImage: 'radial-gradient(circle at 50% 0%, #1a1a1a 0%, #000000 70%)',
            color: 'white',
            fontFamily: 'sans-serif',
          }}
        >
          {/* Logo / Brand */}
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 'auto' }}>
            <span style={{ fontSize: 40, fontWeight: 800, letterSpacing: '-0.05em' }}>SpendLens</span>
            <span style={{ fontSize: 40, fontWeight: 800, color: '#10b981', marginLeft: 4 }}>.</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', marginTop: 'auto' }}>
            {hasSavings ? (
              <>
                <p style={{ fontSize: 36, color: '#a3a3a3', margin: 0, fontWeight: 500, letterSpacing: '-0.02em' }}>
                  Identified Structural Waste
                </p>
                <div style={{ display: 'flex', alignItems: 'baseline', marginTop: 10 }}>
                  <span style={{ fontSize: 130, fontWeight: 900, letterSpacing: '-0.05em', color: '#ffffff' }}>
                    ${savings}
                  </span>
                  <span style={{ fontSize: 48, fontWeight: 700, color: '#10b981', marginLeft: 16 }}>
                    /mo
                  </span>
                </div>
              </>
            ) : (
              <>
                <h2 style={{ fontSize: 80, fontWeight: 900, letterSpacing: '-0.04em', margin: 0, lineHeight: 1.1 }}>
                  Stop overpaying for your AI stack.
                </h2>
                <p style={{ fontSize: 36, color: '#a3a3a3', marginTop: 24, fontWeight: 500 }}>
                  The deterministic AI spend auditor.
                </p>
              </>
            )}
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
      }
    );
  } catch (e: any) {
    console.error(e);
    return new Response(`Failed to generate image`, {
      status: 500,
    });
  }
}
