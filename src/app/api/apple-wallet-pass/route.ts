import { NextRequest, NextResponse } from 'next/server';
import { appleWalletService } from '@/infrastructure/apple/passkit/apple-wallet-service';
import { logger } from '@/lib/logger';

/**
 * GET /api/apple-wallet-pass/[ticketId]
 * Download Apple Wallet pass for a specific ticket
 */
export async function GET(
  request: NextRequest,
) {
  try {
    const ids = request.nextUrl.searchParams.get('ids');

    if (!ids) {
      return NextResponse.json(
        { error: 'Ticket ID is required' },
        { status: 400 }
      );
    }

    const ticketIds = ids.split(",");

    // Generate the Apple Wallet pass
    const passes = await appleWalletService.generatePassesForTickets(ticketIds);

    const buffer = passes.getAsBuffer();
    const filename = "passes.pkpasses"

    function readableBufferStream(ab: Buffer) {
      return new ReadableStream({
        start(controller) {
          controller.enqueue(ab)
          controller.close()
        }
      })
    }

    // Return the pass as a downloadable file
    return new NextResponse(readableBufferStream(buffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.apple.pkpasses',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': buffer.length.toString(),
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
      },
    });

  } catch (error) {
    logger.api.error('Error generating Apple Wallet pass', { action: 'apple-wallet-pass' }, {
      error: error instanceof Error ? error.message : String(error),
    });
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 
   