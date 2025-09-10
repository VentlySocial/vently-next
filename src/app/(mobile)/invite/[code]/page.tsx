import { getGroupResponse } from '@/dal/dto/mobile-api/responses/group.response';
import { groupService } from '@/dal/services/mobile/group-service';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';

type Props = {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const code = (await params).code;

  const grp = await groupService.getGroupByInviteCode(code);

  if (grp) {
    const group = await getGroupResponse(grp);
    if (group) {
      return {
        title: "You're invited to join " + group.name + ' on Vently',
        description:
          'Members: ' + group.members.map((member) => member.name).join(', '),
        openGraph: {
          images: 'https://dev.vently.com/images/facepile/' + code + '.jpg',
        },
      };
    }
  }

  return {
    title: "You're invited to join a group on Vently",
    description: "You've been invited to join a group on Vently",
  };
}

interface InvitePageProps {
  code: string;
}

export default async function InvitePage({
  params,
}: {
  params: Promise<InvitePageProps>;
}) {
  const { code } = await params;

  try {
    const group = await groupService.getGroupByInviteCode(code);

    if (!group) {
      notFound();
    }

    const groupResponse = await getGroupResponse(group);

    return (
      <div className='flex flex-col items-center justify-center min-h-screen p-6 text-white'>
        <div className='max-w-md w-full space-y-8'>
          {/* Header */}
          <div className='text-center'>
            <h1 className='text-3xl font-bold mb-2'>You&apos;re Invited!</h1>
            <p className='text-neutral-400'>
              You&apos;ve been invited to join a group on Vently
            </p>
          </div>

          {/* Group Info */}
          <div className='bg-neutral-800 rounded-lg p-6 space-y-4'>
            <div className='text-center'>
              <h2 className='text-xl font-semibold mb-2'>
                {groupResponse.name}
              </h2>
            </div>

            {/* Members List */}
            <div className='space-y-3'>
              <h3 className='text-sm font-medium text-neutral-300'>
                Group Members ({groupResponse.members.length})
              </h3>
              <div className='space-y-2 max-h-48 overflow-y-auto'>
                {groupResponse.members.map((member) => (
                  <div
                    key={member.user_id}
                    className='flex items-center space-x-3 p-2 bg-neutral-700 rounded-md'>
                    <span className='text-sm'>{member.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Download App Section */}
          <div className='space-y-4'>
            <div className='text-center'>
              <p className='text-neutral-400 text-sm mb-4'>
                Download the Vently app
              </p>
            </div>

            {/* App Store Buttons */}
            <div className='flex flex-col space-y-3'>
              <a
                href='https://apps.apple.com/app/vently'
                target='_blank'
                rel='noopener noreferrer'
                className='bg-white text-black px-6 py-3 rounded-lg font-medium text-center hover:bg-neutral-100 transition-colors flex items-center justify-center space-x-2'>
                <span>📱</span>
                <span>Download for iOS</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('Error loading invite page:', error);
    notFound();
  }
}
