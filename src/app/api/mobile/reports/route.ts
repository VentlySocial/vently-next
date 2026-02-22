import { NextRequest, NextResponse } from 'next/server';
import { reportService } from '@/dal/services/mobile/report-service';
import { MobileReportDTO } from '@/dal/dto/mobile-report.dto';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';
import { logger } from '@/lib/logger';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const session = await getSessionFromMobileApiRequest(request);

    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    // Validate required fields
    if (!body.report_type || !body.entity_id) {
      return NextResponse.json(
        { error: 'Missing required fields: user_id, report_type, entity_id' },
        { status: 400 }
      );
    }

    const reportData: MobileReportDTO = {
      user_id: session.userId,
      report_type: body.report_type,
      entity_id: body.entity_id,
      comment: body.comment,
      status: 'pending',
    };

    const createdReport = await reportService.createReport(reportData);

    return NextResponse.json(createdReport, { status: 201 });
  } catch (error) {
    logger.api.error('Failed to create report', { action: 'mobile-reports-create' }, {
      error: error instanceof Error ? error.message : String(error),
    });
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
