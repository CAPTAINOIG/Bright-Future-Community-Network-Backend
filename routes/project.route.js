const express = require('express');
const {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
  deleteProject,
} = require('../controllers/projects.controller');
const upload = require('../middlewares/upload.middleware');

const router = express.Router();

router.post('/projects', upload.array('images', 10), createProject);
router.get('/projects', getAllProjects);
router.get('/projects/:id', getProjectById);
router.put('/projects/:id', upload.array('images', 10), updateProject);
router.delete('/projects/:id', deleteProject);

module.exports = router;
