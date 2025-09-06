import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';
import { MobileErrors } from '@/lib/mobile-errors';
import { planService } from '@/dal/services/mobile/plan-service';
import { groupService } from '@/dal/services/mobile/group-service';
import { MobileGroupDTO } from '@/dal/dto/mobile-group.dto';
import { getPlanResponse } from '@/dal/dto/mobile-api/responses/plan.response';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id?: string }> }) {
    try {
        const { id } = await params;

        if (!id) {
            return MobileErrors.badRequest('Plan ID is required');
        }

        const plan = await planService.getPlanById(id);
        if (!plan) {
            return MobileErrors.notFound('Plan not found');
        }

        const session = await getSessionFromMobileApiRequest(request);
        let user_groups: MobileGroupDTO[] = []

        if (session) {
            user_groups = await groupService.getGroupsForUser(session.userId);
        }

        if (!plan.is_public &&!plan._groups.some(group => {
            if (user_groups.some(g => g.id === group))
                return true;

            return false;
        })) {
            return MobileErrors.forbidden();
        }

        return NextResponse.json(await getPlanResponse(plan));
    } catch (error) {
        console.error('Error getting plan:', error);
        return MobileErrors.internalServerError();
    }
}
