import { Router } from 'express'
import protect from '../middleware/authMiddleware.js'
import { getGoal, upsertGoal } from '../controllers/goalController.js'

const router = Router()
router.use(protect)

router.get('/',  getGoal)
router.put('/',  upsertGoal)

export default router
