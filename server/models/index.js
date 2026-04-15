import User from './User.js';
import Category from './Category.js';
import Service from './Service.js';
import Master from './Master.js';
import ServiceMaster from './ServiceMaster.js';
import Appointment from './Appointment.js';
import Favorite from './Favorite.js';
import Review from './Review.js';
import ScheduleOverride from './ScheduleOverride.js';
import CategoryMaster from './CategoryMaster.js';

User.hasMany(Appointment, { foreignKey: 'userId' });
Appointment.belongsTo(User, { foreignKey: 'userId' });

User.hasOne(Master, { foreignKey: 'userId' });
Master.belongsTo(User, { foreignKey: 'userId' });

Service.belongsTo(Category, { foreignKey: 'categoryId' });
Category.hasMany(Service, { foreignKey: 'categoryId' });

Service.belongsToMany(Master, { through: ServiceMaster, foreignKey: 'serviceId' });
Master.belongsToMany(Service, { through: ServiceMaster, foreignKey: 'masterId' });

Category.belongsToMany(Master, { through: CategoryMaster, foreignKey: 'categoryId' });
Master.belongsToMany(Category, { through: CategoryMaster, foreignKey: 'masterId' });

Appointment.belongsTo(Service, { foreignKey: 'serviceId' });
Appointment.belongsTo(Master, { foreignKey: 'masterId' });

Favorite.belongsTo(User, { foreignKey: 'userId' });
Favorite.belongsTo(Service, { foreignKey: 'serviceId' });

Review.belongsTo(User, { foreignKey: 'userId' });
Review.belongsTo(Master, { foreignKey: 'masterId' });

ScheduleOverride.belongsTo(Master, { foreignKey: 'masterId' });
CategoryMaster.belongsTo(Master, { foreignKey: 'masterId' });
CategoryMaster.belongsTo(Category, { foreignKey: 'categoryId' });

export {
  User,
  Category,
  Service,
  Master,
  ServiceMaster,
  Appointment,
  Favorite,
  Review,
  ScheduleOverride,
  CategoryMaster
};