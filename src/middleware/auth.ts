import { RequestHandler } from 'express'
import jwt from 'jsonwebtoken'
import { env } from '../config/env'

export type JwtPayload = {
    userId: number
    email: string
}

export const authenticate: RequestHandler = (req, res, next) => {
    const authHeader = req.headers.authorization
    if (!authHeader?.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Authorization token is missing' })
    }

    const token = authHeader.replace('Bearer ', '').trim()
    try {
        const payload = jwt.verify(token, env.jwtSecret) as JwtPayload & jwt.JwtPayload
        req.user = { id: payload.userId, email: payload.email }
        return next()
    } catch (error) {
        return res.status(401).json({ message: 'Invalid or expired token' })
    }
}
