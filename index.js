
// require('dotenv').config()

// const express = require('express')
// const cors = require('cors')
// const connectDB = require('./config/db')
// const router = require('./Routes/route')
// const errorMiddleware = require('./middleware/errorMiddleware')
// const fs = require('fs')

// const learnMateServer = express()

// connectDB()

// if (!fs.existsSync('./uploads')) {
//     fs.mkdirSync('./uploads')
// }

// learnMateServer.use(cors())
// learnMateServer.use(express.json())
// // learnMateServer.use('/uploads', express.static('./uploads'))
// learnMateServer.use(router)

// learnMateServer.get('/', (req, res) => {
//     res.send('<h1 style=color:brown>LearnMate AI server started successfully!!!</h1>')
// })

// learnMateServer.use(errorMiddleware)

// const PORT = process.env.PORT || 3000

// learnMateServer.listen(PORT, () => {
//     console.log(`LearnMate AI server started at PORT: ${PORT}`)
// })


require('dotenv').config()

const dns = require('node:dns')
dns.setServers(['8.8.8.8', '8.8.4.4'])

const express = require('express')
const cors = require('cors')
const router = require('./Routes/route')
require('./config/db')

const errorMiddleware = require('./middleware/errorMiddleware')
const fs = require('fs')

const learnMateServer = express()

if (!fs.existsSync('./uploads')) {
    fs.mkdirSync('./uploads')
}

learnMateServer.use(cors())
learnMateServer.use(express.json())

learnMateServer.use(router)

learnMateServer.use(errorMiddleware)

const PORT = process.env.PORT || 3000

learnMateServer.listen(PORT, () => {
    console.log(`LearnMate AI server started at PORT: ${PORT}`)
})

learnMateServer.get('/', (req, res) => {
    res.status(200).send('<h1 style=color:brown>LearnMate AI server started successfully!!!</h1>')
})
