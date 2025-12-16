import bcrypt from 'bcryptjs'
import { Router } from 'express'
import jwt from 'jsonwebtoken'
import { prisma } from '../prisma/client'
import { env } from '../config/env'
import { registerSchema, loginSchema } from '../schemas/auth'
import { asyncHandler } from '../utils/asyncHandler'
import { formatUser } from '../utils/user'

const router = Router()

const createToken = (userId: number, email: string) =>
    jwt.sign(
        {
            userId,
            email,
        },
        env.jwtSecret,
        { expiresIn: '7d' },
    )

router.post(
    '/register',
    asyncHandler(async (req, res) => {
        const payload = registerSchema.parse(req.body)
        const existingUser = await prisma.user.findUnique({ where: { email: payload.email } })
        if (existingUser) {
            return res.status(409).json({ message: 'User with this email already exists' })
        }

        const hashedPassword = await bcrypt.hash(payload.password, 10)

        const user = await prisma.user.create({
            data: {
                email: payload.email,
                password: hashedPassword,
                name: payload.name?.trim() || null,
            },
        })

        const token = createToken(user.id, user.email)
        res.status(201).json({ token, user: formatUser(user) })
    }),
)

router.post(
    '/login',
    asyncHandler(async (req, res) => {
        const payload = loginSchema.parse(req.body)
        const user = await prisma.user.findUnique({ where: { email: payload.email } })
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' })
        }

        const isValid = await bcrypt.compare(payload.password, user.password)
        if (!isValid) {
            return res.status(401).json({ message: 'Invalid credentials' })
        }

        const token = createToken(user.id, user.email)
        res.json({ token, user: formatUser(user) })
    }),
)

export const authRouter = router
