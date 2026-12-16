
const materials = require('../model/materialModel')
const fs = require('fs')
const pdf = require('pdf-parse')

//upload material
exports.uploadMaterialController = async (req, res, next) => {
    try {
        const { title, description } = req.body

        if (!title || !req.file) {
            return res.status(400).json({
                success: false,
                message: 'Title and PDF are required'
            })
        }

        const pdfData = await pdf(fs.readFileSync(req.file.path))

        if (!pdfData.text.trim()) {
            fs.unlinkSync(req.file.path)
            return res.status(400).json({
                success: false,
                message: 'Unable to extract text from this PDF'
            })
        }

        const newMaterial = new materials({
            title,
            description,
            fileName: req.file.originalname,
            filePath: req.file.path,
            extractedText: pdfData.text,
            userId: req.user.userId
        })

        await newMaterial.save()

        res.status(201).json({
            success: true,
            message: 'Study material uploaded successfully',
            data: newMaterial
        })
    }
    catch (err) {
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path)
        }
        next(err)
    }
}

//get student materials
exports.getMaterialsController = async (req, res, next) => {
    try {
        const allMaterials = await materials.find({
            userId: req.user.userId
        }).select('-extractedText')

        res.status(200).json({
            success: true,
            data: allMaterials
        })
    }
    catch (err) {
        next(err)
    }
}

//delete material
exports.deleteMaterialController = async (req, res, next) => {
    try {
        const material = await materials.findOne({
            _id: req.params.id,
            userId: req.user.userId
        })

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
            materialId: req.params.id,
            userId: req.user.userId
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


//secure pdf downloading
//we should not expose the uploads folder publicly because students' study materials are private.
//download material
exports.downloadMaterialController = async (req, res, next) => {
    try {
        const material = await materials.findOne({
            _id: req.params.id,
            userId: req.user.userId
        })

        if (!material || !fs.existsSync(material.filePath)) {
            return res.status(404).json({
                success: false,
                message: 'File not found'
            })
        }

        res.download(material.filePath, material.fileName)
    }
    catch (err) {
        next(err)
    }
}