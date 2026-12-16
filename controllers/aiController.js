
const materials = require('../model/materialModel')
const quizzes = require('../model/quizModel')




const getAIResponse = async (prompt) => {
    const { GoogleGenAI } = await import('@google/genai')

    const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY
    })

    for (let i = 0; i < 3; i++) {
        try {
            const response = await ai.models.generateContent({
                model: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
                contents: prompt
            })

            return response.text
        }
        catch (err) {
            if (err.status !== 503 || i === 2) {
                throw err
            }

            await new Promise(resolve => setTimeout(resolve, 2000))
        }
    }
}


//generate summary
exports.generateSummaryController = async (req, res, next) => {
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

        const prompt = `
        You are an educational assistant.
        Summarize the following study material.
        Include:
        1. Short introduction
        2. Important topics
        3. Key points
        4. Important definitions
        5. Short conclusion

        Use simple language and clear headings.
        Only use information from the given material.

        STUDY MATERIAL:
        ${material.extractedText.slice(0, 30000)}
        `

        const summary = await getAIResponse(prompt)

        res.status(200).json({
            success: true,
            message: 'Summary generated successfully',
            data: summary
        })
    }
    catch (err) {
        next(err)
    }
}

//generate quiz
exports.generateQuizController = async (req, res, next) => {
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

        const prompt = `
        Create 5 multiple choice questions from this study material.
        Return ONLY valid JSON in this format:
        {
            "questions": [
                {
                    "question": "Question",
                    "options": ["A", "B", "C", "D"],
                    "answer": "Correct option text",
                    "explanation": "Short explanation"
                }
            ]
        }

        Make sure every answer exactly matches one option.
        Do not include markdown code blocks.

        MATERIAL:
        ${material.extractedText.slice(0, 30000)}
        `

        const result = await getAIResponse(prompt)
        const cleanResult = result.replace(/```json|```/g, '').trim()
        const quizData = JSON.parse(cleanResult)

        if (!quizData.questions || quizData.questions.length === 0) {
            throw new Error('Unable to generate quiz')
        }

        const newQuiz = new quizzes({
            userId: req.user.userId,
            materialId: material._id,
            title: material.title,
            questions: quizData.questions,
            totalQuestions: quizData.questions.length
        })

        await newQuiz.save()

        res.status(201).json({
            success: true,
            message: 'Quiz generated successfully',
            data: {
                quizId: newQuiz._id,
                title: newQuiz.title,
                questions: newQuiz.questions.map((item, index) => ({
                    _id: item._id,
                    question: item.question,
                    options: item.options
                }))
            }
        })
    }
    catch (err) {
        next(err)
    }
}

//submit quiz
exports.submitQuizController = async (req, res, next) => {
    try {
        const { answers } = req.body

        const quiz = await quizzes.findOne({
            _id: req.params.id,
            userId: req.user.userId
        })

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: 'Quiz not found'
            })
        }

        if (quiz.attempted) {
            return res.status(400).json({
                success: false,
                message: 'This quiz has already been submitted'
            })
        }

        if (!Array.isArray(answers) || answers.length !== quiz.questions.length) {
            return res.status(400).json({
                success: false,
                message: 'Please answer all questions'
            })
        }

        let score = 0

        const result = quiz.questions.map((item, index) => {

            const selectedAnswer = item.options[answers[index]]

            const isCorrect = selectedAnswer?.trim() === item.answer?.trim()

            if (isCorrect) {
                score++
            }

            return {
                question: item.question,
                selectedAnswer,
                correctAnswer: item.answer,
                explanation: item.explanation,
                isCorrect
            }
        })

        quiz.score = score
        quiz.attempted = true

        await quiz.save()

        res.status(200).json({
            success: true,
            message: 'Quiz submitted successfully',
            data: {
                score,
                totalQuestions: quiz.totalQuestions,
                percentage: Math.round((score / quiz.totalQuestions) * 100),
                result
            }
        })

    } catch (err) {
        next(err)
    }
}

//get quiz history
exports.getQuizHistoryController = async (req, res, next) => {
    try {
        const history = await quizzes.find({
            userId: req.user.userId,
            attempted: true
        }).select('-questions').sort({ createdAt: -1 })

        res.status(200).json({
            success: true,
            data: history
        })
    }
    catch (err) {
        next(err)
    }
}

//AI tutor
exports.aiTutorController = async (req, res, next) => {
    try {
        const { materialId, question } = req.body

        if (!materialId || !question) {
            return res.status(400).json({
                success: false,
                message: 'Material and question are required'
            })
        }

        const material = await materials.findOne({
            _id: materialId,
            userId: req.user.userId
        })

        if (!material) {
            return res.status(404).json({
                success: false,
                message: 'Material not found'
            })
        }

        const prompt = `
        You are LearnMate AI, a friendly study tutor.
        Answer the student's question using the provided study material.
        Explain in simple language with examples when useful.
        If the answer is not available in the material,
        clearly say that it is not covered in the uploaded material.
        Do not invent information.

        STUDY MATERIAL:
        ${material.extractedText.slice(0, 25000)}

        STUDENT QUESTION:
        ${question}
        `

        const answer = await getAIResponse(prompt)

        res.status(200).json({
            success: true,
            data: answer
        })
    }
    catch (err) {
        next(err)
    }
}

//generate study plan
exports.generateStudyPlanController = async (req, res, next) => {
    try {
        const { subject, topics, days, hoursPerDay } = req.body

        if (!subject || !topics || !days || !hoursPerDay) {
            return res.status(400).json({
                success: false,
                message: 'Please fill all study plan details'
            })
        }

        const prompt = `
        Create a practical ${days}-day study plan.
        Subject: ${subject}
        Topics: ${topics}
        Available study time: ${hoursPerDay} hours per day.

        Include daily topics, activities, revision and practice.
        Format it with clear headings and simple language.
        `

        const plan = await getAIResponse(prompt)

        res.status(200).json({
            success: true,
            data: plan
        })
    }
    catch (err) {
        next(err)
    }
}