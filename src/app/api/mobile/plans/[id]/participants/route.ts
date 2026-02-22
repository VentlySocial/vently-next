import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';
import { MobileErrors } from '@/lib/mobile-errors';
import { planService } from '@/dal/services/mobile/plan-service';
import { getPlanResponse } from '@/dal/dto/mobile-api/responses/plan.response';
import { addMemberToChannel, removeMemberFromChannel } from '@/infrastructure/streamchat/chatService';
import { sendToUsers } from '@/infrastructure/firebase/notifications-service';
import { userService } from '@/dal/services/user-service';
import { logger } from '@/lib/logger';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id?: string }> }){
  try {
    const { id } = await params;

    if (!id) {
        return MobileErrors.badRequest('Plan ID is required');
    }

    const session = await getSessionFromMobileApiRequest(request);
    if (!session) {
        return MobileErrors.unauthorized();
    }

    const currentUser = await userService.getUserById(session.userId);

    const plan = await planService.addParticipant(id, session.userId);
    if (!plan) {
        return MobileErrors.notFound('Plan not found');
    }

    await addMemberToChannel(id, session.userId, currentUser?.first_name || "Unknown");

    await sendToUsers({
      userIds: plan._participants?.filter((p)=>{ return p !== session.userId}) || [],
      notification: {
          title: `Vently: ${plan.activity_description}`,
          body:`${currentUser?.first_name} has joined the plan!`
      },
  });
    
    return NextResponse.json(await getPlanResponse(plan));
  } catch (error) {
    logger.api.error('Error adding participant to plan', { action: 'mobile-plans-add-participant' }, {
      error: error instanceof Error ? error.message : String(error),
    });
    return MobileErrors.internalServerError();
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id?: string }> }){
  try {
    const { id } = await params;

    if (!id) {
        return MobileErrors.badRequest('Plan ID is required');
    }
    
    const session = await getSessionFromMobileApiRequest(request);
    if (!session) {
        return MobileErrors.unauthorized();
    }

    const plan = await planService.removeParticipant(id, session.userId);
    if (!plan) {
        return MobileErrors.notFound('Plan not found');
    }

    await removeMemberFromChannel(id, session.userId);
      
    return NextResponse.json(await getPlanResponse(plan));
  } catch (error) {
    logger.api.error('Error removing participant from plan', { action: 'mobile-plans-remove-participant' }, {
      error: error instanceof Error ? error.message : String(error),
    });
    return MobileErrors.internalServerError();
  }
}
