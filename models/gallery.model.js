const mongoose = require("mongoose");

const gallerySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    caption: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      trim: true,
      default: "General",
    },
    altText: {
      type: String,
      required: true,
    },
    credits: {
      type: String,
      required: true,
    },
    uploadedBy: {
      type: String,
      required: true,
    },
    uploadDate: {
      type: Date,
    },
    status: {
      type: String,
      enum: ["pending", "published", "rejected", "archived"],
      default: "pending",
      index: true,
    },
    views: {
      type: Number,
      default: 0,
      min: 0,
    },
    likes: {
      type: Number,
      default: 0,
      min: 0,
    },
    comment: {
      type: String,
      trim: true,
    },
    images: {
    type: [String],
    default: []
  },
    tags: {
    type: [String],
    default: []
  },
  },
  {
    timestamps: true,
  },
);

gallerySchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.__v;
  return obj;
};

module.exports = mongoose.model("gallery", gallerySchema);
