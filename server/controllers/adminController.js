import { User, Service, Category, Master, ScheduleOverride, ServiceMaster, Appointment } from '../models/index.js';
import { upload } from '../middleware/upload.js';

export const getUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] }
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    const user = await User.findByPk(req.params.id);
    
    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }
    
    user.role = role;
    await user.save();
    
    if (role === 'master') {
      const existingMaster = await Master.findOne({ where: { userId: user.id } });
      if (!existingMaster) {
        await Master.create({ userId: user.id });
      }
    }
    
    res.json({ id: user.id, role: user.role });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const blockUser = async (req, res) => {
  try {
    const { isBlocked } = req.body;
    const user = await User.findByPk(req.params.id);
    
    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }
    
    user.isBlocked = isBlocked;
    await user.save();
    
    res.json({ id: user.id, isBlocked: user.isBlocked });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const createService = async (req, res) => {
  try {
    const service = await Service.create(req.body);
    res.status(201).json(service);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updateService = async (req, res) => {
  try {
    const service = await Service.findByPk(req.params.id);
    if (!service) {
      return res.status(404).json({ error: 'Услуга не найдена' });
    }
    
    const updateData = {
      name: req.body.name,
      description: req.body.description,
      duration: req.body.duration,
      price: req.body.price,
      categoryId: req.body.categoryId
    };
    
    // Обработка фото
    if (req.file) {
      // Удаляем старое фото если есть
      if (service.photo) {
        const oldPhotoPath = path.join(process.cwd(), 'uploads', service.photo);
        if (fs.existsSync(oldPhotoPath)) {
          fs.unlinkSync(oldPhotoPath);
        }
      }
      updateData.photo = req.file.filename;
    }
    
    await service.update(updateData);
    res.json(service);
  } catch (error) {
    console.error('Ошибка обновления услуги:', error);
    res.status(500).json({ error: error.message });
  }
};

export const deleteService = async (req, res) => {
  try {
    const service = await Service.findByPk(req.params.id);
    if (!service) {
      return res.status(404).json({ error: 'Услуга не найдена' });
    }
    
    await service.destroy();
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const createCategory = async (req, res) => {
  try {
    const category = await Category.create(req.body);
    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updateCategory = async (req, res) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) {
      return res.status(404).json({ error: 'Категория не найдена' });
    }
    
    await category.update(req.body);
    res.json(category);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) {
      return res.status(404).json({ error: 'Категория не найдена' });
    }
    
    await category.destroy();
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getMasters = async (req, res) => {
  try {
    const masters = await Master.findAll({
      include: [{ model: User, attributes: ['firstName', 'lastName', 'email'] }]
    });
    res.json(masters);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const createMaster = async (req, res) => {
  try {
    const master = await Master.create(req.body);
    res.status(201).json(master);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updateMaster = async (req, res) => {
  try {
    const master = await Master.findByPk(req.params.id);
    if (!master) {
      return res.status(404).json({ error: 'Мастер не найден' });
    }
    
    await master.update(req.body);
    res.json(master);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteMaster = async (req, res) => {
  try {
    const master = await Master.findByPk(req.params.id);
    if (!master) {
      return res.status(404).json({ error: 'Мастер не найден' });
    }
    
    await master.destroy();
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getMasterSchedule = async (req, res) => {
  try {
    const master = await Master.findByPk(req.params.id);
    if (!master) {
      return res.status(404).json({ error: 'Мастер не найден' });
    }
    
    const overrides = await ScheduleOverride.findAll({
      where: { masterId: master.id }
    });
    
    res.json({
      scheduleSettings: master.scheduleSettings,
      overrides
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updateMasterSchedule = async (req, res) => {
  try {
    const master = await Master.findByPk(req.params.id);
    if (!master) {
      return res.status(404).json({ error: 'Мастер не найден' });
    }
    
    master.scheduleSettings = req.body;
    await master.save();
    
    res.json(master.scheduleSettings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const createScheduleOverride = async (req, res) => {
  try {
    const override = await ScheduleOverride.create({
      masterId: req.params.id,
      ...req.body
    });
    
    res.status(201).json(override);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const assignServiceToMaster = async (req, res) => {
  try {
    await ServiceMaster.create({
      masterId: req.params.masterId,
      serviceId: req.params.serviceId
    });
    
    res.status(201).json({ message: 'Услуга назначена мастеру' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const removeServiceFromMaster = async (req, res) => {
  try {
    await ServiceMaster.destroy({
      where: {
        masterId: req.params.masterId,
        serviceId: req.params.serviceId
      }
    });
    
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.findAll({
      include: [
        { model: User, attributes: ['firstName', 'lastName', 'email'] },
        { model: Service },
        { model: Master, include: [{ model: User, attributes: ['firstName', 'lastName'] }] }
      ],
      order: [['dateTime', 'DESC']]
    });
    
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};