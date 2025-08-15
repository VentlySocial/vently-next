import 'server-only'

import { NextRequest } from "next/server";
import { decrypt, encrypt } from "../crypto";
import { SessionPayload, TemporarySessionPayload } from './common-session';

export const getSessionFromMobileApiRequest = async (request: NextRequest) => {
    const authHeader = request.headers.get("Authorization");
    if (!authHeader) {
        return null
    }
    const token = authHeader.split(" ")[1];
    const session = await decrypt(token) as SessionPayload | null;
    if (!session) {
        return null;
    }
    return session;
}

export const createMobileSessionJwt = async (payload: TemporarySessionPayload | SessionPayload) => {
    return await encrypt(payload);
}

export const getTemporarySessionFromMobileApiRequest = async (request: NextRequest) => {
    const authHeader = request.headers.get("Authorization");
    if (!authHeader) {
        return null
    }
    const token = authHeader.split(" ")[1];
    const session = await decrypt(token) as TemporarySessionPayload | null;
    if (!session) {
        return null;
    }
    return session;
}