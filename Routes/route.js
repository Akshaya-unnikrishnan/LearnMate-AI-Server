
const express = require('express')
const router = express.Router()

const userController = require('../controllers/userController')
const materialController = require('../controllers/materialController')
const aiController = require('../controllers/aiController')
const adminController = require('../controllers/adminController')

const authMiddleware = require('../middleware/authMiddleware')
const adminMiddleware = require('../middleware/adminMiddleware')
const multerMiddleware = require('../middleware/multerMiddleware')
const chatController = require('../controllers/chatController') //chatbot
//user routes
router.post('/register', userController.registerController)
router.post('/login', userController.loginController)
router.get('/profile', authMiddleware, userController.getUserController)

//student material routes
router.post('/materials', authMiddleware, multerMiddleware.single('file'), materialController.uploadMaterialController)
router.get('/materials', authMiddleware, materialController.getMaterialsController)
router.delete('/materials/:id', authMiddleware, materialController.deleteMaterialController)
//related to secure downloading
router.get('/materials/download/:id', authMiddleware, materialController.downloadMaterialController)
//AI routes
router.get('/summary/:id', authMiddleware, aiController.generateSummaryController)
router.post('/quiz/:id', authMiddleware, aiController.generateQuizController)
router.post('/quiz/submit/:id', authMiddleware, aiController.submitQuizController)
router.get('/quiz-history', authMiddleware, aiController.getQuizHistoryController)
router.post('/ai-tutor', authMiddleware, aiController.aiTutorController)
router.post('/study-plan', authMiddleware, aiController.generateStudyPlanController)

//chatbot routes
router.post('/chat', authMiddleware, chatController.sendChatController)
router.get('/chat-history', authMiddleware, chatController.getChatHistoryController)
router.delete('/chat-history', authMiddleware, chatController.clearChatHistoryController)

//admin routes
router.get('/admin/users', authMiddleware, adminMiddleware, adminController.getAllUsersController)
router.delete('/admin/users/:id', authMiddleware, adminMiddleware, adminController.deleteUserController)
router.get('/admin/materials', authMiddleware, adminMiddleware, adminController.getAllMaterialsController)
router.delete('/admin/materials/:id', authMiddleware, adminMiddleware, adminController.adminDeleteMaterialController)

module.exports = router