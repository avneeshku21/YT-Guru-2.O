import { Router } from 'express'
import protect from '../middleware/authMiddleware.js'
import { listCertificates, getEligible, generateCertificate, verifyCertificate } from '../controllers/certificateController.js'

const router = Router()

// Public – no auth
router.get('/verify/:certId', verifyCertificate)

// Protected
router.get('/',          protect, listCertificates)
router.get('/eligible',  protect, getEligible)
router.post('/generate', protect, generateCertificate)

export default router
