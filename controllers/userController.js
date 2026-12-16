
const users = require('../model/userModel')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

//register
exports.registerController = async (req, res, next) => {
    const { username, email, password } = req.body

    try {
        if (!username || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please fill all fields'
            })
        }

        const existingUser = await users.findOne({ email })

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'User already exists'
            })
        }

        const hashedPassword = await bcrypt.hash(password, 10)

        const newUser = new users({
            username,
            email,
            password: hashedPassword,
            role: 'student'
        })

        await newUser.save()

        res.status(201).json({
            success: true,
            message: 'Registration successful'
        })
    }
    catch (err) {
        next(err)
    }
}

//login
exports.loginController = async (req, res, next) => {
    const { email, password } = req.body

    try {
        const user = await users.findOne({ email })

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            })
        }

        const isMatch = await bcrypt.compare(password, user.password)

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Incorrect password'
            })
        }

        const token = jwt.sign(
            { userId: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        )

        res.status(200).json({
            success: true,
            message: 'Login successful',
            data: {
                token,
                user: {
                    id: user._id,
                    username: user.username,
                    email: user.email,
                    role: user.role
                }
            }
        })
    }
    catch (err) {
        next(err)
    }
}

//get logged in user
exports.getUserController = async (req, res, next) => {
    try {
        const user = await users.findById(req.user.userId).select('-password')

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            })
        }

        res.status(200).json({
            success: true,
            data: user
        })
    }
    catch (err) {
        next(err)
    }
}