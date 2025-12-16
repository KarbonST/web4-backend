import { Router } from 'express'
import { Prisma } from '../../prisma/generated/client'
import { prisma } from '../prisma/client'
import { authenticate } from '../middleware/auth'
import { asyncHandler } from '../utils/asyncHandler'
import { brandPayloadSchema, brandUpdateSchema } from '../schemas/brand'
import { modelPayloadSchema, modelUpdateSchema } from '../schemas/model'
import { formatModel, formatBrand } from '../utils/brand'

const router = Router()

router.get(
    '/',
    authenticate,
    asyncHandler(async (req, res) => {
        const page = Math.max(1, Number(req.query.page) || 1)
        const pageSizeRaw = Number(req.query.pageSize) || Number(req.query.limit) || 10
        const pageSize = Math.min(Math.max(1, pageSizeRaw), 100)
        const skip = (page - 1) * pageSize

        const [items, total] = await prisma.$transaction([
            prisma.brand.findMany({
                where: { userId: req.user!.id },
                orderBy: { createdAt: 'desc' },
                skip,
                take: pageSize,
                include: { models: true },
            }),
            prisma.brand.count({ where: { userId: req.user!.id } }),
        ])

        res.json({
            data: items.map(formatBrand),
            meta: {
                page,
                pageSize,
                total,
                totalPages: Math.ceil(total / pageSize) || 1,
            },
        })
    }),
)

router.get(
    '/:id',
    authenticate,
    asyncHandler(async (req, res) => {
        const id = Number(req.params.id)
        if (Number.isNaN(id)) {
            return res.status(400).json({ message: 'Invalid brand id' })
        }

        const brand = await prisma.brand.findFirst({
            where: { id, userId: req.user!.id },
            include: { models: true },
        })

        if (!brand) {
            return res.status(404).json({ message: 'Brand not found' })
        }

        res.json(formatBrand(brand))
    }),
)

router.post(
    '/',
    authenticate,
    asyncHandler(async (req, res) => {
        const payload = brandPayloadSchema.parse(req.body)

        const brand = await prisma.brand.create({
            data: {
                title: payload.title,
                description: payload.description,
                userId: req.user!.id,
            },
            include: { models: true },
        })

        res.status(201).json(formatBrand(brand))
    }),
)

router.put(
    '/:id',
    authenticate,
    asyncHandler(async (req, res) => {
        const id = Number(req.params.id)
        if (Number.isNaN(id)) {
            return res.status(400).json({ message: 'Invalid brand id' })
        }

        const payload = brandUpdateSchema.parse(req.body)

        const existing = await prisma.brand.findFirst({
            where: { id, userId: req.user!.id },
        })

        if (!existing) {
            return res.status(404).json({ message: 'Brand not found' })
        }

        const updateData: Prisma.BrandUpdateInput = {}
        if (payload.title !== undefined) updateData.title = payload.title
        if (payload.description !== undefined) updateData.description = payload.description

        const updated = await prisma.brand.update({
            where: { id },
            data: updateData,
            include: { models: true },
        })

        res.json(formatBrand(updated))
    }),
)

router.delete(
    '/:id',
    authenticate,
    asyncHandler(async (req, res) => {
        const id = Number(req.params.id)
        if (Number.isNaN(id)) {
            return res.status(400).json({ message: 'Invalid brand id' })
        }

        const existing = await prisma.brand.findFirst({ where: { id, userId: req.user!.id } })
        if (!existing) {
            return res.status(404).json({ message: 'Brand not found' })
        }

        await prisma.brand.delete({ where: { id } })
        res.status(204).send()
    }),
)

router.get(
    '/:brandId/models',
    authenticate,
    asyncHandler(async (req, res) => {
        const brandId = Number(req.params.brandId)
        if (Number.isNaN(brandId)) {
            return res.status(400).json({ message: 'Invalid brand id' })
        }

        const brand = await prisma.brand.findFirst({
            where: { id: brandId, userId: req.user!.id },
        })
        if (!brand) {
            return res.status(404).json({ message: 'Brand not found' })
        }

        const page = Math.max(1, Number(req.query.page) || 1)
        const pageSizeRaw = Number(req.query.pageSize) || Number(req.query.limit) || 10
        const pageSize = Math.min(Math.max(1, pageSizeRaw), 100)
        const skip = (page - 1) * pageSize

        const where = { brandId, brand: { userId: req.user!.id } }
        const [models, total] = await prisma.$transaction([
            prisma.model.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                skip,
                take: pageSize,
            }),
            prisma.model.count({ where }),
        ])

        res.json({
            data: models.map(formatModel),
            meta: {
                page,
                pageSize,
                total,
                totalPages: Math.ceil(total / pageSize) || 1,
            },
        })
    }),
)

router.get(
    '/:brandId/models/:modelId',
    authenticate,
    asyncHandler(async (req, res) => {
        const brandId = Number(req.params.brandId)
        const modelId = Number(req.params.modelId)

        if (Number.isNaN(brandId) || Number.isNaN(modelId)) {
            return res.status(400).json({ message: 'Invalid model id' })
        }

        const model = await prisma.model.findFirst({
            where: { id: modelId, brandId, brand: { userId: req.user!.id } },
        })

        if (!model) {
            return res.status(404).json({ message: 'Model not found' })
        }

        res.json(formatModel(model))
    }),
)

router.post(
    '/:brandId/models',
    authenticate,
    asyncHandler(async (req, res) => {
        const brandId = Number(req.params.brandId)
        if (Number.isNaN(brandId)) {
            return res.status(400).json({ message: 'Invalid brand id' })
        }

        const brand = await prisma.brand.findFirst({
            where: { id: brandId, userId: req.user!.id },
        })
        if (!brand) {
            return res.status(404).json({ message: 'Brand not found' })
        }

        const payload = modelPayloadSchema.parse(req.body)

        const model = await prisma.model.create({
            data: {
                title: payload.title,
                vin: payload.vin,
                reserved: payload.reserved ?? false,
                brandId,
            },
        })

        res.status(201).json(formatModel(model))
    }),
)

router.put(
    '/:brandId/models/:modelId',
    authenticate,
    asyncHandler(async (req, res) => {
        const brandId = Number(req.params.brandId)
        const modelId = Number(req.params.modelId)
        if (Number.isNaN(brandId) || Number.isNaN(modelId)) {
            return res.status(400).json({ message: 'Invalid model id' })
        }

        const payload = modelUpdateSchema.parse(req.body)

        const existing = await prisma.model.findFirst({
            where: { id: modelId, brandId, brand: { userId: req.user!.id } },
        })

        if (!existing) {
            return res.status(404).json({ message: 'Model not found' })
        }

        const updateData: Prisma.ModelUpdateInput = {}
        if (payload.title !== undefined) updateData.title = payload.title
        if (payload.vin !== undefined) updateData.vin = payload.vin
        if (payload.reserved !== undefined) updateData.reserved = payload.reserved

        const updated = await prisma.model.update({
            where: { id: modelId },
            data: updateData,
        })

        res.json(formatModel(updated))
    }),
)

router.delete(
    '/:brandId/models/:modelId',
    authenticate,
    asyncHandler(async (req, res) => {
        const brandId = Number(req.params.brandId)
        const modelId = Number(req.params.modelId)
        if (Number.isNaN(brandId) || Number.isNaN(modelId)) {
            return res.status(400).json({ message: 'Invalid model id' })
        }

        const model = await prisma.model.findFirst({
            where: { id: modelId, brandId, brand: { userId: req.user!.id } },
        })

        if (!model) {
            return res.status(404).json({ message: 'Model not found' })
        }

        await prisma.model.delete({ where: { id: modelId } })
        res.status(204).send()
    }),
)

export const brandRouter = router
