const contactService = require("../services/contact.service");
const asyncHandler = require("../utils/asyncHandler");
const ResponseHandler = require("../utils/responseHandler");

const createContact = asyncHandler(async(req, res) => {
  const contact = await contactService.createContact(req.body);
  return ResponseHandler.created(res, contact, 'Contact created successfully');
});

const getAllContact = asyncHandler(async(req, res) => {
  const contact = await contactService.getAllContact(req.query);
  return ResponseHandler.success(res, contact, 'Contact retrieved successfully');
});

const getContactById = asyncHandler(async(req, res) => {
  const contact = await contactService.getContactById(req.params.id);
  return ResponseHandler.success(res, contact, 'Contact retrieved successfully');
});

const updateContact = asyncHandler(async(req, res) => {
  const contact = await contactService.updateContact(req.params.id, req.body);
  return ResponseHandler.success(res, contact, 'Contact updated successfully');
});

const replyContact = asyncHandler(async(req, res) => {
  const contact = await contactService.replyContact(req.params.id, req.body);
  return ResponseHandler.success(res, contact, 'Contact replied successfully');
});

const deleteContact = asyncHandler(async(req, res) => {
  const contact = await contactService.deleteContact(req.params.id);
  return ResponseHandler.success(res, contact, 'Contact deleted successfully');
});

module.exports = {
  createContact,
  getAllContact,
  getContactById,
  updateContact,
  deleteContact,
  replyContact,
};
