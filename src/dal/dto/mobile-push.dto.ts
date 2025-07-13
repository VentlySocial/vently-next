export enum MobilePlatform {
    ANDROID = 'android',
    IOS = 'ios',
}

export interface MobilePushToken {
    id?: string;
    user_id: string;
    platform: MobilePlatform;
    token: string;
    is_active: boolean;
}   