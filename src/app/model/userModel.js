import mongoose from 'mongoose';
import bcrypt from "bcryptjs";
const userSchema = new mongoose.Schema({
  firstname: {
    type: String,
    required: [true,'Please provide valid firstname']
  },
  lastname: {
    type: String,
    required: [true,'Please provide valid lastname']
  },
  email: {
    type: String,
    required: [true,'Please provide valid email'],
    unique: true,
  },
  password: {
    type: String,
    required: [true,'Please provide valid Password']
  },
  isVerified:{
    type:Boolean,
    default:false,
  },
  role:{
    type:String,
    enum:['user','admin'],
    default: 'user', 
  }

});


userSchema.pre('save', async function (next) {
   
    if (!this.isModified('password')) return next();
  
    try {
      const salt = await bcrypt.genSalt(10); // salt rounds
      this.password = await bcrypt.hash(this.password, salt);
      next();
    } catch (err) {
      next(err);
    }
  });
  const User = mongoose.models.users || mongoose.model('users', userSchema);
export default User;
