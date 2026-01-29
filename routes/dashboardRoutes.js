const router = require('express').Router();
const { protect } = require('../middlewares/authMiddleware');
const { getDashboardData } = require('../controllers/dashboardController');

router.get('/', protect, getDashboardData);
module.exports = router;