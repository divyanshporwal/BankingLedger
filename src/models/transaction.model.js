const mongoose = require("mongoose")

const transanctionSchema = new mongoose.Schema({
    fromAccount:{
        type: mongoose.Schema.Types.ObjectId,
        ref:"user",
        required:[true," Transaction must be associated with from account"],
        index: true
    },
    toAccount:{
        type: mongoose.Schema.Types.ObjectId,
        ref:"user",
        required:[true,"Transaction must be associted with to account"],
        index: true
    },
    status:{
        type:String,
        enum:{
            values:["PENDING", "COMPLETE", "FAILED", "REVERSED"],
            message:"Status must be either PENDING, COMPLETE, FAILED or FAILED"
        },
        default:"PENDING"
    },
    amount:{
        type: Number,
        required:[true, "Amount is required for creating a transaction"],
        min:[0,"Transaction amount cannot be negative"]
    },
    idempotencyKey:{
        type: String,
        required: [true,"Idempodency is required for creating a transaction"],
        index: true,
        unique:true
    }
},{
    timestamps: true
})

const transanctionModel = new mongoose.model("transaction", transanctionSchema);

module.exports = transanctionModel;