import { User } from "@/types/user"

export async function login(phoneNumber: string) : Promise<User | null> {
        const user = {
            id: '1',
            phoneNumber: phoneNumber,
            name: 'John Doe',
            image: 'https://via.placeholder.com/150',
            roles: ['admin'],
            communityId: '1'
        }
        return user
}