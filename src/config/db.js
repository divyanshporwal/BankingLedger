const mongoose = require("mongoose")

const connectDB = async()=>{
    await mongoose.connect(process.env.MONGO_URI)
    .then(()=>{
        console.log("Db connected")
    })
    .catch((error)=>{
        console.log("Db connection Error: ",error);
        process.exit(1); // server ko yahi par band kar denge
    })
}

module.exports = connectDB;