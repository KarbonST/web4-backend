import express from 'express'

export const asyncHandler = <T extends express.RequestHandler>(handler: T): express.RequestHandler => {
    return (req, res, next) => {
        Promise.resolve(handler(req, res, next)).catch(next)
    }
}
