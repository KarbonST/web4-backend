import { User } from '../../prisma/generated/client'

export const formatUser = (user: User): Omit<User, 'password' | 'brands'> => ({
    id: user.id,
    email: user.email,
    name: user.name,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
})
