'use client';

import { useState } from 'react';
import { MobileGroupResponseDTO } from '@/dal/dto/mobile-api/responses/group.response';
import GroupInviteLogin from './login';
import { joinGroupByInviteCode } from '../_actions/group-invite-actions';

interface JoinGroupProps {
  group: MobileGroupResponseDTO;
}

export default function JoinGroup({ group }: JoinGroupProps) {
  const [showLogin, setShowLogin] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  function handleJoinClick() {
    setShowLogin(true);
  }

  function handleLoggedIn() {
    joinGroupByInviteCode(group.invite_code);
    setIsLoggedIn(true);
    setShowLogin(false);
    setTimeout(() => {
      window.location.href = 'https://testflight.apple.com/join/TfXtmmqf';
    }, 5000);
  }

  if (isLoggedIn) {
    return (
      <div className='bg-green-600/20 border border-green-500 rounded-lg p-6 text-center'>
        <div className='text-green-400 mb-2'>
          <svg className='w-12 h-12 mx-auto' fill='currentColor' viewBox='0 0 20 20'>
            <path fillRule='evenodd' d='M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z' clipRule='evenodd' />
          </svg>
        </div>
        <h3 className='text-xl font-semibold text-white mb-2'>Welcome to {group.name}!</h3>
        <p className='text-neutral-300'>You&apos;ve successfully joined the group. Please download the Vently app to continue.</p>
      </div>
    );
  }

  if (showLogin) {
    return <GroupInviteLogin onLoggedIn={handleLoggedIn} />;
  }

  return (
    <button
      onClick={handleJoinClick}
      className='w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors'>
      Join Group
    </button>
  );
}
