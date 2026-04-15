import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const ScheduleOverride = sequelize.define('ScheduleOverride', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  masterId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Masters',
      key: 'id'
    }
  },
  date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  startTime: {
    type: DataTypes.TIME
  },
  endTime: {
    type: DataTypes.TIME
  },
  breakStart: {
    type: DataTypes.TIME
  },
  breakEnd: {
    type: DataTypes.TIME
  },
  isDayOff: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  reason: {
    type: DataTypes.ENUM('vacation', 'sick', 'custom', 'holiday'),
    defaultValue: 'custom'
  },
  status: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected'),
    defaultValue: 'pending'
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
});

export default ScheduleOverride;