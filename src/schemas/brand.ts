import { z } from 'zod'

export const brandPayloadSchema = z.object({
    title: z.string().trim().min(1, 'title is required'),
    description: z.string().trim().optional().nullable(),
})

export const brandUpdateSchema = z
    .object({
        title: z.string().trim().min(1).optional(),
        description: z.string().trim().optional().nullable(),
    })
    .refine((val) => Object.keys(val).length > 0, {
        message: 'At least one field must be provided',
    })
