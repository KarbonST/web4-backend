import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../../prisma/generated/client'
import { env } from '../config/env'

const pool = new PrismaPg({ connectionString: env.databaseUrl })
export const prisma = new PrismaClient({ adapter: pool })
