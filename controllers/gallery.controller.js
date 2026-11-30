const galleryService = require("../services/gallery.service");
const asyncHandler = require("../utils/asyncHandler");
const ResponseHandler = require("../utils/responseHandler");


const createGallery = asyncHandler(async(req, res) =>  {
    const result = await galleryService.createGallery(req.body, req.files || [])
    return ResponseHandler.success(res, result, 'Gallery created successfully', 200 )
})

const getAllGallery = asyncHandler(async (req, res) => {
    const result = await galleryService.getGallery(req.query)
    ResponseHandler.success(res, result, 'Gallery retrieved successfully', 200);
})

const getGalleryById = asyncHandler(async (req, res) => {
    const result = await galleryService.getGalleryById(req.params.id)
    ResponseHandler.success(res, result, 'Gallery retrieved successfully', 200);
})

const updateGallery = asyncHandler(async (req, res) => {
    const result = await galleryService.updateGallery(req.params.id, req.body, req.files || [])
    ResponseHandler.success(res, result, 'Gallery updated successfully', 200);
})

const deleteGallery = asyncHandler(async (req, res) => {
    const result = await galleryService.deleteGallery(req.params.id)
    ResponseHandler.success(res, result, 'Gallery deleted successfully', 200);
})  

module.exports = {
    createGallery,
    getAllGallery,
    getGalleryById,
    updateGallery,
    deleteGallery
}
