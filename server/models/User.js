const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema({
  tag: { type: String, default: 'Home' },
  street: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  pincode: { type: String, required: true },
  isDefault: { type: Boolean, default: false },
});

const favoriteSchema = new mongoose.Schema({
  pizzaId: { type: String },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  description: { type: String },
  type: { type: String, enum: ['preset', 'custom'], default: 'preset' },
  image: { type: String },
  base: { type: Object },
  sauce: { type: Object },
  cheese: { type: Object },
  veggies: { type: Array },
});

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    isVerified: { type: Boolean, default: false },
    verificationToken: String,
    resetPasswordToken: String,
    resetPasswordExpire: Date,
    addresses: [addressSchema],
    favorites: [favoriteSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);