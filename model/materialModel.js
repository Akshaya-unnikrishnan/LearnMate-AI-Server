
const mongoose = require('mongoose')

const materialSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: String,
    fileName: String,
    filePath: {
        type: String,
        required: true
    },
    extractedText: {
        type: String,
        required: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users',
        required: true
    }
}, { timestamps: true })

const materials = mongoose.model('materials', materialSchema)

module.exports = materials