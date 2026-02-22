import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';
import { MobileErrors } from '@/lib/mobile-errors';
import { planService } from '@/dal/services/mobile/plan-service';
import { groupService } from '@/dal/services/mobile/group-service';
import { MobileGroupDTO } from '@/dal/dto/mobile-group.dto';
import { getPlanResponse } from '@/dal/dto/mobile-api/responses/plan.response';
import { MobilePlanStatus } from '@/dal/dto/mobile-common.dto';
import { logger } from '@/lib/logger';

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
        logger.api.error('Error getting plan', { action: 'mobile-plans-get' }, {
            error: error instanceof Error ? error.message : String(error),
        });
        return MobileErrors.internalServerError();
    }
}

export async function DELETE(request: NextRequest) {
    try {
        const session = await getSessionFromMobileApiRequest(request);
        if (!session) {
            return MobileErrors.unauthorized();
        }

        const { searchParams } = new URL(request.url);
        const planId = searchParams.get('id');

        if (!planId) {
            return MobileErrors.badRequest('Plan ID is required');
        }

        const plan = await planService.findById(planId);
        if (!plan) {
            return MobileErrors.notFound('Plan not found');
        }

        // Check if user is the creator of the plan
        if (plan.creator_id !== session.userId) {
            return MobileErrors.forbidden();
        }

        // Update plan status to inactive instead of actually deleting
        const updatedPlan = await planService.update(planId, { status: MobilePlanStatus.CANCELLED });

        if (!updatedPlan) {
            return MobileErrors.notFound('Plan not found');
        }

        return NextResponse.json(await getPlanResponse(updatedPlan));
    } catch (error) {
        logger.api.error('Error deleting plan', { action: 'mobile-plans-delete' }, {
            error: error instanceof Error ? error.message : String(error),
        });
        return MobileErrors.internalServerError();
    }
}
