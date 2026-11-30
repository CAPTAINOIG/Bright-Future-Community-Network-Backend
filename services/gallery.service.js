const cloudinary = require("../config/cloudinary");
const activityModel = require("../models/activity.model");
const galleryModel = require("../models/gallery.model");

class galleryService {
  async uploadToCloudinary(file) {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { folder: "bfcn/gallery" },
        (error, result) => {
          if (error) reject(error);
          else resolve(result.secure_url);
        },
      );
      uploadStream.end(file.buffer);
    });
  }

  async uploadImages(files = []) {
    if (!files.length) return [];
    return Promise.all(files.map((file) => this.uploadToCloudinary(file)));
  }

  parseExistingImages(value) {
    if (!value) return [];
    if (Array.isArray(value)) return value.filter(Boolean);
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed.filter(Boolean) : [];
    } catch {
      return [];
    }
  }

  normalizeTags(tags) {
    if (Array.isArray(tags)) return tags.filter(Boolean);
    if (typeof tags === "string" && tags.trim() !== "") {
      return tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
    }
    return [];
  }

  async createGallery(galleryData, files = []) {
    const {
      title,
      altText,
      caption,
      tags,
      type,
      category,
      credits,
      uploadedBy,
      status,
      images,
      uploadDate,
      likes,
      comment,
      views,
    } = galleryData;

    if (!title || !caption || !type || !altText || !uploadedBy) {
      const err = new Error(
        "Title, caption, type, alt text and uploader are required",
      );
      err.status = 400;
      throw err;
    }

    const uploadedImages = await this.uploadImages(files);
    const gallery = await galleryModel.create({
      title,
      altText,
      caption,
      tags: this.normalizeTags(tags),
      type,
      category,
      credits,
      uploadedBy,
      status: typeof status === "string" && status.trim() === "" ? undefined : status,
      images: [...this.parseExistingImages(images), ...uploadedImages],
      uploadDate,
      likes,
      comment,
      views,
    });
    await activityModel.create({
      type: "gallery",
      content: `New Gallery created: ${title}`,
      performedBy: "Admin",
      relatedId: gallery._id,
    });
    return gallery.toJSON();
  }

  async getGallery(query = {}) {
    const { search = "", page = 1, limit = 10, status, title, category, type } = query;
    const skip = (page - 1) * limit;
    const filter = {};
    if (typeof search === "string" && search.trim()) {
      const term = search.trim();
      filter.$or = [
        { title: { $regex: term, $options: "i" } },
        { caption: { $regex: term, $options: "i" } },
        { uploadedBy: { $regex: term, $options: "i" } },
        { type: { $regex: term, $options: "i" } },
        { tags: { $regex: term, $options: "i" } },
      ];
    }
    if (title) filter.title = title;
    if (status) filter.status = status;
    if (category) filter.category = category;
    if (type) filter.type = type;
    const [gallery, total] = await Promise.all([
      galleryModel
        .find(filter)
        .skip(skip)
        .limit(Number(limit))
        .sort({ createdAt: -1 }),
      galleryModel.countDocuments(filter),
    ]);
    return {
      gallery: gallery.map((v) => v.toJSON()),
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getGalleryById(id) {
    const gallery = await galleryModel.findById(id);
    if (!gallery) {
      const err = new Error("Gallery not found");
      err.status = 404;
      throw err;
    }
    return gallery.toJSON();
  }

  async deleteGallery(id) {
    const gallery = await galleryModel.findByIdAndDelete(id);
    if (!gallery) {
      const err = new Error("Gallery not found");
      err.status = 404;
      throw err;
    }
    return gallery.toJSON();
  }

  async updateGallery(id, updateData, files = []) {
    const gallery = await galleryModel.findById(id);
    if (!gallery) {
      const err = new Error("Gallery not found");
      err.status = 404;
      throw err;
    }
    const { status, existingImages, ...rest } = updateData;
    const uploadedImages = await this.uploadImages(files);
    if (typeof status === 'string' && status.trim() !== '') {
      gallery.status = status;
    }
    if (rest.tags !== undefined) {
      rest.tags = this.normalizeTags(rest.tags);
    }
    Object.assign(gallery, rest);
    if (existingImages !== undefined) {
      gallery.images = [...this.parseExistingImages(existingImages), ...uploadedImages];
    } else if (uploadedImages.length) {
      gallery.images = [...gallery.images, ...uploadedImages];
    }
    await gallery.save();
    await activityModel.create({
      type: "gallery",
      content: `Gallery updated successfully: ${gallery.title}`,
      performedBy: "Admin",
      relatedId: gallery._id,
    });
    return gallery.toJSON();
  }
}

module.exports = new galleryService();
