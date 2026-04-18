const router = require('express').Router();
const ctrl   = require('../controllers/cashSessionController');
router.post('/',           ctrl.openSession);
router.put('/:id/close',   ctrl.closeSession);
router.get('/:id/summary', ctrl.getSessionSummary);
module.exports = router;
