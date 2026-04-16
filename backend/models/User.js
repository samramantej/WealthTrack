const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['client', 'admin'], default: 'client' },
  cashBalance: { type: Number, default: 0 },
  age: { type: Number },
  occupation: { type: String },
  address: { type: String },
  annualIncome: { type: Number },
  profilePic: { type: String },
  gender: { type: String, enum: ['male', 'female'], default: 'male' },
}, { timestamps: true });

userSchema.pre('save', async function() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  console.log('Comparing:', candidatePassword, 'with hash:', this.password);
  const result = await bcrypt.compare(candidatePassword, this.password);
  console.log('Result:', result);
  return result;
};

module.exports = mongoose.model('User', userSchema);