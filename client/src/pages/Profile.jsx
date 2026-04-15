import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { FiUser, FiHeart, FiCalendar, FiEdit2, FiTrash2, FiClock, FiDollarSign, FiUserCheck, FiPhone, FiMail, FiLock, FiSave } from 'react-icons/fi';
import styles from './Profile.module.css';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    birthDate: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });
  const [favorites, setFavorites] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        birthDate: user.birthDate ? user.birthDate.split('T')[0] : '',
        phone: user.phone || '',
        password: '',
        confirmPassword: ''
      });
    }
    fetchFavorites();
    fetchAppointments();
  }, [user]);

  const fetchFavorites = async () => {
    try {
      const response = await axios.get('/api/favorites');
      setFavorites(response.data);
    } catch (error) {
      console.error('Ошибка загрузки избранного:', error);
    }
  };

  const fetchAppointments = async () => {
    try {
      const response = await axios.get('/api/appointments/me');
      setAppointments(response.data);
    } catch (error) {
      console.error('Ошибка загрузки записей:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password && formData.password !== formData.confirmPassword) {
      setError('Пароли не совпадают');
      return;
    }
    
    const updateData = {
      firstName: formData.firstName,
      lastName: formData.lastName,
      birthDate: formData.birthDate,
      phone: formData.phone
    };
    
    if (formData.password) {
      updateData.password = formData.password;
    }
    
    try {
      await updateProfile(updateData);
      setMessage('Профиль успешно обновлен');
      setError('');
      setFormData({ ...formData, password: '', confirmPassword: '' });
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка обновления');
      setMessage('');
      setTimeout(() => setError(''), 3000);
    }
  };

  const removeFavorite = async (serviceId) => {
    try {
      await axios.delete(`/api/favorites/${serviceId}`);
      fetchFavorites();
      setMessage('Удалено из избранного');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Ошибка удаления из избранного:', error);
    }
  };

  const cancelAppointment = async (id) => {
    if (window.confirm('Вы уверены, что хотите отменить эту запись?')) {
      try {
        await axios.put(`/api/appointments/${id}/cancel`);
        fetchAppointments();
        setMessage('Запись успешно отменена');
        setTimeout(() => setMessage(''), 3000);
      } catch (error) {
        console.error('Ошибка отмены записи:', error);
        setError('Не удалось отменить запись');
        setTimeout(() => setError(''), 3000);
      }
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'pending': return 'Ожидает подтверждения';
      case 'confirmed': return 'Подтверждена';
      case 'cancelled': return 'Отменена';
      case 'completed': return 'Завершена';
      default: return status;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return '#ffc107';
      case 'confirmed': return '#28a745';
      case 'cancelled': return '#dc3545';
      case 'completed': return '#17a2b8';
      default: return '#6c757d';
    }
  };

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Личный кабинет</h2>
      
      {message && <div className={styles.success}>{message}</div>}
      {error && <div className={styles.error}>{error}</div>}
      
      <div className={styles.tabs}>
        <button 
          className={`${styles.tab} ${activeTab === 'profile' ? styles.active : ''}`}
          onClick={() => setActiveTab('profile')}
        >
          <FiUser /> Мои данные
        </button>
        <button 
          className={`${styles.tab} ${activeTab === 'favorites' ? styles.active : ''}`}
          onClick={() => setActiveTab('favorites')}
        >
          <FiHeart /> Избранное <span className={styles.badge}>{favorites.length}</span>
        </button>
        <button 
          className={`${styles.tab} ${activeTab === 'appointments' ? styles.active : ''}`}
          onClick={() => setActiveTab('appointments')}
        >
          <FiCalendar /> Мои записи <span className={styles.badge}>{appointments.filter(a => a.status !== 'cancelled').length}</span>
        </button>
      </div>

      {/* Вкладка: Мои данные */}
      {activeTab === 'profile' && (
        <div className={styles.profileCard}>
          <form onSubmit={handleSubmit}>
            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label><FiUser /> Имя</label>
                <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} required />
              </div>
              <div className={styles.formGroup}>
                <label><FiUser /> Фамилия</label>
                <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} required />
              </div>
              <div className={styles.formGroup}>
                <label><FiCalendar /> Дата рождения</label>
                <input type="date" name="birthDate" value={formData.birthDate} onChange={handleChange} required />
              </div>
              <div className={styles.formGroup}>
                <label><FiPhone /> Телефон</label>
                <input type="tel" name="phone" value={formData.phone} onChange={handleChange} required />
              </div>
              <div className={styles.formGroup}>
                <label><FiMail /> Email</label>
                <input type="email" value={user?.email} disabled className={styles.disabledInput} />
              </div>
              <div className={styles.formGroup}>
                <label><FiLock /> Новый пароль</label>
                <input type="password" name="password" value={formData.password} onChange={handleChange} placeholder="Оставьте пустым, если не меняете" />
              </div>
              <div className={styles.formGroup}>
                <label><FiLock /> Подтверждение пароля</label>
                <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} />
              </div>
            </div>
            <button type="submit" className={styles.saveBtn}>
              <FiSave /> Сохранить изменения
            </button>
          </form>
        </div>
      )}

      {/* Вкладка: Избранное */}
      {activeTab === 'favorites' && (
        <div>
          {favorites.length === 0 ? (
            <div className={styles.emptyState}>
              <FiHeart className={styles.emptyIcon} />
              <p>У вас пока нет избранных услуг</p>
              <Link to="/catalog">
                <button className={styles.emptyBtn}>Перейти к каталогу услуг</button>
              </Link>
            </div>
          ) : (
            <div className={styles.grid}>
              {favorites.map(fav => (
                <div key={fav.id} className={styles.favoriteCard}>
                  {fav.Service?.photo && (
                    <div className={styles.imageWrapper}>
                      <img src={`http://localhost:5000/uploads/${fav.Service.photo}`} alt={fav.Service.name} />
                    </div>
                  )}
                  <div className={styles.cardContent}>
                    <h3>{fav.Service?.name}</h3>
                    <p className={styles.description}>{fav.Service?.description?.substring(0, 100)}...</p>
                    <div className={styles.cardDetails}>
                      <span><FiClock /> {fav.Service?.duration} мин</span>
                      <span><FiDollarSign /> {fav.Service?.price} ₽</span>
                    </div>
                    <div className={styles.cardActions}>
                      <Link to={`/services/${fav.Service?.id}`}>
                        <button className={styles.detailsBtn}>Подробнее</button>
                      </Link>
                      <button onClick={() => removeFavorite(fav.Service?.id)} className={styles.removeBtn}>
                        <FiTrash2 /> Удалить
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Вкладка: Мои записи */}
      {activeTab === 'appointments' && (
        <div>
          {appointments.length === 0 ? (
            <div className={styles.emptyState}>
              <FiCalendar className={styles.emptyIcon} />
              <p>У вас пока нет записей</p>
              <Link to="/catalog">
                <button className={styles.emptyBtn}>Записаться на услугу</button>
              </Link>
            </div>
          ) : (
            <div className={styles.appointmentsList}>
              {appointments.map(apt => {
                const appointmentDate = new Date(apt.dateTime);
                const isPast = appointmentDate < new Date();
                const canCancel = apt.status !== 'cancelled' && apt.status !== 'completed' && !isPast;
                
                return (
                  <div key={apt.id} className={styles.appointmentCard}>
                    <div className={styles.appointmentHeader}>
                      <h3>{apt.Service?.name || 'Услуга'}</h3>
                      <span className={styles.status} style={{ backgroundColor: getStatusColor(apt.status) }}>
                        {getStatusText(apt.status)}
                      </span>
                    </div>
                    
                    <div className={styles.appointmentDetails}>
                      <div className={styles.detailItem}>
                        <FiUserCheck />
                        <span>Мастер: {apt.Master?.User?.firstName} {apt.Master?.User?.lastName}</span>
                      </div>
                      <div className={styles.detailItem}>
                        <FiCalendar />
                        <span>Дата: {appointmentDate.toLocaleDateString('ru-RU')}</span>
                      </div>
                      <div className={styles.detailItem}>
                        <FiClock />
                        <span>Время: {appointmentDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <div className={styles.detailItem}>
                        <FiClock />
                        <span>Длительность: {apt.Service?.duration} минут</span>
                      </div>
                      <div className={styles.detailItem}>
                        <FiDollarSign />
                        <span>Цена: {apt.Service?.price} ₽</span>
                      </div>
                    </div>
                    
                    {canCancel && (
                      <div className={styles.appointmentActions}>
                        <button onClick={() => cancelAppointment(apt.id)} className={styles.cancelBtn}>
                          <FiTrash2 /> Отменить запись
                        </button>
                      </div>
                    )}
                    
                    {isPast && apt.status !== 'cancelled' && apt.status !== 'completed' && (
                      <div className={styles.pastNotice}>
                        <small>Запись просрочена</small>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Profile;