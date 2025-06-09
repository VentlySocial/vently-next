export type FormState =
  | {
      errors?: {
        phoneNumber?: string[]
        code?: string[]
      }
      message?: string
      success?: boolean
    }
  | undefined