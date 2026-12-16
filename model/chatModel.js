
const mongoose = require('mongoose')

const chatSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users',
        required: true,
        unique: true
    },
    messages: [
        {
            role: {
                type: String,
                enum: ['user', 'assistant'],
                required: true
            },
            content: {
                type: String,
                required: true
            }
        }
    ]
}, { timestamps: true })

const chats = mongoose.model('chats', chatSchema)

module.exports = chats
