import mongoose from "mongoose";
const userSchema = mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    email:{
type:String,
required:true
    },
    password:{
        type:String,
        required:true
    },
    confirmPassword:{
        type:String,
        required:true
    },
    role:{
        type:String,
        enum:["user","admin"],
        default:"user"
    },
    restPasswordToken:{
        type: String

    },
    restPasswordExpires: {
        type:Date
    }
},{timestamps:true})

const User = mongoose.model("User",userSchema)

export default User