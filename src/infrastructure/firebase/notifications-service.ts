import 'server-only'
import admin from "firebase-admin";
import type { messaging } from "firebase-admin";
import { config } from '@/configs/config';
import { mobilePushService } from '@/dal/services/mobile-push-service';

let initialized = false;

/** Initialize firebase-admin exactly once (idempotent). */
export function initFirebase() {
  if (initialized) return;

  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: config.firebase.project_id,
      privateKey: config.firebase.private_key,
      clientEmail: config.firebase.client_email
    })
  });
  initialized = true;
}

export interface PushNotification {
  title?: string;
  body?: string;
  imageUrl?: string;
}

export interface PushData {
  [key: string]: string | number | boolean | null | undefined | object;
}

export interface SendToTokensOptions {
  tokens: string[];
  notification?: PushNotification;
  data?: PushData;
  android?: messaging.AndroidConfig;
  apns?: messaging.ApnsConfig;
  webpush?: messaging.WebpushConfig;
  dryRun?: boolean;
}

export interface SendResultItem {
  token: string;
  success: boolean;
  messageId?: string;
  errorCode?: string | null;
  errorMessage?: string | null;
}

export interface SendToTokensResult {
  successCount: number;
  failureCount: number;
  results: SendResultItem[];
  invalidTokens: string[];
  deactivatedTokens: number;
}

function ensureInitialized() {
  if (!initialized) initFirebase();
}

function stringifyValues(obj?: PushData): Record<string, string> | undefined {
  if (!obj) return undefined;
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    out[k] = typeof v === "string" ? v : JSON.stringify(v);
  }
  return out;
}

function toNotification(notification?: PushNotification): messaging.Notification | undefined {
  if (!notification) return undefined;
  const { title, body, imageUrl } = notification;
  return { title, body, imageUrl };
}

function chunkArray<T>(items: T[], chunkSize: number): T[][] {
  const result: T[][] = [];
  for (let i = 0; i < items.length; i += chunkSize) {
    result.push(items.slice(i, i + chunkSize));
  }
  return result;
}

function extractErrorCode(err: unknown): string | null {
  if (err && typeof err === 'object' && 'code' in err) {
    const code = (err as { code?: unknown }).code;
    return typeof code === 'string' ? code : null;
  }
  return null;
}

/** Send a push to specific device tokens (multicast). Handles invalid token cleanup. */
export async function sendToTokens(options: SendToTokensOptions): Promise<SendToTokensResult> {
  ensureInitialized();

  const { tokens, notification, data, dryRun = false, android, apns, webpush } = options;
  if (!tokens || tokens.length === 0) {
    return {
      successCount: 0,
      failureCount: 0,
      results: [],
      invalidTokens: [],
      deactivatedTokens: 0
    };
  }

  // FCM allows up to 500 tokens per call
  const batches = chunkArray(tokens, 500);

  let aggregateSuccess = 0;
  let aggregateFailure = 0;
  const aggregateResults: SendResultItem[] = [];
  const invalidTokens: string[] = [];

  for (const batch of batches) {
    const response = await admin.messaging().sendEachForMulticast(
      {
        tokens: batch,
        notification: toNotification(notification),
        data: stringifyValues(data),
        android,
        apns,
        webpush
      },
      dryRun
    );

    aggregateSuccess += response.successCount;
    aggregateFailure += response.failureCount;

    response.responses.forEach((r, i) => {
      const token = batch[i];
      const errorCode = r.error ? extractErrorCode(r.error) : null;
      const errorMessage = r.error ? r.error.message : null;
      const success = r.success === true;

      aggregateResults.push({
        token,
        success,
        messageId: r.messageId,
        errorCode,
        errorMessage
      });

      if (!success && errorCode && (
        errorCode === 'messaging/registration-token-not-registered' ||
        errorCode === 'messaging/invalid-registration-token'
      )) {
        invalidTokens.push(token);
      }
    });
  }

  // Best-effort cleanup of invalid tokens in DB
  let deactivated = 0;
  for (const token of invalidTokens) {
    try {
      const existing = await mobilePushService.getTokenByTokenString(token);
      if (existing?.id && existing.is_active) {
        await mobilePushService.deactivateToken(existing.id);
        deactivated += 1;
      }
    } catch {
      // ignore cleanup errors
    }
  }

  console.log('aggregateSuccess', aggregateSuccess);
  console.log('aggregateFailure', aggregateFailure);
  console.log('deactivated', deactivated);
  console.log('aggregateResults', aggregateResults);
  console.log('invalidTokens', invalidTokens);

  return {
    successCount: aggregateSuccess,
    failureCount: aggregateFailure,
    results: aggregateResults,
    invalidTokens,
    deactivatedTokens: deactivated
  };
}

export interface SendToTopicOptions {
  topic: string;
  notification?: PushNotification;
  data?: PushData;
  android?: messaging.AndroidConfig;
  apns?: messaging.ApnsConfig;
  webpush?: messaging.WebpushConfig;
  dryRun?: boolean;
}

/** Send a push to a topic. */
export async function sendToTopic(options: SendToTopicOptions): Promise<string> {
  ensureInitialized();
  const { topic, notification, data, dryRun = false, android, apns, webpush } = options;
  const message: messaging.Message = {
    topic,
    notification: toNotification(notification),
    data: stringifyValues(data),
    android,
    apns,
    webpush
  };
  return admin.messaging().send(message, dryRun);
}

/** Subscribe tokens to a topic. Returns per-token status. */
export async function subscribeTokensToTopic(tokens: string[], topic: string) {
  ensureInitialized();
  if (!tokens?.length) return { successCount: 0, failureCount: 0, errors: [] as string[] };
  const res = await admin.messaging().subscribeToTopic(tokens, topic);
  const errors: string[] = [];
  res.errors?.forEach(e => errors.push(e.error.message));
  return { successCount: res.successCount || 0, failureCount: res.failureCount || errors.length, errors };
}

/** Unsubscribe tokens from a topic. Returns per-token status. */
export async function unsubscribeTokensFromTopic(tokens: string[], topic: string) {
  ensureInitialized();
  if (!tokens?.length) return { successCount: 0, failureCount: 0, errors: [] as string[] };
  const res = await admin.messaging().unsubscribeFromTopic(tokens, topic);
  const errors: string[] = [];
  res.errors?.forEach(e => errors.push(e.error.message));
  return { successCount: res.successCount || 0, failureCount: res.failureCount || errors.length, errors };
}

export interface SendToUserOptions extends Omit<SendToTokensOptions, 'tokens'> {
  userId: string;
}

/** Fetch user's active tokens and send. */
export async function sendToUser(options: SendToUserOptions): Promise<SendToTokensResult> {
  const { userId, ...rest } = options;
  const active = await mobilePushService.getActiveTokensByUser(userId);
  const tokens = active.map(t => t.token);
  return await sendToTokens({ ...rest, tokens });
}

export interface SendToUsersOptions extends Omit<SendToTokensOptions, 'tokens'> {
  userIds: string[];
}

/** Fetch active tokens for multiple users (deduped) and send. */
export async function sendToUsers(options: SendToUsersOptions): Promise<SendToTokensResult> {
  const { userIds, ...rest } = options;
  const tokenSet = new Set<string>();
  for (const userId of userIds) {
    const active = await mobilePushService.getActiveTokensByUser(userId);
    active.forEach(t => tokenSet.add(t.token));
  }
  return await sendToTokens({ ...rest, tokens: Array.from(tokenSet) });
}
