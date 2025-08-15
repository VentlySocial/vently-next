"use server"

import { attendeeService } from "@/dal/services/attendee-service";
import { getSession } from "@/lib/session/web-session";

export async function followOrganization(
  organizationId: string
) : Promise<boolean> {

    const session = await getSession();

    if (!session) {
        throw new Error('User not authenticated');
    }

    const { isNewAttendee } = await attendeeService.getAttendeeForOrganization(session.userId, organizationId);

    return isNewAttendee;
}



export async function saveAttendeeDetails(organizationId: string, allowSms: boolean) {
    const session = await getSession();
  
    if (!session) {
      return {
        success: false,
        message: 'Unauthorized',
      };
    }
  
    const attendee = await attendeeService.getAttendeeForOrganization(
      session.userId,
      organizationId
    );
    if (!attendee) {
      return {
        success: false,
        message: 'Attendee not found',
      };
    }
  
    await attendeeService.updateAttendee(attendee.attendee?.id ?? '', {
      ...attendee.attendee,
      sms_opt_in: allowSms,
    });
  
    return {
      success: true,
      message: 'Attendee details saved successfully',
    };
  }
  