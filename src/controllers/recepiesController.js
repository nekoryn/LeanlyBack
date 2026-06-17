import { recepiesPost, recepiesGet, recepiesDelete, recipesUpdate } from '../services/recepiesService.js'
import { recepiesSchema } from '../validation/recepiesValidation.js'

export const recepiesPostControll = async (req, res) => {
    try {
        const validatedData = recepiesSchema.parse(req.body)
        const result = await recepiesPost(req.user.userId, req.file, validatedData)
    
        return res.status(200).json({
            message: result
        })
    } catch(err) {
        if (err.name === 'ZodError') {
            return res.status(422).json({
                issues: err.issues.map(e => ({
                    field: e.path[0],
                    message: e.message
                }))
            })
        }


        return res.status(500).json({
            message: 'Внутренняя ошибка сервера, попробуйте позже.'
        })
    }
}

export const recepiesGetControll = async (req, res) => {
    try {
        const result = await recepiesGet()
    
        return res.status(200).json(
            result
        )
    } catch(err) {
        if (err.name === 'appErr') {
            return res.status(err.statusCode).json({
                message: err.message
            })
        }

        return res.status(500).json({
            message: 'Внутренняя ошибка сервера попробуйте позже!'
        })
    }
}

export const recepiesDeleteControll = async (req, res) => {
    try {
        const result = await recepiesDelete(req.user.userId, req.params.rid)

        return res.status(200).json({
            message: 'Успех! Рецепт удален!'
        })
    } catch (err) {
        return res.status(500).json({
            message: 'Внутренняя ошибка сервера, попробуйте позже.'
        })
    }
}

export const recipesUpdateControll = async (req, res) => {
    try {
        const validatedData = recepiesSchema.parse(req.body);
        const result = await recipesUpdate(req.user.userId, req.params.rid, req.file, validatedData)

        return res.status(200).json({
            message: result
        })
    } catch (err) {
        if (err.name === 'ZodError') {
            return res.status(422).json({
                issues: err.issues.map(e => ({
                    field: e.path[0],
                    message: e.message
                }))
            })
        }

        if (err.name === 'appErr') {
            return res.status(err.statusCode).json({
                message: err.message
            })
        }

        return res.status(500).json({
            message: 'Внутренняя ошибка сервера, попробуйте позже.'
        })
    }
}