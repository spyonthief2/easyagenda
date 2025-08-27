import { auth } from '@/lib/auth';
import { getMetrics } from '@/lib/monitoring';
import { successResponse, unauthorizedResponse, forbiddenResponse } from '@/lib/api-response';

export async function GET() {
  try {
    const session = await auth();
    
    if (!session) {
      return unauthorizedResponse();
    }

    // Only allow admin users to view metrics
    if (session.user.role !== 'admin') {
      return forbiddenResponse();
    }

    const metrics = getMetrics();
    
    return new Response(JSON.stringify({
      success: true,
      data: metrics,
    }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
    });
  } catch (error) {
    return new Response(JSON.stringify({
      success: false,
      errors: ['Failed to retrieve metrics'],
    }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }
}

