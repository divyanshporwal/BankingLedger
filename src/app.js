const express =  require("express")
const authRoutes = require('./routes/auth.routes')
const cookieParser = require('cookie-parser')
const accountRoutes= require('./routes/account.routes')
const transactionRouter = require('./routes/transaction.routes')

const app = express();

/**
 * Use Routes
 */
app.use(express.json());
app.use(cookieParser())

/**
 * routes required
 */
app.use('/api/auth', authRoutes)
app.use('/api/accounts',accountRoutes)
app.use('/api/transactions',transactionRouter)

module.exports = app;