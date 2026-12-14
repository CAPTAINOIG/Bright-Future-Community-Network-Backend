const jwt = require("jsonwebtoken");
const contactModel = require("../models/contact.model");
const activityModel = require("../models/activity.model");
const emailService = require("./email.service");
const config = require("../config");
const logger = require("../utils/logger");

class contactService {
  generateToken(user) {
    return jwt.sign(
      {
        id: user._id,
        email: user.email,
      },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn },
    );
  }
  async createContact(data) {
    const {
      fullname,
      email,
      phone,
      subject,
      message,
      category,
      priority,
      status,
    } = data;
    if (!email) {
      const err = new Error("Email is required");
      err.status = 400;
      throw err;
    }
    if (!phone) {
      const err = new Error("Phone number is required");
      err.status = 400;
      throw err;
    }
    if (!message) {
      const err = new Error("Message is required");
      err.status = 400;
      throw err;
    }
    const user = await contactModel.create(data);
    await activityModel.create({
      type: "contact_registered",
      content: `New contact registered: ${fullname}`,
      performedBy: fullname,
      relatedId: user._id,
    });
    setImmediate(async () => {
      try {
        await emailService.sendContactEmail(email, fullname);
      } catch (err) {
        logger.error("Contact email failed (background):", err);
      }
    });
    const token = this.generateToken(user);
    return {
      token,
      user: user.toJSON(),
    };
  }

  async getAllContact(query = {}) {
    const { page = 1, search = "", limit = 10, category, fullname, email, status, priority } = query;
    const filter = {};
    const term = (search || "").trim();

    if (term) {
      filter.$or = [
        { fullname: { $regex: term, $options: "i" } },
        { email: { $regex: term, $options: "i" } },
        { phone: { $regex: term, $options: "i" } },
        { subject: { $regex: term, $options: "i" } },
        { message: { $regex: term, $options: "i" } },
        { category: { $regex: term, $options: "i" } },
      ];
    }
    if (category) {
      filter.category = category;
    }
    if (fullname) {
      filter.fullname = fullname;
    }
    if (email) {
      filter.email = email;
    }
    if (status) {
      filter.status = status;
    }
    if (priority) {
      filter.priority = priority;
    }

    const skip = (page - 1) * limit;
    const parsedLimit = parseInt(limit, 10);
    if (isNaN(parsedLimit) || parsedLimit <= 0) {
      const err = new Error("Limit must be a positive integer");
      err.status = 400;
      throw err;
    }
    const [contacts, total] = await Promise.all([
      contactModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parsedLimit),

      contactModel.countDocuments(filter),
    ]);

    return {
      contacts,
      pagination: {
        page: page,
        limit: limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async replyContact(id, data) {
    const { replyMessage, replySubject } = data;
    if (!replyMessage) {
      const err = new Error("Reply message is required");
      err.status = 400;
      throw err;
    }
    const contact = await contactModel.findById(id);
    if (!contact) {
      const err = new Error("Contact id not found");
      err.status = 404;
      throw err;
    }

    contact.replyMessage = replyMessage;
    contact.repliedAt = new Date();
    contact.status = "Replied";
    await contact.save();

    const subject = replySubject || `Re: ${contact.subject}`;

    setImmediate(async () => {
      try {
        await emailService.sendContactReplyEmail(
          contact.email,
          contact.fullname,
          subject,
          replyMessage,
        );
      } catch (err) {
        logger.error("Contact reply email failed (background):", err);
      }
    });

    return contact.toJSON();
  }
  
  async getContactById(id) {
    const contact = await contactModel.findById(id);
    if (!contact) {
      const err = new Error("Contact id not found");
      err.status = 404;
      throw err;
    }
    return contact.toJSON();
  }

  async updateContact(id, data) {
    const contact = await contactModel.findByIdAndUpdate(id, data, {
      new: true,
    });
    if (!contact) {
      const err = new Error("Contact id not found");
      err.status = 404;
      throw err;
    }
    return contact.toJSON();
  }

  async deleteContact(id) {
    const contact = await contactModel.findByIdAndDelete(id);
    if (!contact) {
      const err = new Error("Contact id not found");
      err.status = 404;
      throw err;
    }
    return { message: "Contact deleted successfully", id: contact._id };
  }
}

module.exports = new contactService();
