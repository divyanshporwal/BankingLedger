const mongoose = require("mongoose")

const ledgerSchema = new mongoose.Schema({
    account:{
        type: mongoose.Schema.Types.ObjectId,
        ref:"account",
        required:[true,"Ledger must be associated with a account"],
        index: true,
        immutable:true
    },
    amount:{
        type: Number,
        required: [true,"Amount is required for creating a ledger entry"],
        immutable: true
    },
    transaction: {
        type: mongoose.Schema.Types.ObjectId,
        ref:"transaction",
        required:[true,"Ledger must be associated with a transaction"],
        index: true,
        immutable: true
    },
    type:{
        type: String,
        enum: {
            values:["CREDIT", "DEBIT"],
            message:"Type can either be CREDIT  or DEBIT"
        },
        required:[true," Ledge type is required"],
        immutable: true
    }
},{
    timestamps:true,
})

function preventLedgerModifiction(){
    throw new Error("Ledge entries are immutable or deleted");
}

ledgerSchema.pre('findOneAndUpdate', preventLedgerModifiction);
ledgerSchema.pre('updateOne', preventLedgerModifiction);
ledgerSchema.pre('deleteOne', preventLedgerModifiction);
ledgerSchema.pre('remove', preventLedgerModifiction);
ledgerSchema.pre('deleteMany ',preventLedgerModifiction);
ledgerSchema.pre('updateMany',preventLedgerModifiction);
ledgerSchema.pre('findOneAndUpdate',preventLedgerModifiction);
ledgerSchema.pre('findOneAndReplace',preventLedgerModifiction)

const ledgerModel = mongoose.model('ledger', ledgerSchema)

module.exports = ledgerModel