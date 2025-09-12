import { Metadata } from "next";
import { mobilePushService } from "@/dal/services/mobile-push-service";
import { MobilePlatform } from "@/dal/dto/mobile-push.dto";
import { getUsersWithActiveTokens } from './_actions/push-actions'
import { SendTestButton } from './_components/send-test-button'
import { UserFilter } from './_components/user-filter'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: "Vently :: Mobile Push Test",
  description: "Test and view mobile push notification tokens for Vently.",
};

export default async function MobilePushTestPage({searchParams }: { searchParams: Promise<{ userId?: string }> }) {
  try {
    const { userId } = await searchParams;

    // Get all tokens
    const allTokens = (await mobilePushService.findAll());
    
    // Get active tokens
    const activeTokens = await mobilePushService.getActiveTokensByUser(userId || '');
    
    // Get Android tokens
    const androidTokens = await mobilePushService.getTokensByPlatform(MobilePlatform.ANDROID);
    
    // Get iOS tokens
    const iosTokens = await mobilePushService.getTokensByPlatform(MobilePlatform.IOS);
    
    // Get token statistics
    const tokenStats = await mobilePushService.getTokenStats();

    // Apply filter if user selected
    interface TokenLike { user_id?: string }
    const filterByUser = (tokens: Array<TokenLike>) => userId ? tokens.filter(t => t.user_id === userId) : tokens
    const filtered = {
      allTokens: filterByUser(allTokens),
      activeTokens: filterByUser(activeTokens),
      androidTokens: filterByUser(androidTokens),
      iosTokens: filterByUser(iosTokens),
    }

    return (
      <div className="flex flex-col gap-6">
        <h1 className="text-2xl font-bold">Mobile Push Service Test</h1>
        
        <div className="bg-neutral-900 rounded-lg p-4">
          <h2 className="text-xl font-semibold mb-4">Send Test Notification</h2>
          <SendTestButton userId={userId} />
        </div>

        <div className="grid gap-6">
          <div className="bg-neutral-900 rounded-lg p-4">
            <h2 className="text-xl font-semibold mb-4">Filter</h2>
            <UserFilter usersLoader={getUsersWithActiveTokens} />
          </div>

          <div className="bg-neutral-900 rounded-lg p-4">
            <h2 className="text-xl font-semibold mb-4">Token Statistics</h2>
            <pre className="text-sm overflow-auto max-h-96 bg-neutral-800 p-4 rounded">
              {JSON.stringify(tokenStats, null, 2)}
            </pre>
          </div>

          <div className="bg-neutral-900 rounded-lg p-4">
            <h2 className="text-xl font-semibold mb-4">All Tokens ({filtered.allTokens.length})</h2>
            <pre className="text-sm overflow-auto max-h-96 bg-neutral-800 p-4 rounded">
              {JSON.stringify(filtered.allTokens, null, 2)}
            </pre>
          </div>

          <div className="bg-neutral-900 rounded-lg p-4">
            <h2 className="text-xl font-semibold mb-4">Active Tokens ({filtered.activeTokens.length})</h2>
            <pre className="text-sm overflow-auto max-h-96 bg-neutral-800 p-4 rounded">
              {JSON.stringify(filtered.activeTokens, null, 2)}
            </pre>
          </div>

          <div className="bg-neutral-900 rounded-lg p-4">
            <h2 className="text-xl font-semibold mb-4">Android Tokens ({filtered.androidTokens.length})</h2>
            <pre className="text-sm overflow-auto max-h-96 bg-neutral-800 p-4 rounded">
              {JSON.stringify(filtered.androidTokens, null, 2)}
            </pre>
          </div>

          <div className="bg-neutral-900 rounded-lg p-4">
            <h2 className="text-xl font-semibold mb-4">iOS Tokens ({filtered.iosTokens.length})</h2>
            <pre className="text-sm overflow-auto max-h-96 bg-neutral-800 p-4 rounded">
              {JSON.stringify(filtered.iosTokens, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-red-500">Error Loading Mobile Push Data</h1>
        <pre className="text-sm bg-red-900/20 p-4 rounded">
          {error instanceof Error ? error.message : 'Unknown error occurred'}
        </pre>
      </div>
    );
  }
} 