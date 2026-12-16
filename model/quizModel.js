
const mongoose = require('mongoose')

const quizSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users',
        required: true
    },
    materialId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'materials',
        required: true
    },
    title: String,
    questions: [{
        question: String,
        options: [String],
        answer: String,
        explanation: String
    }],
    score: {
        type: Number,
        default: 0
    },
    totalQuestions: {
        type: Number,
        default: 0
    },
    attempted: {
        type: Boolean,
        default: false
    }
}, { timestamps: true })

const quizzes = mongoose.model('quizzes', quizSchema)

module.exports = quizzes