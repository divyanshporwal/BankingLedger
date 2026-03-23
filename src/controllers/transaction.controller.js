const transactionModel = require('../models/transaction.model')
const ledgerModel = require('../models/ledger.model')
const accountModel = require('../models/account.model')
const emailService = require('../services/email.service')
const userModel = require('../models/user.model')
const { default: mongoose } = require('mongoose')

/**
 * Create a new transaction
 * The 10 step transfer flow
    * 1.Validate request
    * 2.Validate idempotency key
    * 3.Check amount status
    * 4.Derive sender balance to ledger
    * 5.Create transaction
    * 6.Create DEBIT ledger entry
    * 7.Create CREDIT ledger entry
    * 8.Mark transaction COMPLETED
    * 9.Commit Mongodb session
    * 10.Send email notification
 */

const createTransaction = async(req,res)=>{
    const {fromAccount, toAccount,status, amount,idempotencyKey} = req.body;
    if(!fromAccount || !toAccount || !amount || !idempotencyKey){
        return res.status(400).json({
            message: "FromAccount, ToAccount, Amount and idempotency Key is required"
        })
    }

    const fromUserAccount = await accountModel.findOne({
        _id: fromAccount
    })

    const toUserAccount = await accountModel.findOne({
        _id: toAccount
    })

    if(!fromUserAccount || !toUserAccount){
        return res.status(404).json({
            message: "Invalid toAccount or fromAccount"
        })
    }

    const isTransactionAlreadyExists = await transactionModel.findOne({
        idempotencyKey: idempotencyKey
    })


    if(isTransactionAlreadyExists){
        if(isTransactionAlreadyExists.status ==="COMPLETED"){
            return res.status(200).json({
                message :"Transaction Already processed ",
                transaction: isTransactionAlreadyExists
            })
        }
        if(isTransactionAlreadyExists.status === "PENDING"){
            return res.status(200).json({
                message:"Transaction is still processing "
            })
        }
        if(isTransactionAlreadyExists.status === "FAILED"){
            return res.status(500).json({
                message: "transaction processing failed , please retry"
            })
        }
        if(isTransactionAlreadyExists.status === "REVERSED"){
            return res.status(500).json({
                message: "transaction is reversed , please retry"
            })
        }
    }

    /**
     * checking account status
     */
    if(fromUserAccount.status!=="ACTIVE" || toUserAccount.status!=="ACTIVE"){
        return res.status(400).json({
            message: "Both fromAccount and toAccount must be ACTICE to process transaction"
        })
    }

    /***
     * derive sender balance from ledger
     */

    const balance = await fromUserAccount.getBalance(); 

    if(amount > balance){
        return res.status(400).json({
            message: ` Insufficient balance. Current balance is ${balance}. Requested amount is ${amount}`
        })
    }


    /**
     * Creating transaction (PENDING)
     */
    const session = await mongoose.startSession();
    session.startTransaction();

    const transaction = new transactionModel({
        fromAccount,
        toAccount,
        amount,
        idempotencyKey,
        status:"PENDING"
    })

    const debitLedgerEntry = await ledgerModel.create([{
        account: fromAccount,
        amount: amount,
        transaction: transaction._id,
        type: "DEBIT"
    }],{session})

    const creditLedgerEntry = await ledgerModel.create([{
        account: toAccount,
        amount: amount,
        transaction: transaction._id,
        type: "CREDIT"
    }],{session})

    transaction.status="COMPLETED"
    await transaction.save({session})

    await session.commitTransaction()
    session.endSession()

    /**
     * send email
     */
    await emailService.sendTransactionEmail(
        req.user.email,
        req.user.name,
        amount,
        toAccount
    )

    res.status(200).json({
        message:"Transaction completed successfully",
        transaction: transaction
    })
}

const createInitialFundsTransaction = async(req,res)=>{
    const {toAccount, amount, idempotencyKey} = req.body;
    if(!toAccount || !amount || !idempotencyKey){
        return res.status(400).json({
            message: "toAccount, amount and idempotencyKey are required"
        })
    }

    const toUserAccount = await accountModel.findOne({
        _id: toAccount
    })

    if(!toUserAccount){
        return res.status(400).json({
            message: "Invalid toUser Account"
        })
    }

    const fromUserAccount = await accountModel.findOne({
        user: req.user._id
    })

    if(!fromUserAccount){
        return res.status(400).json({
            message: "System user account not found"
        })
    }

    const session = await mongoose.startSession();
    session.startTransaction();

    const transaction = new transactionModel({
        fromAccount: fromUserAccount._id,
        toAccount,
        amount,
        idempotencyKey,
        status:"PENDING"
    })

    const creditLedgerEntry = await ledgerModel.create([{
        account: toAccount,
        amount: amount,
        transaction: transaction._id,
        type: "CREDIT" 
    }],{session})

    const debitLedgerEntry = await ledgerModel.create([{
        account: fromUserAccount._id,
        amount: amount,
        transaction: transaction._id,
        type: "DEBIT"
    }],{session})

    

    transaction.status= "COMPLETE"
    await transaction.save({session})

    await session.commitTransaction()
    session.endSession()

    res.status(200).json({
        message:"Initial transaction fund completed successfully",
        transaction: transaction
    })
}

module.exports = {
    createTransaction,
    createInitialFundsTransaction
}

