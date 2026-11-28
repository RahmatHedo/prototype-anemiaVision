const { Router } = require('express');
const { asyncHandler } = require('../middlewares/asyncHandler');
const { authenticate, requireRole } = require('../middlewares/auth');
const {
  ALL_ROLES,
  ADMIN_ROLES,
  ADMIN_KADER_ROLES,
  SEKOLAH_ADMIN_ROLES,
} = require('../constants/roles');
const auth = require('../controllers/auth.controller');
const users = require('../controllers/users.controller');
const siswi = require('../controllers/siswi.controller');
const kader = require('../controllers/kader.controller');
const sesiSkrining = require('../controllers/sesiSkrining.controller');
const skrining = require('../controllers/skrining.controller');
const pemberianObat = require('../controllers/pemberianObat.controller');
const minumObat = require('../controllers/minumObat.controller');
const analytics = require('../controllers/analytics.controller');
const ping = require('../controllers/ping.controller');

const router = Router();

router.get('/ping', ping.ping);
router.post('/auth/register', asyncHandler(auth.register));
router.post('/auth/login', asyncHandler(auth.login));

router.use(authenticate);

router.get('/auth/me', asyncHandler(auth.me));
router.put('/auth/profil', asyncHandler(auth.updateProfile));

router.get('/users', requireRole(...ADMIN_ROLES), asyncHandler(users.find));
router.post('/users', requireRole(...ADMIN_ROLES), asyncHandler(users.add));
router.get('/users/:id', requireRole(...ADMIN_ROLES), asyncHandler(users.findById));
router.put('/users/:id', requireRole(...ADMIN_ROLES), asyncHandler(users.update));
router.post('/users/:id/reset-password', requireRole(...ADMIN_ROLES), asyncHandler(users.resetPassword));
router.delete('/users/:id', requireRole(...ADMIN_ROLES), asyncHandler(users.delete));

router.get('/siswi', requireRole(...ALL_ROLES), asyncHandler(siswi.find));
router.get('/siswi/:id', requireRole(...ALL_ROLES), asyncHandler(siswi.findById));

router.get('/kader', requireRole(...ALL_ROLES), asyncHandler(kader.find));
router.get('/kader/:id', requireRole(...ALL_ROLES), asyncHandler(kader.findById));

router.get('/sesi-skrining', requireRole(...ALL_ROLES), asyncHandler(sesiSkrining.find));
router.post('/sesi-skrining', requireRole(...ADMIN_ROLES), asyncHandler(sesiSkrining.add));
router.get('/sesi-skrining/:id', requireRole(...ALL_ROLES), asyncHandler(sesiSkrining.findById));
router.put('/sesi-skrining/:id', requireRole(...ADMIN_ROLES), asyncHandler(sesiSkrining.update));
router.delete('/sesi-skrining/:id', requireRole(...ADMIN_ROLES), asyncHandler(sesiSkrining.delete));

router.get('/skrining', requireRole(...ALL_ROLES), asyncHandler(skrining.find));
router.post('/skrining', requireRole(...ALL_ROLES), asyncHandler(skrining.add));
router.get('/skrining/:id', requireRole(...ALL_ROLES), asyncHandler(skrining.findById));
router.put('/skrining/:id', requireRole(...ADMIN_KADER_ROLES), asyncHandler(skrining.update));
router.delete('/skrining/:id', requireRole(...ADMIN_ROLES), asyncHandler(skrining.delete));

router.get('/pemberian-obat', requireRole(...ALL_ROLES), asyncHandler(pemberianObat.find));
router.post('/pemberian-obat', requireRole(...ADMIN_KADER_ROLES), asyncHandler(pemberianObat.add));
router.get('/pemberian-obat/:id', requireRole(...ALL_ROLES), asyncHandler(pemberianObat.findById));
router.put('/pemberian-obat/:id', requireRole(...ADMIN_KADER_ROLES), asyncHandler(pemberianObat.update));
router.delete('/pemberian-obat/:id', requireRole(...ADMIN_KADER_ROLES), asyncHandler(pemberianObat.delete));

router.get('/minum-obat', requireRole(...ALL_ROLES), asyncHandler(minumObat.find));
router.post('/minum-obat', requireRole('siswi', 'admin'), asyncHandler(minumObat.add));
router.get('/minum-obat/:id', requireRole(...ALL_ROLES), asyncHandler(minumObat.findById));
router.put('/minum-obat/:id', requireRole('siswi', 'admin'), asyncHandler(minumObat.update));
router.delete('/minum-obat/:id', requireRole('siswi', 'admin'), asyncHandler(minumObat.delete));

router.get('/analytics/dashboard', requireRole(...SEKOLAH_ADMIN_ROLES), asyncHandler(analytics.dashboard));
router.get('/analytics/sesi', requireRole(...ALL_ROLES), asyncHandler(analytics.sesi));
router.get('/analytics/kader', requireRole(...ADMIN_KADER_ROLES), asyncHandler(analytics.kader));
router.get('/analytics/siswi/:id', requireRole('kader', ...SEKOLAH_ADMIN_ROLES), asyncHandler(analytics.detailSiswi));

module.exports = router;
