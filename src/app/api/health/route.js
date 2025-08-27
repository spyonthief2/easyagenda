import { getHealth } from '@/lib/monitoring';
import { successResponse, errorResponse } from '@/lib/api-response';

export async function GET() {
  try {
    const health = await getHealth();
    
    const statusCode = health.status === 'healthy' ? 200 : 
                      health.status === 'degraded' ? 200 : 503;
    
    return new Response(JSON.stringify({
      success: true,
      data: health,
    }), {
      status: statusCode,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
    });
  } catch (error) {
    return errorResponse(['Health check failed'], 500);
  }
}

