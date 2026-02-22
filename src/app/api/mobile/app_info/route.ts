import { MobileErrors } from '@/lib/mobile-errors';
import { NextResponse } from 'next/server';
import { logger } from '@/lib/logger';

export async function GET() {
    try {
        const appInfo = {
            app_name: "Vently",
            version: "0.0.2",
            build_number: "2024.1.15",
            min_client_version: "1.0.0",
            features: [
            ],
            server_time: new Date().toISOString(),
            maintenance_mode: false,
            contact_info: {
                support_email: "support@vently.com",
                website: "https://www.vently.com"
            }
        };

        return NextResponse.json(appInfo);
    } catch (error) {
        logger.api.error('Error getting app info', { action: 'mobile-app-info' }, {
            error: error instanceof Error ? error.message : String(error),
        });
        return MobileErrors.internalServerError();
    }
}
