import { Model, Brand } from '../../prisma/generated/client'

export const formatModel = (model: Model) => ({
    id: model.id,
    title: model.title,
    vin: model.vin,
    reserved: model.reserved,
    createdAt: model.createdAt,
    updatedAt: model.updatedAt,
})

export type BrandWithModels = Brand & {
    models: Model[]
}

export const formatBrand = (brand: BrandWithModels) => ({
    id: brand.id,
    title: brand.title,
    description: brand.description,
    createdAt: brand.createdAt,
    updatedAt: brand.updatedAt,
    models: brand.models.map(formatModel),
})
