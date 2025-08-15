import { getGroupResponse } from "@/dal/dto/mobile-api/responses/group.response";
import { getSessionFromMobileApiRequest } from "@/lib/session/mobile-session";
import { MobileErrors } from "@/lib/mobile-errors";
import { NextRequest, NextResponse } from "next/server";
import { groupService } from "@/dal/services/mobile/group-service";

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
  
      const group = await groupService.removeMember(id, session.userId);
      if (!group) {
          return MobileErrors.notFound('Group not found');
      }
      
      return NextResponse.json(await getGroupResponse(group));
    } catch (error) {
      console.error('Error removing member from group:', error);
      return MobileErrors.internalServerError();
    }
  }
  

