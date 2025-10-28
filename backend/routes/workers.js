const express = require('express');
const jwt = require('jsonwebtoken');
const Worker = require('../models/Worker');
const Report = require('../models/Report');

const router = express.Router();

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// Get all workers (officers only)
router.get('/', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'officer') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const workers = await Worker.find()
      .populate('assignedReports', 'title status')
      .sort({ name: 1 });

    res.json({ workers });
  } catch (error) {
    console.error('Get workers error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create a new worker (officers only)
router.post('/', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'officer') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { name, email, phone, skills } = req.body;

    // Check if worker already exists
    const existingWorker = await Worker.findOne({ email });
    if (existingWorker) {
      return res.status(400).json({ message: 'Worker with this email already exists' });
    }

    const worker = new Worker({
      name,
      email,
      phone,
      skills: skills || []
    });

    await worker.save();

    res.status(201).json({
      message: 'Worker created successfully',
      worker
    });
  } catch (error) {
    console.error('Create worker error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single worker
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'officer') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const worker = await Worker.findById(req.params.id)
      .populate('assignedReports', 'title status location')
      .populate('completedReports', 'title completedAt');

    if (!worker) {
      return res.status(404).json({ message: 'Worker not found' });
    }

    res.json({ worker });
  } catch (error) {
    console.error('Get worker error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update worker
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'officer') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { name, email, phone, skills, status } = req.body;

    const worker = await Worker.findById(req.params.id);
    if (!worker) {
      return res.status(404).json({ message: 'Worker not found' });
    }

    worker.name = name || worker.name;
    worker.email = email || worker.email;
    worker.phone = phone || worker.phone;
    worker.skills = skills || worker.skills;
    worker.status = status || worker.status;

    await worker.save();

    res.json({
      message: 'Worker updated successfully',
      worker
    });
  } catch (error) {
    console.error('Update worker error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Assign report to worker
router.post('/:id/assign-report', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'officer') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { reportId } = req.body;

    const worker = await Worker.findById(req.params.id);
    const report = await Report.findById(reportId);

    if (!worker) {
      return res.status(404).json({ message: 'Worker not found' });
    }

    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    // Add report to worker's assigned reports
    if (!worker.assignedReports.includes(reportId)) {
      worker.assignedReports.push(reportId);
      await worker.save();
    }

    // Update report
    report.assignedTo = req.params.id;
    report.assignedBy = req.user.id;
    report.status = 'assigned';
    await report.save();

    res.json({
      message: 'Report assigned to worker successfully',
      worker,
      report
    });
  } catch (error) {
    console.error('Assign report to worker error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Complete report for worker
router.post('/:id/complete-report', authenticateToken, async (req, res) => {
  try {
    const { reportId } = req.body;

    const worker = await Worker.findById(req.params.id);
    const report = await Report.findById(reportId);

    if (!worker) {
      return res.status(404).json({ message: 'Worker not found' });
    }

    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    // Remove from assigned reports and add to completed
    worker.assignedReports = worker.assignedReports.filter(id => id.toString() !== reportId);
    worker.completedReports.push(reportId);
    worker.totalReports += 1;
    await worker.save();

    // Update report
    report.status = 'completed';
    report.completedAt = new Date();
    await report.save();

    res.json({
      message: 'Report completed successfully',
      worker,
      report
    });
  } catch (error) {
    console.error('Complete report error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
