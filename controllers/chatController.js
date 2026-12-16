
const chats = require('../model/chatModel')

//send chatbot message
exports.sendChatController = async (req, res, next) => {
    try {
        const { question } = req.body
        const userId = req.user.userId

        if (!question || !question.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Please enter your question'
            })
        }

        //find existing conversation
        let chat = await chats.findOne({ userId })

        if (!chat) {
            chat = new chats({
                userId,
                messages: []
            })
        }

        //use recent conversation for context
        const previousMessages = chat.messages.slice(-12)

        const conversation = previousMessages.map(item => {
            return `${item.role}: ${item.content}`
        }).join('\n')

        const prompt = `
        You are LearnMate AI, a helpful and friendly AI assistant.

        Answer the user's questions clearly and accurately.
        You can answer general questions, educational questions,
        programming questions, science, mathematics and other topics.

        Explain difficult concepts in simple language.
        Provide examples and code when necessary.
        Remember the conversation context when answering follow-up questions.

        Previous conversation:
        ${conversation}

        User question:
        ${question}
        `

        //Gemini AI
        const { GoogleGenAI } = await import('@google/genai')

        const ai = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY
        })

        const response = await ai.models.generateContent({
            model: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
            contents: prompt
        })

        const answer = response.text

        //save conversation
        chat.messages.push(
            { role: 'user', content: question.trim() },
            { role: 'assistant', content: answer }
        )

        await chat.save()

        res.status(200).json({
            success: true,
            message: 'Answer generated successfully',
            data: {
                answer,
                messages: chat.messages
            }
        })

    } catch (error) {
        next(error)
    }
}


//get chatbot history
exports.getChatHistoryController = async (req, res, next) => {
    try {
        const chat = await chats.findOne({
            userId: req.user.userId
        })

        res.status(200).json({
            success: true,
            data: chat ? chat.messages : []
        })

    } catch (error) {
        next(error)
    }
}


//clear chatbot history
exports.clearChatHistoryController = async (req, res, next) => {
    try {
        await chats.findOneAndUpdate(
            { userId: req.user.userId },
            { $set: { messages: [] } }
        )

        res.status(200).json({
            success: true,
            message: 'Chat history cleared successfully'
        })

    } catch (error) {
        next(error)
    }
}
