const requireEnv = (key: keyof NodeJS.ProcessEnv) => {
    const value = process.env[key]
    if (!value) {
        throw new Error(`${key} is not set`)
    }

    return value
}

const defaultCorsOrigins = [
    'http://localhost:5173',
    'http://localhost:3000',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:3000',
    'https://www.cars.ru',
]

const parseCorsOrigins = () => {
    const raw = process.env.CORS_ORIGINS
    if (!raw) {
        return defaultCorsOrigins
    }

    return raw
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean)
}

export const env = {
    databaseUrl: requireEnv('DATABASE_URL'),
    jwtSecret: requireEnv('JWT_SECRET'),
    port: Number(process.env.PORT) || 3000,
    corsOrigins: parseCorsOrigins(),
}
