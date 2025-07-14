export interface SendCodeResponse {
  success: boolean
}

export interface VerifyCodeResponse {
  success: boolean
  isHost: boolean
  isNewUser: boolean
  temporarySessionPayload?: string
}

export interface UpdateUserResponse {
  success: boolean
  isHost: boolean
}

export interface CreateOrganizationResponse {
  success: boolean
}