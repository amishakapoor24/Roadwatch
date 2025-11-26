const express = require('express');
const Report = require('../models/Report');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// POST /api/report - create a report (protected)
router.post('/report', authMiddleware, async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const { from, to, condition, imageUrl } = req.body;
    if (!from || !to || !condition) return res.status(400).json({ message: 'Missing fields' });

    const route = `${from} → ${to}`;
    const postedBy = { id: req.user.id, name: req.user.name, email: req.user.email };

    if (mongoose.connection.readyState === 1) {
      const report = new Report({ from, to, route, condition, imageUrl, postedBy });
      await report.save();
      return res.status(201).json({ message: 'Report created', report });
    }

    // Fallback: store reports in-memory
    global.__RW_REPORTS = global.__RW_REPORTS || [];
    const report = { _id: `mem_${Date.now()}_${Math.random().toString(36).slice(2,8)}`, from, to, route, condition, imageUrl, postedBy, createdAt: new Date().toISOString() };
    global.__RW_REPORTS.unshift(report);
    return res.status(201).json({ message: 'Report created (in-memory)', report });
  } catch (err) {
    console.error('Create report error', err);
    return res.status(500).json({ message: 'Error creating report' });
  }
});

// GET /api/reports - list reports (protected)
router.get('/reports', authMiddleware, async (req, res) => {
  try {
    const mongoose = require('mongoose');
    if (mongoose.connection.readyState === 1) {
      const docs = await Report.find().sort({ createdAt: -1 }).limit(200);
      const reports = docs.map(d => {
        const obj = d.toObject();
        // expose a `route` for clients
        obj.route = obj.route || obj.routeString || '';
        return obj;
      });
      return res.json({ reports });
    }

    global.__RW_REPORTS = global.__RW_REPORTS || [];
    return res.json({ reports: global.__RW_REPORTS });
  } catch (err) {
    console.error('List reports error', err);
    return res.status(500).json({ message: 'Error fetching reports' });
  }
});

// GET /api/myreports - list reports posted by the authenticated user
router.get('/myreports', authMiddleware, async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const userEmail = req.user.email;
    if (mongoose.connection.readyState === 1) {
      const docs = await Report.find({ 'postedBy.email': userEmail }).sort({ createdAt: -1 }).limit(500);
      const reports = docs.map(d => {
        const obj = d.toObject();
        obj.route = obj.route || obj.routeString || '';
        return obj;
      });
      return res.json({ reports });
    }

    global.__RW_REPORTS = global.__RW_REPORTS || [];
    const reports = global.__RW_REPORTS.filter(r => r.postedBy?.email === userEmail);
    return res.json({ reports });
  } catch (err) {
    console.error('My reports error', err);
    return res.status(500).json({ message: 'Error fetching your reports' });
  }
});

// DELETE /api/report/:id - delete a report (protected, only owner)
router.delete('/report/:id', authMiddleware, async (req, res) => {
  try {
    const mongoose = require('mongoose');
    if (mongoose.connection.readyState === 1) {
      const { id } = req.params;
      const report = await Report.findById(id);
      if (!report) return res.status(404).json({ message: 'Report not found' });

      if (report.postedBy.email !== req.user.email) return res.status(403).json({ message: 'Not allowed' });

      await report.remove();
      return res.json({ message: 'Report deleted' });
    }

    // Fallback: in-memory delete
    global.__RW_REPORTS = global.__RW_REPORTS || [];
    const { id } = req.params;
    const idx = global.__RW_REPORTS.findIndex(r => r._id === id);
    if (idx === -1) return res.status(404).json({ message: 'Report not found' });
    const report = global.__RW_REPORTS[idx];
    if (report.postedBy.email !== req.user.email) return res.status(403).json({ message: 'Not allowed' });
    global.__RW_REPORTS.splice(idx,1);
    return res.json({ message: 'Report deleted (in-memory)' });
  } catch (err) {
    console.error('Delete report error', err);
    return res.status(500).json({ message: 'Error deleting report' });
  }
});

module.exports = router;
