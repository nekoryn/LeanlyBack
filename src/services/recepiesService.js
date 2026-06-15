import db from "../config/db.js";
import path from 'path'
import sharp from "sharp"
import fs from 'fs/promises'
import { fileURLToPath } from 'url'
import { appErr } from "../validation/appErr.js";

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export const recepiesPost = async (userId, recepie_image, data) => {
    const {
        title,
        description,
        ingredients,
        main_text,
        proteins,
        fats,
        carbs,
        calories
    } = data

    let recepieFilename = ''

    try { 
        if (recepie_image) {
            recepieFilename = `recepie-${Date.now()}-${Math.round(Math.random() * 1E9)}.webp`
    
            const uploadPath = path.join(__dirname, '../public/uploads/recepies', recepieFilename)
    
            await sharp(recepie_image.buffer)
                .resize(800, 800, {fit: 'cover' })
                .webp({ quality: 80 })
                .toFile(uploadPath)
        }

        const result = await db.promise().query(
            `INSERT INTO recepies
            (title, description, ingredients, main_text, proteins, fats, carbs, calories, user_id, recepie_image)
            VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [title, description, ingredients, main_text, proteins, fats, carbs, calories, userId, recepieFilename]
        )

        return 'Рецепт успешно добавлен'
    } catch (err) {
        console.log(err)
        throw 'Внутренняя ошибка сервера попробуйте позже.'
    }
}


export const recepiesGet = async () => {
    try {
        const [result] = await db.promise().query(
            `SELECT 
                r.*, 
                u.nickname, 
                u.user_avatar
            FROM recepies r
            LEFT JOIN users u ON r.user_id = u.uid;`
        )

        if (result.length === 0) {
            throw new appErr('Рецепты не найдены', 404)
        }

        return result
    } catch (err) {
        console.log(err)
        if (err instanceof appErr) {
            throw err
        }

        throw new Error('Внутренняя ошибка сервера, попробуйте позже.')
    }
}


export const recepiesDelete = async (userId, rid) => {
    try {
        const [check] = await db.promise().query(
            `SELECT 
                r.recepie_image, 
                r.user_id AS author_id,
                u.role AS user_role
            FROM recepies r
            LEFT JOIN users u ON u.uid = ?
            WHERE r.rid = ?`,
            [userId, rid]
        );

        if (!check || check.length === 0) {
            throw new Error('Рецепт не найден');
        }

        const recepie_image = check[0].recepie_image ? check[0].recepie_image.trim() : '';    
        const author_id = check[0].user_id;
        const role = check[0].user_role;

        const isAuthor = Number(userId) === Number(author_id);
        const isAdmin = role === 'admin';

        if (!isAuthor && !isAdmin) {
            throw new Error('У вас нет прав на удаление этого рецепта');
        }

        if (recepie_image !== '') {
            const deletePath = path.join(__dirname, '../public/uploads/recepies', recepie_image)

            try {
                await fs.access(deletePath);
                await fs.unlink(deletePath);
                console.log(`Файл ${recepie_image} успешно удален с сервера.`);
            } catch (fileErr) {
                console.log(`Файл не найден на диске, пропускаем удаление: ${deletePath}`);
            }
        }

        await db.promise().query(
            `DELETE FROM recepies WHERE rid = ?`,
            [rid]
        );

        return { message: 'Рецепт успешно удален' };

    } catch (err) {
        console.error('Ошибка в recepiesDelete:', err.message);
        throw err;
    }
};