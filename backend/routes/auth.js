const router = require('express').Router();
const ctrl   = require('../controllers/authController');
router.post('/login',  ctrl.login);
router.get('/users',   ctrl.getUsers);
module.exports = router;
