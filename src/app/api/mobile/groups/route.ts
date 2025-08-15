import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';
import { MobileErrors } from '@/lib/mobile-errors';
import { groupService } from '@/dal/services/mobile/group-service';
import { NewGroupRequestDTO } from '@/dal/dto/mobile-api/requests/new-group.request';
import { userService } from '@/dal/services/user-service';
import { MobileGroupDTO } from '@/dal/dto/mobile-group.dto';
import { MobileGroupMemberRole } from '@/dal/dto/mobile-common.dto';
import { NewGroupResponseDTO, MobileGroupMemberFromContactListEntryResponseDTO } from '@/dal/dto/mobile-api/responses/group.response';

export async function GET(request: NextRequest) {
    try {
        const session = await getSessionFromMobileApiRequest(request);

        if (!session) {
            return MobileErrors.unauthorized();
        }

        const groups = await groupService.getGroupsForUser(session.userId);

        const groupsToReturn = await Promise.all(groups.map(async (group) => {
            return {
                id: group.id,
                name: group.name,
                group_type: group.group_type,
                allow_members_to_invite_others: group.allow_members_to_invite_others,
                allow_members_to_create_plans: group.allow_members_to_create_plans,
                creator_id: group.creator_id,
                members: group._members ? await Promise.all(group._members.map(async member => {
                    const user = await userService.getUserById(member.user_id);
                    return {
                        user_id: member.user_id,
                        name: (user?.first_name + ' ' + user?.last_name).trim(),
                        photo_id: user?.profile_photo_id || '',
                        is_on_app: user?.has_logged_in || false,
                    }
                })) : [],
            }
        }));


        return NextResponse.json(groupsToReturn);
    } catch (error) {
        console.error('Error getting groups:', error);
        return MobileErrors.internalServerError();
    }
}

export async function POST(request: NextRequest) {
    try {
        const session = await getSessionFromMobileApiRequest(request);

        if (!session) {
            return MobileErrors.unauthorized();
        }

        const body = await request.json() as NewGroupRequestDTO;

        const membersResponse: MobileGroupMemberFromContactListEntryResponseDTO[] = []
        const members: string[] = []

        for (const contact of body.members) {
            let is_on_app = true
            let user = await userService.getUserByPhoneNumber(contact.phone_number);
            if (!user) {
                is_on_app = false
                user = await userService.createUserFromContactListEntry(contact);
            }
            members.push(user.id!);
            membersResponse.push({
                user_id: user.id!,
                name: (user.first_name + ' ' + user.last_name).trim(),
                photo_id: user.profile_photo_id,
                is_on_app: is_on_app,
                phone_number: contact.phone_number,
            });
        }

        let group: MobileGroupDTO = {
            name: body.name,
            group_type: body.group_type,
            allow_members_to_invite_others: body.allow_members_to_invite_others,
            allow_members_to_create_plans: body.allow_members_to_create_plans,
            creator_id: session.userId,
            _members: members.map(member => ({
                user_id: member,
                role: MobileGroupMemberRole.MEMBER,
                joined_at: new Date(),
                last_active: new Date(),
            })),
        }

        group._members!.push({
            user_id: session.userId,
            role: MobileGroupMemberRole.OWNER,
            joined_at: new Date(),
            last_active: new Date(),
        })

        group = await groupService.createGroup(group);

        if (!group) {
            return MobileErrors.badRequest('Failed to create group');
        }

        const creator = await userService.getNameAndPhotoForUser(session.userId);

        const group_response: NewGroupResponseDTO = {
            ...group,
            creator_name: creator.name,
            creator_photo_id: creator.photo,
            members: membersResponse,
        }

        return NextResponse.json(group_response);
    } catch (error) {
        console.error('Error creating group:', error);
        return MobileErrors.internalServerError();
    }
}
