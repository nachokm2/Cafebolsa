const router = require('express').Router();
const ctrl   = require('../controllers/reportsController');
router.get('/by-hour',          ctrl.getSalesByHour);
router.get('/top-products',     ctrl.getTopProducts);
router.get('/daily-revenue',    ctrl.getDailyRevenue);
router.get('/price-chart/:id',  ctrl.getPriceChart);
module.exports = router;
