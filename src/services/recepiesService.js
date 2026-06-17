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
        const author_id = check[0].author_id;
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

export const recipesUpdate = async (userId, rid, recepie_image, data) => {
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
        )

        if (!check || check.length === 0) {
            throw new appErr('Рецепт не найден', 404)
        }

        const oldImage = check[0].recepie_image ? check[0].recepie_image : '';
        const author_id = check[0].author_id;
        const role = check[0].user_role;

        const isAuthor = Number(userId) === Number(author_id);
        const isAdmin = role === 'admin';

        if (!isAuthor && !isAdmin) {
            throw new appErr('У вас нет прав на редактирование этого рецепта', 403);
        }

        let recepieFilename = oldImage;

        if (recepie_image) {
            recepieFilename = `recepie-${Date.now()}-${Math.round(Math.random() * 1E9)}.webp`
            const uploadPath = path.join(__dirname, '../public/uploads/recepies', recepieFilename)
    
            await sharp(recepie_image.buffer)
                .resize(800, 800, { fit: 'cover' })
                .webp({ quality: 80 })
                .toFile(uploadPath);

            if (oldImage) {
                const deletePath = path.join(__dirname, '../public/uploads/recepies', oldImage)
                try {
                    await fs.access(deletePath);
                    await fs.unlink(deletePath);
                } catch (fileErr) {
                    console.log(`Старый файл не найден при обновлении: ${oldImage}`);
                }
            }
        }

        await db.promise().query(
            `UPDATE recepies SET
                title = ?, 
                description = ?,
                ingredients = ?,
                main_text = ?,
                proteins = ?,
                fats = ?,
                carbs = ?,
                calories = ?,
                recepie_image = ?
            WHERE rid = ?`,
            [title, description, ingredients, main_text, proteins, fats, carbs, calories, recepieFilename, rid]
        )
        
        return 'Рецепт обновлен успешно'
    } catch (err) {
        console.error('Ошибка в recepiesUpdate:', err);

        if (err instanceof appErr) {
            throw err
        }

        throw new Error('Внутренняя ошибка сервера, попробуйте позже.');
    }
}