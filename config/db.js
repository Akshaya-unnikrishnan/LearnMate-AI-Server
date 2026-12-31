
// const mongoose = require('mongoose')

// const connectDB = async () => {
//     try {
//         await mongoose.connect(process.env.CONNECTION_STRING)
//         console.log('MongoDB connected successfully')
//     }
//     catch (err) {
//         console.log(err)
//     }
// }

// module.exports = connectDB


const mongoose = require('mongoose')

const connectionString = process.env.CONNECTION_STRING

mongoose.connect(connectionString).then(res => {
    console.log('MongoDB connected successfully')

}).catch(error => {
    console.log('Connection failed', error)
})

