const express = require('express');
const router = express.Router();
const patientController = require('../controllers/patientController');
const multer = require('multer');
const path = require('path');

// Multer storage config
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});

const upload = multer({ storage: storage });

router.get('/dashboard-stats', patientController.getDashboardStats);
router.get('/', patientController.getAllPatients);
router.get('/scans', patientController.getAllScans);
router.post('/', patientController.createPatient);
router.post('/:id/scans', upload.single('image'), patientController.addScan);
// NEW: Suggestion Route
router.post('/:id/suggestion', patientController.getPatientSuggestion);
// NEW: Patient Details Route
// NEW: Patient Details Route
router.get('/:id', patientController.getPatientDetails);
router.delete('/:id', patientController.deletePatient);

// NEW: Scan Comparison Route
router.post('/compare', patientController.compareScans);

// NEW: AI Chat Route
const chatController = require('../controllers/chatController');
router.post('/chat', chatController.chatWithAI);

module.exports = router;
