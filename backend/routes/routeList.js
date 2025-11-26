const express = require('express');
const router = express.Router();

// Static list of routes for suggestions — replace or extend as needed
const ROUTES = [
  'Mandi → Kullu',
  'Shimla → Manali',
  'Kullu → Rohtang',
  'Chandigarh → Shimla',
  'Solan → Shimla',
  'Narkanda → Shimla',
  'Tattapani → Mandi'
];

// GET /api/routes
router.get('/routes', (req, res) => {
  res.json({ routes: ROUTES });
});

module.exports = router;
