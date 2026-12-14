const mongoose = require('mongoose');
const programModel = require('../models/program.model');
const registrationModel = require('../models/programRegistration.model');

class ProgramRegistrationService {
  async register(programId, registrationData) {
    if (!mongoose.Types.ObjectId.isValid(programId)) {
      const err = new Error('Invalid programme ID');
      err.status = 400;
      throw err;
    }

    const program = await programModel.findById(programId);
    if (!program) {
      const err = new Error('Programme not found');
      err.status = 404;
      throw err;
    }

    if (!['Pending', 'Ongoing'].includes(program.status)) {
      const err = new Error('Registration is closed for this programme');
      err.status = 400;
      throw err;
    }
    if (new Date(program.endDate).toISOString().slice(0, 10) < new Date().toISOString().slice(0, 10)) {
      const err = new Error('Registration is closed for this programme');
      err.status = 400;
      throw err;
    }

    const { fullName, email, phone, community, consent, gender, ageRange } = registrationData;
    const existingRegistration = await registrationModel.findOne({ program: programId, email });
    if (existingRegistration) {
      const err = new Error('This email is already registered for this programme');
      err.status = 400;
      throw err;
    }
    if (
      typeof fullName !== 'string' || !fullName.trim() || typeof email !== 'string' || !email.trim() ||
      typeof phone !== 'string' || !phone.trim() || typeof community !== 'string' || !community.trim() ||
      typeof gender !== 'string' || !gender.trim() || typeof ageRange !== 'string' || !ageRange.trim() ||
      consent !== true
    ) {
      const err = new Error('Please provide all required details and consent to be contacted');
      err.status = 400;
      throw err;
    }

    return registrationModel.create({
      program: programId,
      programmeTitle: program.title,
      fullName,
      email,
      phone,
      community,
      gender,
      ageRange,
      consentAt: new Date(),
    });
  }

  async getAllProgramParticipants(query = {}) {
    const {
      page = 1,
      limit = 10,
      search = '',
      status,
      fullName,
      community,
      attended,
      isActive,
      programmeTitle,
    } = query;
    const skip = (page - 1) * limit;
    const filter = {};

    if (String(search).trim()) {
      filter.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { community: { $regex: search, $options: 'i' } },
        { programmeTitle: { $regex: search, $options: 'i' } },
        { attended: attended },
      ];
    }
    if (status) {
      filter.status = status;
    }
    if (isActive === 'true' || isActive === true) {
      filter.isActive = true;
    } else if (isActive === 'false' || isActive === false) {
      filter.isActive = false;
    }
    if (fullName) {
      filter.fullName = fullName;
    }
    if (community) {
      filter.community = community;
    }
    if (programmeTitle && programmeTitle !== 'All') {
      const safeTitle = String(programmeTitle).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.programmeTitle = { $regex: safeTitle, $options: 'i' };
    }
    if (attended) {
      filter.attended = attended;
    }

    const [registrations, total] = await Promise.all([
      registrationModel.find(filter).skip(skip).limit(Number(limit)).sort({ createdAt: -1 }),
      registrationModel.countDocuments(filter),
    ]);

    return {
      registrations: registrations.map((registration) => registration.toJSON()),
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getByProgram(programId) {
    if (!mongoose.Types.ObjectId.isValid(programId)) {
      const err = new Error('Invalid programme ID');
      err.status = 400;
      throw err;
    }

    const program = await programModel.findById(programId);
    if (!program) {
      const err = new Error('Programme not found');
      err.status = 404;
      throw err;
    }

    const registrations = await registrationModel.find({ program: programId }).sort({ createdAt: -1 });
    const attended = registrations.filter((registration) => registration.attended).length;

    return {
      registrations: registrations.map((registration) => registration.toJSON()),
      counts: {
        registered: registrations.length,
        attended,
      },
    };
  }

  async deleteProgramParticipant (id) {
    const registration = await registrationModel.deleteOne({ _id: id });
    if(!registration) {
      const err = new Error('Registration not found');
      err.status = 404;
      throw err;
    }
    return { message: 'Registration deleted successfully', id };
  }

  async updateProgramParticipant (id, updateData) {
    const registration = await registrationModel.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true },
    );
    if (!registration) {
      const err = new Error('Registration not found');
      err.status = 404;
      throw err;
    }
    return registration.toJSON();
  }

  async setAttendance(registrationId, attended) {
    if (!mongoose.Types.ObjectId.isValid(registrationId)) {
      const err = new Error('Invalid registration ID');
      err.status = 400;
      throw err;
    }

    if (typeof attended !== 'boolean') {
      const err = new Error('Attendance must be true or false');
      err.status = 400;
      throw err;
    }

    const registration = await registrationModel.findByIdAndUpdate(
      registrationId,
      { attended },
      { new: true, runValidators: true },
    );
    if (!registration) {
      const err = new Error('Registration not found');
      err.status = 404;
      throw err;
    }

    return registration.toJSON();
  }
}

module.exports = new ProgramRegistrationService();
