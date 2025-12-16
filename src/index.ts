import 'dotenv/config'
import cors, { CorsOptions } from 'cors'
import express, { NextFunction, Request, Response } from 'express'
import { ZodError } from 'zod'
import { env } from './config/env'
import { prisma } from './prisma/client'
import { asyncHandler } from './utils/asyncHandler'
import { authRouter } from './routes/auth'
import { brandRouter } from './routes/brands'

const allowedOrigins = new Set(
    env.corsOrigins)
const corsOptions: CorsOptions = {
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.has(origin)) {
            return callback(null, true)
        }

        return callback(new Error('Not allowed by CORS'))
    },
}



const app = express()
app.use(cors(corsOptions))
app.use(express.json())

app.get(
    '/healthz',
    asyncHandler(async (_req, res) => {
        await prisma.$queryRaw`SELECT 1`
        res.json({ status: 'ok' })
    }),
)

app.use('/auth', authRouter)
app.use('/brands', brandRouter)

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof ZodError) {
        return res.status(400).json({
            message: 'Validation failed',
            issues: err.errors.map((issue) => ({
                path: issue.path.join('.') || undefined,
                message: issue.message,
            })),
        })
    }

    console.error(err)
    return res.status(500).json({ message: 'Internal server error' })
})

const server = app.listen(env.port, () => {
    console.log(`\n🚀 Server ready at: http://localhost:${env.port}`)
})

const shutdown = async () => {
    await prisma.$disconnect()
    server.close(() => process.exit(0))
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
