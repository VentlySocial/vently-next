import 'server-only'

import { MobilePushTokenModel, MobilePushTokenDocument, MobilePushTokenDocumentToDTO, MobilePushTokenDTOToMobilePushTokenDocument } from '@/infrastructure/mongodb/models/mobile-push';
import { BaseService, ServiceError } from '@/dal/services/base-service';
import { MobilePushToken, MobilePlatform } from '../dto/mobile-push.dto';
import { toMongooseId } from '../../infrastructure/mongodb/utils/mongooseId';

export class MobilePushService extends BaseService<MobilePushToken, MobilePushTokenDocument, typeof MobilePushTokenDocumentToDTO, typeof MobilePushTokenDTOToMobilePushTokenDocument> {

    constructor() {
        super(MobilePushTokenModel, MobilePushTokenDocumentToDTO, MobilePushTokenDTOToMobilePushTokenDocument);
    }

    /**
     * Upsert a mobile push token for a user and platform
     * @param userId - The ID of the user
     * @param platform - The platform (ios, android, web-safari, web-chrome)
     * @param token - The push token
     * @returns The created or updated token
     */
    async upsertToken(userId: string, platform: MobilePlatform, token: string): Promise<boolean> {
        try {
            // First, deactivate any existing tokens for this user and platform
            await this.model.updateMany(
                { 
                    user_id: toMongooseId(userId), 
                    platform: platform 
                },
                { is_active: false }
            );

            // Create new token or update existing one
            const result = await this.model.findOneAndUpdate(
                { 
                    user_id: toMongooseId(userId), 
                    platform: platform,
                    token: token
                },
                {
                    user_id: toMongooseId(userId),
                    platform: platform,
                    token: token,
                    is_active: true
                },
                { 
                    upsert: true, 
                    new: true,
                    runValidators: true
                }
            );

            if (!result) {
                throw new ServiceError('Failed to upsert mobile push token');
            }

            return true
        } catch (error) {
            console.error('Failed to upsert mobile push token:', error);
            throw new ServiceError('Failed to upsert mobile push token');
        }
    }

    
    /**
     * Create a new mobile push token
     * @param tokenData - The token data to create
     * @returns The created token
     */
    async createToken(tokenData: MobilePushToken): Promise<MobilePushToken> {
        try {
            const token = await this.create(tokenData);
            return token;
        } catch (error) {
            console.error('Failed to create mobile push token:', error);
            throw new ServiceError('Failed to create mobile push token');
        }
    }

    /**
     * Get a token by ID
     * @param tokenId - The ID of the token to find
     * @returns The token found or null
     */
    async getTokenById(tokenId: string): Promise<MobilePushToken | null> {
        try {
            const token = await this.findById(tokenId);
            return token;
        } catch (error) {
            console.error('Failed to get token by ID:', error);
            throw new ServiceError('Failed to get token by ID');
        }
    }

    /**
     * Get all tokens for a user
     * @param userId - The ID of the user
     * @returns Array of tokens for the user
     */
    async getTokensByUser(userId: string): Promise<MobilePushToken[]> {
        try {
            const tokens = await this.find({ user_id: toMongooseId(userId) });
            return tokens;
        } catch (error) {
            console.error('Failed to get tokens by user:', error);
            throw new ServiceError('Failed to get tokens by user');
        }
    }

    /**
     * Get active tokens for a user
     * @param userId - The ID of the user
     * @returns Array of active tokens for the user
     */
    async getActiveTokensByUser(userId: string): Promise<MobilePushToken[]> {
        try {
            const tokens = await this.find({ 
                user_id: toMongooseId(userId),
                is_active: true 
            });
            return tokens;
        } catch (error) {
            console.error('Failed to get active tokens by user:', error);
            throw new ServiceError('Failed to get active tokens by user');
        }
    }

    /**
     * Get tokens by platform
     * @param platform - The mobile platform
     * @returns Array of tokens for the platform
     */
    async getTokensByPlatform(platform: MobilePlatform): Promise<MobilePushToken[]> {
        try {
            const tokens = await this.find({ platform });
            return tokens;
        } catch (error) {
            console.error('Failed to get tokens by platform:', error);
            throw new ServiceError('Failed to get tokens by platform');
        }
    }

    /**
     * Get active tokens by platform
     * @param platform - The mobile platform
     * @returns Array of active tokens for the platform
     */
    async getActiveTokensByPlatform(platform: MobilePlatform): Promise<MobilePushToken[]> {
        try {
            const tokens = await this.find({ 
                platform,
                is_active: true 
            });
            return tokens;
        } catch (error) {
            console.error('Failed to get active tokens by platform:', error);
            throw new ServiceError('Failed to get active tokens by platform');
        }
    }

    /**
     * Get token by token string
     * @param tokenString - The token string to find
     * @returns The token found or null
     */
    async getTokenByTokenString(tokenString: string): Promise<MobilePushToken | null> {
        try {
            const token = await this.findOne({ token: tokenString });
            return token;
        } catch (error) {
            console.error('Failed to get token by token string:', error);
            throw new ServiceError('Failed to get token by token string');
        }
    }

    /**
     * Update token status
     * @param tokenId - The ID of the token to update
     * @param isActive - The new active status
     * @returns The updated token
     */
    async updateTokenStatus(tokenId: string, isActive: boolean): Promise<MobilePushToken> {
        try {
            const token = await this.model.findByIdAndUpdate(
                toMongooseId(tokenId),
                { $set: { is_active: isActive } },
                { new: true }
            );

            if (!token) {
                throw new ServiceError('Token not found');
            }

            return this.toDTO(token);
        } catch (error) {
            console.error('Failed to update token status:', error);
            if (error instanceof ServiceError) {
                throw error;
            }
            throw new ServiceError('Failed to update token status');
        }
    }

    /**
     * Deactivate all tokens for a user
     * @param userId - The ID of the user
     * @returns Number of tokens deactivated
     */
    async deactivateAllUserTokens(userId: string): Promise<number> {
        try {
            const result = await this.model.updateMany(
                { user_id: toMongooseId(userId) },
                { $set: { is_active: false } }
            );

            return result.modifiedCount || 0;
        } catch (error) {
            console.error('Failed to deactivate user tokens:', error);
            throw new ServiceError('Failed to deactivate user tokens');
        }
    }

    /**
     * Deactivate a specific token
     * @param tokenId - The ID of the token to deactivate
     * @returns The deactivated token
     */
    async deactivateToken(tokenId: string): Promise<MobilePushToken> {
        try {
            return await this.updateTokenStatus(tokenId, false);
        } catch (error) {
            console.error('Failed to deactivate token:', error);
            throw new ServiceError('Failed to deactivate token');
        }
    }

    /**
     * Activate a token
     * @param tokenId - The ID of the token to activate
     * @returns The activated token
     */
    async activateToken(tokenId: string): Promise<MobilePushToken> {
        try {
            return await this.updateTokenStatus(tokenId, true);
        } catch (error) {
            console.error('Failed to activate token:', error);
            throw new ServiceError('Failed to activate token');
        }
    }

    /**
     * Delete a token
     * @param tokenId - The ID of the token to delete
     * @returns The deleted token or null
     */
    async deleteToken(tokenId: string): Promise<MobilePushToken | null> {
        try {
            const token = await this.deleteById(tokenId);
            return token;
        } catch (error) {
            console.error('Failed to delete token:', error);
            throw new ServiceError('Failed to delete token');
        }
    }

    /**
     * Get all active tokens for push notifications
     * @returns Array of all active tokens
     */
    async getAllActiveTokens(): Promise<MobilePushToken[]> {
        try {
            const tokens = await this.find({ is_active: true });
            return tokens;
        } catch (error) {
            console.error('Failed to get all active tokens:', error);
            throw new ServiceError('Failed to get all active tokens');
        }
    }

    /**
     * Get token statistics
     * @returns Object with token statistics
     */
    async getTokenStats(): Promise<{
        totalTokens: number;
        activeTokens: number;
        inactiveTokens: number;
        androidTokens: number;
        iosTokens: number;
        activeAndroidTokens: number;
        activeIosTokens: number;
    }> {
        try {
            const allTokens = await this.findAll();
            
            const stats = {
                totalTokens: allTokens.length,
                activeTokens: 0,
                inactiveTokens: 0,
                androidTokens: 0,
                iosTokens: 0,
                activeAndroidTokens: 0,
                activeIosTokens: 0,
            };

            allTokens.forEach(token => {
                if (token.is_active) {
                    stats.activeTokens++;
                } else {
                    stats.inactiveTokens++;
                }

                if (token.platform === MobilePlatform.ANDROID) {
                    stats.androidTokens++;
                    if (token.is_active) {
                        stats.activeAndroidTokens++;
                    }
                } else if (token.platform === MobilePlatform.IOS) {
                    stats.iosTokens++;
                    if (token.is_active) {
                        stats.activeIosTokens++;
                    }
                }
            });

            return stats;
        } catch (error) {
            console.error('Failed to get token stats:', error);
            throw new ServiceError('Failed to get token stats');
        }
    }
}

// Export a singleton instance
export const mobilePushService = new MobilePushService(); 