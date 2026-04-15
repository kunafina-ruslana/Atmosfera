import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: 'postgres',
    logging: false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
);

// Функция для проверки подключения
export const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Подключение к PostgreSQL установлено успешно');
    return true;
  } catch (error) {
    console.error('❌ Ошибка подключения к PostgreSQL:', error.message);
    console.log('\nВозможные решения:');
    console.log('1. Убедитесь, что PostgreSQL установлен и запущен');
    console.log('2. Проверьте данные в файле .env');
    console.log('3. Создайте базу данных salon_db');
    console.log('4. Запустите PostgreSQL сервер\n');
    return false;
  }
};

export default sequelize;