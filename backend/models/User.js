import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true },
  mobile: { type: String },
  role: { 
    type: String, 
    required: true, 
    enum: ['super_admin', 'inventory_admin', 'support_exec', 'customer'] 
  },
  roleTitle: { type: String, required: true },
  accessLevel: { type: String, required: true },
  password: { type: String, required: true }
}, {
  timestamps: true
});

const User = mongoose.models.User || mongoose.model('User', userSchema);
export default User;
