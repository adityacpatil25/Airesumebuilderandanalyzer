import { Router } from 'express'
import { getStats, listUsers, deleteUser } from '../controllers/admin.controller.js'
import { protect } from '../middleware/auth.middleware.js'
import { authorize } from '../middleware/role.middleware.js'

const router = Router()

router.use(protect, authorize('admin')) // only logged-in admins get past this line

router.get('/stats', getStats)
router.get('/users', listUsers)
router.delete('/users/:id', deleteUser)

export default router