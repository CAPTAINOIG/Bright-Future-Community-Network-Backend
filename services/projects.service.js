const cloudinary = require('../config/cloudinary');
const projectModel = require("../models/projects.model");
const activityModel = require("../models/activity.model");

class ProjectService {
  async uploadToCloudinary(file) {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { folder: 'bfcn/projects' },
        (error, result) => {
          if (error) reject(error);
          else resolve(result.secure_url);
        }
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

  async createProject(projectData, files = []) {
    const { title, description, status, progress, startDate, endDate, category, projectLead, budget, targetBeneficiaries } = projectData;

    const images = await this.uploadImages(files);

    const project = await projectModel.create({
      title,
      description,
      status: typeof status === 'string' && status.trim() === '' ? undefined : status,
      progress,
      startDate,
      endDate,
      category,
      projectLead,
      budget,
      targetBeneficiaries,
      images,
    });

    await activityModel.create({
      type: 'project_updated',
      content: `New project created: ${title}`,
      performedBy: 'Admin',
      relatedId: project._id,
    });

    return project.toJSON();
  }

  async getAllProjects(query = {}) {
    const { page = 1, limit = 10, search = '', status, category, projectLead } = query;
    const skip = (page - 1) * limit;

    const filter = {};
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }
    if (status) {
      filter.status = status;
    }
    if (category) {
      filter.category = { $in: category };
    }
    if (projectLead) {
      filter.projectLead = projectLead;
    }

    const [projects, total] = await Promise.all([
      projectModel.find(filter).skip(skip).limit(Number(limit)).sort({ createdAt: -1 }),
      projectModel.countDocuments(filter),
    ]);

    return {
      projects: projects.map((p) => p.toJSON()),
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getProjectById(id) {
    const project = await projectModel.findById(id);
    if (!project) {
      const err = new Error('Project not found');
      err.status = 404;
      throw err;
    }
    return project.toJSON();
  }

  async updateProject(id, updateData, files = []) {
    const project = await projectModel.findById(id);
    if (!project) {
      const err = new Error('Project not found');
      err.status = 404;
      throw err;
    }

    const { status, existingImages, ...rest } = updateData;

    const uploadedImages = await this.uploadImages(files);

    if (typeof status === 'string' && status.trim() !== '') {
      project.status = status;
    }

    Object.assign(project, rest);

    if (existingImages !== undefined) {
      project.images = [...this.parseExistingImages(existingImages), ...uploadedImages];
    } else if (uploadedImages.length) {
      project.images = [...project.images, ...uploadedImages];
    }

    await project.save();

    await activityModel.create({
      type: 'project_updated',
      content: `Project updated: ${project.title}`,
      performedBy: 'Admin',
      relatedId: project._id,
    });

    return project.toJSON();
  }

  async deleteProject(id) {
    const project = await projectModel.findByIdAndDelete(id);
    if (!project) {
      const err = new Error('Project not found');
      err.status = 404;
      throw err;
    }
    return { message: 'Project deleted successfully', id: project._id };
  }
}

module.exports = new ProjectService();
