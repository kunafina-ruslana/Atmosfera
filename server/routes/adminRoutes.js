import express from 'express';
import { 
  getUsers, updateUserRole, blockUser,
  createService, updateService, deleteService,
  createCategory, updateCategory, deleteCategory,
  getMasters, createMaster, updateMaster, deleteMaster,
  getMasterSchedule, updateMasterSchedule, createScheduleOverride,
  assignServiceToMaster, removeServiceFromMaster,
  getAllAppointments
} from '../controllers/adminController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { upload, handleUploadError } from '../middleware/upload.js';

const router = express.Router();

router.use(authenticate, authorize('admin'));

// Пользователи
router.get('/users', getUsers);
router.put('/users/:id/role', updateUserRole);
router.put('/users/:id/block', blockUser);

// Услуги с поддержкой загрузки фото
router.post('/services', upload.single('photo'), handleUploadError, createService);
router.put('/services/:id', upload.single('photo'), handleUploadError, updateService);
router.delete('/services/:id', deleteService);

// Категории с поддержкой загрузки фото
router.post('/categories', upload.single('photo'), handleUploadError, createCategory);
router.put('/categories/:id', upload.single('photo'), handleUploadError, updateCategory);
router.delete('/categories/:id', deleteCategory);

// Мастера
router.get('/masters', getMasters);
router.post('/masters', createMaster);
router.put('/masters/:id', updateMaster);
router.delete('/masters/:id', deleteMaster);

// Расписание
router.get('/masters/:id/schedule', getMasterSchedule);
router.put('/masters/:id/schedule', updateMasterSchedule);
router.post('/masters/:id/schedule-overrides', createScheduleOverride);

// Назначение услуг
router.post('/masters/:masterId/services/:serviceId', assignServiceToMaster);
router.delete('/masters/:masterId/services/:serviceId', removeServiceFromMaster);

// Записи
router.get('/appointments', getAllAppointments);

export default router;