export interface SendCodeResponse {
  phoneNumber?: string
  code?: string
  errors?: {
    phoneNumber?: string[]
    code?: string[]
  }
  message?: string
  success?: boolean
}

export interface VerifyCodeResponse {
  phoneNumber?: string
  code?: string
  errors?: {
    phoneNumber?: string[]
    code?: string[]
  }
  message?: string
  success?: boolean
}