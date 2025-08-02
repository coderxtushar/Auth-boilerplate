const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const dotenv = require("dotenv");
dotenv.config();

mongoose.connect(process.env.MONGO_URI)
        .then(()=>{
            console.log("Mongo DB connected");
        })
        .catch((e)=> console.error('Error encountered: ', err));

const userSchema = new mongoose.Schema({
  name : {
    type : String,
    required : [true, 'Enter your name'],
    trim : true,
  },
  email:{
    type: String,
    required : [true, 'Enter your e-mail'],
    trim : true,
  },
  password : {
    type : String,
    required : [true, 'Enter the password'],
    minLength : 6,
    select : false,   // Prevents accidental exposure of a user's pwd in a database(used as a security feature)
  },
  role : {
    type : String,
    enum : ["user", "admin"],
    default : "user",
  },
  createdAt : {
    type : Date,
    default : Date.now,
  },
});

// Hashes the password before saving in a DB
userSchema.pre('save', async function(next){
  if(!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
})

userSchema.methods.comparePassword = async function(userPassword){
  return await bcrypt.compare(userPassword, this.password);
}

const User = mongoose.model('User', userSchema);
module.exports = User;