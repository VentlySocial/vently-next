"use server"

import { formSchema, FormData } from "../_types/form-state"

    export async function submitForm(formData: FormData) : Promise<{ success: boolean, data: FormData, errors: Partial<FormData> }> {
    const validatedFields = formSchema.safeParse(formData)

    if (!validatedFields.success) {
        return {
            success: false,
            data: formData,
            errors: validatedFields.error.flatten().fieldErrors as Partial<FormData>
        }
    }

    const { firstName, lastName, email, phone, company, role, message } = validatedFields.data

    console.log(firstName, lastName, email, phone, company, role, message)

    return {
        success: false,
        data: validatedFields.data,
        errors: { firstName: "server error" }
    }
}