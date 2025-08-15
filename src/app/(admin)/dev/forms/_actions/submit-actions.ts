"use server"

import { getSession } from "@/lib/session/web-session";
import { formSchema, FormData } from "../_types/form-state"

export async function submitForm(formData: FormData): Promise<{ success: boolean, data: FormData, errors: Partial<FormData> }> {
    const session = await getSession();
    if (!session) {
        throw new Error('User not authenticated');
    }

    if (!session.isVentlyAdmin) {
        throw new Error('User does not have access to this action');
    }

    const validatedFields = formSchema.safeParse(formData)

    if (!validatedFields.success) {
        return {
            success: false,
            data: formData,
            errors: validatedFields.error.flatten().fieldErrors as Partial<FormData>
        }
    }

    return {
        success: false,
        data: validatedFields.data,
        errors: { firstName: "server error" }
    }
}