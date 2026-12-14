const mongoose = require('mongoose');

const programRegistrationSchema = new mongoose.Schema(
  {
    program: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Program',
      required: true,
      index: true,
    },
    programmeTitle: {
      type: String,
      required: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      maxlength: 40,
    },
    ageRange: {
      type: String,
      required: true,
      trim: true
    },
    community: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    consentAt: {
      type: Date,
      required: true,
    },
    gender: {
      type: String,
      required: true,
      trim: true,
      maxlength: 10,
    },
    attended: {
      type: Boolean,
      default: false,
    },
    isActive: {
    type: Boolean,
    default: true,
  },
  },
  { timestamps: true },
);

programRegistrationSchema.index({ program: 1, email: 1 }, { unique: true });

programRegistrationSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.__v;
  return obj;
};

module.exports = mongoose.model('ProgramRegistration', programRegistrationSchema);
