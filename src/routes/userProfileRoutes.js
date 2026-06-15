import express from 'express';
import { userProfileControll } from '../controllers/userProfileController.js'
import { authMiddleware } from '../middleware/userMiddleware.js';

const router = express.Router()


router.get('/:uid', authMiddleware, userProfileControll)


export default router