import 'server-only';

import { UploadFlyer } from ".";

export function EventFormContainer({ 
  children,
  showUploadFlyer = true 
}: { 
  children: React.ReactNode;
  showUploadFlyer?: boolean;
}) {
  return (
    <div className='w-full h-full space-y-6'>
      <div className='w-full h-full space-y-6'>
        <div className='flex flex-col lg:flex-row'>
          <div className='order-2 w-full bg-black p-6 lg:order-1 lg:w-1/2 lg:bg-background lg:p-12'>
            {children}
          </div>
          {showUploadFlyer && (
            <div 
              className='items-center justify-center flex order-1 min-h-[60vh] w-full h-full rounded-b-2xl bg-zinc-900/80 p-6 lg:order-2 lg:w-1/2 lg:rounded-xl lg:p-12'
              style={{
                backgroundImage: 'url(/create-event.jpg)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                backgroundBlendMode: 'overlay'
              }}
            >
              <UploadFlyer />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
