import { z } from 'zod'

export const modelPayloadSchema = z.object({
    title: z.string().trim().min(1, 'title is required'),
    vin: z.string().trim().min(1, 'vin is required'),
    reserved: z.boolean().default(false),
})

export const modelUpdateSchema = z
    .object({
        title: z.string().trim().min(1).optional(),
        vin: z.string().trim().min(1).optional(),
        reserved: z.boolean().optional(),
    })
    .refine((val) => Object.keys(val).length > 0, {
        message: 'At least one field must be provided',
    })
