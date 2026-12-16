
const users = require('../model/userModel')
const materials = require('../model/materialModel')
const fs = require('fs')

//get all students
exports.getAllUsersController = async (req, res, next) => {
    try {
        const allUsers = await users.find({
            role: 'student'
        }).select('-password').sort({ createdAt: -1 })

        res.status(200).json({
            success: true,
            data: allUsers
        })
    }
    catch (err) {
        next(err)
    }
}

//get all uploaded materials
exports.getAllMaterialsController = async (req, res, next) => {
    try {
        const allMaterials = await materials.find()
            .select('-extractedText')
            .populate('userId', 'username email')
            .sort({ createdAt: -1 })

        res.status(200).json({
            success: true,
            data: allMaterials
        })
    }
    catch (err) {
        next(err)
    }
}

//delete a material
exports.adminDeleteMaterialController = async (req, res, next) => {
    try {
        const material = await materials.findById(req.params.id)

        if (!material) {
            return res.status(404).json({
                success: false,
                message: 'Material not found'
            })
        }

        if (fs.existsSync(material.filePath)) {
            fs.unlinkSync(material.filePath)
        }

        await materials.findByIdAndDelete(req.params.id)

        await require('../model/quizModel').deleteMany({
            materialId: req.params.id
        })

        res.status(200).json({
            success: true,
            message: 'Material deleted successfully'
        })
    }
    catch (err) {
        next(err)
    }
}

//delete student
exports.deleteUserController = async (req, res, next) => {
    try {
        const user = await users.findOne({
            _id: req.params.id,
            role: 'student'
        })

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            })
        }

        const studentMaterials = await materials.find({
            userId: user._id
        })

        for (const item of studentMaterials) {
            if (fs.existsSync(item.filePath)) {
                fs.unlinkSync(item.filePath)
            }
        }

        await materials.deleteMany({ userId: user._id })
        await require('../model/quizModel').deleteMany({ userId: user._id })
        await users.findByIdAndDelete(user._id)

        res.status(200).json({
            success: true,
            message: 'Student deleted successfully'
        })
    }
    catch (err) {
        next(err)
    }
}