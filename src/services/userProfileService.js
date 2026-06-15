import db from "../config/db.js";
import { appErr } from "../validation/appErr.js";

export const getUserProfile = async (uid) => {
    try {
        const res = await db.promise().query(
            `SELECT nickname, userWeight, userHeight, userAge, gender, activity, goal, goalWeight, user_avatar FROM users
            WHERE uid = ?`,
            [uid]
        )

        if (res.length === 0) {
            throw new appErr('Пользователь не найден!', 404)
        }

        return res[0]
    } catch (err) {
        console.log(err)

        if (err instanceof appErr) {
            throw err
        }

        throw new Error('Внутренняя ошибка сервера, попробуйте позже.')
    }
}