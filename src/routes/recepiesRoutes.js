import express from 'express';
import { authMiddleware } from '../middleware/userMiddleware.js';
import { recepiesPostControll, recepiesGetControll, recepiesDeleteControll, recipesUpdateControll } from '../controllers/recepiesController.js'
import multer from 'multer';

const upload = multer()

const router = express.Router()


router.post('/add', authMiddleware, upload.single('recepie_image'), recepiesPostControll)
router.get('/', recepiesGetControll)
router.delete('/delete/:rid', authMiddleware, recepiesDeleteControll)
router.put('/edit/:rid', authMiddleware, upload.single('recepie_image'), recipesUpdateControll)


export default router