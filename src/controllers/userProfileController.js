import { getUserProfile } from '../services/userProfileService.js'


export const userProfileControll = async (req, res) => {
    try {
        const result = await getUserProfile(req.params.uid)

        return res.status(200).json(
            result
        )
    } catch (err) {
        if (err.name === 'appErr') {
            return res.status(err.statusCode).json({
                message: err.message
            })
        }

        return res.status(500).json({
            message: err.message
        })
    }
}