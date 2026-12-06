const router = require('express').Router();
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const validate = require('../middleware/validate');
const v = require('../validators/employee.validators');
const ctrl = require('../controllers/employee.controller');

router.use(auth); // every route below needs a valid JWT

router.get('/employees', ctrl.list);
router.get('/employees/search', v.searchRules, validate, ctrl.search); // BEFORE /:eid, or "search" is read as an id
router.post('/employees', upload, v.createEmployeeRules, validate, ctrl.create);
router.get('/employees/:eid', v.eidParamRule, validate, ctrl.getOne);
router.put('/employees/:eid', upload, v.eidParamRule, v.updateEmployeeRules, validate, ctrl.update);
router.delete('/employees', v.eidQueryRule, validate, ctrl.remove);

module.exports = router;
