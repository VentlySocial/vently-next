import { appleWalletService } from '@/infrastructure/apple/passkit/apple-wallet-service';
import { ticketsService } from '@/dal/services';

/**
 * GET /api/apple-wallet-pass/[ticketId]
 * Download Apple Wallet pass for a specific ticket
 */
import { NextRequest, NextResponse } from 'next/server';
import { logger } from '@/lib/logger';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ eventId: string, userId: string }> }
) {
  const { eventId, userId } = await params;

  if (!eventId || !userId)
    return NextResponse.json(
      { error: 'Event ID and User ID are required' },
      { status: 400 }
    );

  try {
    const tickets = await ticketsService.getTicketsByAttendeeAndEvent(userId, eventId);
    const ticketIds = tickets
      .map(ticket => ticket.id)
      .filter((id): id is string => Boolean(id));

    if (!ticketIds.length)
      return NextResponse.json(
        { error: 'No tickets found for this user and event.' },
        { status: 404 }
      );

    const passes = await appleWalletService.generatePassesForTickets(ticketIds);
    const buffer = passes.getAsBuffer();
    const filename = 'passes.pkpasses';

    function readableBufferStream(ab: Buffer) {
      return new ReadableStream({
        start(controller) {
          controller.enqueue(ab)
          controller.close()
        }
      })
    }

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
    logger.api.error('Error generating Apple Wallet pass', { action: 'apple-wallet-pass-by-event-user' }, {
      error: error instanceof Error ? error.message : String(error),
    });
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
   