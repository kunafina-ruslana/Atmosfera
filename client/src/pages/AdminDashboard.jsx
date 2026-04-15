import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Modal from '../components/modals/Modal';
import { 
  FiUsers, FiGrid, FiTag, FiUserCheck, FiCalendar, FiStar, 
  FiPlus, FiEdit2, FiTrash2, FiSearch, FiX, FiCheckCircle,
  FiClock, FiDollarSign, FiMail, FiPhone, FiUser, FiLock,
  FiUnlock, FiEye, FiEyeOff, FiRefreshCw
} from 'react-icons/fi';
import styles from './AdminDashboard.module.css';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [masters, setMasters] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  
  // Поиск
  const [searchTerm, setSearchTerm] = useState('');
  
  // Модальные окна
  const [serviceModal, setServiceModal] = useState({ open: false, editing: null });
  const [categoryModal, setCategoryModal] = useState({ open: false, editing: null });
  const [masterModal, setMasterModal] = useState({ open: false, editing: null });
  
  // Формы
  const [serviceForm, setServiceForm] = useState({ 
    name: '', description: '', duration: 60, price: 0, categoryId: '' 
  });
  const [categoryForm, setCategoryForm] = useState({ name: '' });
  const [masterForm, setMasterForm] = useState({ bio: '', photo: null });
  const [servicePhoto, setServicePhoto] = useState(null);
  const [categoryPhoto, setCategoryPhoto] = useState(null);
  const [masterCategories, setMasterCategories] = useState([]);
  const [allCategories, setAllCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    await Promise.all([
      fetchUsers(),
      fetchServices(),
      fetchCategories(),
      fetchMasters(),
      fetchAppointments(),
      fetchReviews(),
      fetchAllCategories()
    ]);
    setLoading(false);
  };

  const fetchUsers = async () => {
    const response = await axios.get('/api/admin/users');
    setUsers(response.data);
  };

  const fetchServices = async () => {
    const response = await axios.get('/api/services');
    setServices(response.data);
  };

  const fetchCategories = async () => {
    const response = await axios.get('/api/services/categories');
    setCategories(response.data);
  };

  const fetchMasters = async () => {
    const response = await axios.get('/api/admin/masters');
    setMasters(response.data);
  };

  const fetchAppointments = async () => {
    const response = await axios.get('/api/admin/appointments');
    setAppointments(response.data);
  };

  const fetchReviews = async () => {
    const response = await axios.get('/api/reviews/all');
    setReviews(response.data);
  };

  const fetchAllCategories = async () => {
    const response = await axios.get('/api/services/categories');
    setAllCategories(response.data);
  };

  const fetchMasterCategories = async (masterId) => {
    const response = await axios.get(`/api/schedule/masters/${masterId}/categories`);
    setMasterCategories(response.data);
  };

  const showMessage = (text, isError = false) => {
    if (isError) {
      setError(text);
      setTimeout(() => setError(''), 3000);
    } else {
      setMessage(text);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  // Пользователи
  const updateUserRole = async (userId, role) => {
    try {
      await axios.put(`/api/admin/users/${userId}/role`, { role });
      await fetchUsers();
      showMessage('Роль пользователя обновлена');
    } catch (err) {
      showMessage('Ошибка обновления роли', true);
    }
  };

  const blockUser = async (userId, isBlocked) => {
    try {
      await axios.put(`/api/admin/users/${userId}/block`, { isBlocked });
      await fetchUsers();
      showMessage(isBlocked ? 'Пользователь заблокирован' : 'Пользователь разблокирован');
    } catch (err) {
      showMessage('Ошибка изменения статуса', true);
    }
  };

  // Услуги
  const handleServiceSubmit = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      Object.keys(serviceForm).forEach(key => formData.append(key, serviceForm[key]));
      if (servicePhoto) formData.append('photo', servicePhoto);
      
      if (serviceModal.editing) {
        await axios.put(`/api/admin/services/${serviceModal.editing.id}`, formData);
        showMessage('Услуга обновлена');
      } else {
        await axios.post('/api/admin/services', formData);
        showMessage('Услуга добавлена');
      }
      
      await fetchServices();
      setServiceModal({ open: false, editing: null });
      setServiceForm({ name: '', description: '', duration: 60, price: 0, categoryId: '' });
      setServicePhoto(null);
    } catch (err) {
      showMessage('Ошибка сохранения услуги', true);
    }
  };

  const deleteService = async (id) => {
    if (window.confirm('Удалить эту услугу?')) {
      try {
        await axios.delete(`/api/admin/services/${id}`);
        await fetchServices();
        showMessage('Услуга удалена');
      } catch (err) {
        showMessage('Ошибка удаления услуги', true);
      }
    }
  };

  // Категории
  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('name', categoryForm.name);
      if (categoryPhoto) formData.append('photo', categoryPhoto);
      
      if (categoryModal.editing) {
        await axios.put(`/api/admin/categories/${categoryModal.editing.id}`, formData);
        showMessage('Категория обновлена');
      } else {
        await axios.post('/api/admin/categories', formData);
        showMessage('Категория добавлена');
      }
      
      await fetchCategories();
      setCategoryModal({ open: false, editing: null });
      setCategoryForm({ name: '' });
      setCategoryPhoto(null);
    } catch (err) {
      showMessage('Ошибка сохранения категории', true);
    }
  };

  const deleteCategory = async (id) => {
    if (window.confirm('Удалить эту категорию?')) {
      try {
        await axios.delete(`/api/admin/categories/${id}`);
        await fetchCategories();
        showMessage('Категория удалена');
      } catch (err) {
        showMessage('Ошибка удаления категории', true);
      }
    }
  };

  // Мастера
  const openMasterModal = async (master = null) => {
    if (master) {
      setMasterForm({ bio: master.bio || '', photo: null });
      await fetchMasterCategories(master.id);
      setMasterModal({ open: true, editing: master });
    } else {
      setMasterForm({ bio: '', photo: null });
      setMasterCategories([]);
      setMasterModal({ open: true, editing: null });
    }
  };

  const handleMasterSubmit = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('bio', masterForm.bio);
      if (masterForm.photo) formData.append('photo', masterForm.photo);
      
      await axios.put(`/api/admin/masters/${masterModal.editing.id}`, formData);
      await fetchMasters();
      showMessage('Данные мастера обновлены');
      setMasterModal({ open: false, editing: null });
    } catch (err) {
      showMessage('Ошибка обновления мастера', true);
    }
  };

  const assignCategoryToMaster = async (categoryId) => {
    try {
      await axios.post(`/api/schedule/masters/${masterModal.editing.id}/categories/${categoryId}`);
      await fetchMasterCategories(masterModal.editing.id);
      showMessage('Категория назначена мастеру');
    } catch (err) {
      showMessage('Ошибка назначения категории', true);
    }
  };

  const removeCategoryFromMaster = async (categoryId) => {
    if (window.confirm('Удалить эту категорию у мастера?')) {
      try {
        await axios.delete(`/api/schedule/masters/${masterModal.editing.id}/categories/${categoryId}`);
        await fetchMasterCategories(masterModal.editing.id);
        showMessage('Категория удалена у мастера');
      } catch (err) {
        showMessage('Ошибка удаления категории', true);
      }
    }
  };

  // Записи
  const updateAppointmentStatus = async (id, status) => {
    try {
      await axios.put(`/api/appointments/${id}/status`, { status });
      await fetchAppointments();
      showMessage('Статус записи обновлен');
    } catch (err) {
      showMessage('Ошибка обновления статуса', true);
    }
  };

  // Отзывы
  const moderateReview = async (id) => {
    try {
      await axios.put(`/api/reviews/${id}/moderate`);
      await fetchReviews();
      showMessage('Отзыв опубликован');
    } catch (err) {
      showMessage('Ошибка публикации отзыва', true);
    }
  };

  const deleteReview = async (id) => {
    if (window.confirm('Удалить этот отзыв?')) {
      try {
        await axios.delete(`/api/reviews/${id}`);
        await fetchReviews();
        showMessage('Отзыв удален');
      } catch (err) {
        showMessage('Ошибка удаления отзыва', true);
      }
    }
  };

  // Фильтрация
  const getFilteredData = () => {
    const term = searchTerm.toLowerCase();
    switch (activeTab) {
      case 'users':
        return users.filter(u => 
          u.firstName.toLowerCase().includes(term) ||
          u.lastName.toLowerCase().includes(term) ||
          u.email.toLowerCase().includes(term)
        );
      case 'services':
        return services.filter(s =>
          s.name.toLowerCase().includes(term) ||
          s.description.toLowerCase().includes(term)
        );
      case 'categories':
        return categories.filter(c => c.name.toLowerCase().includes(term));
      case 'masters':
        return masters.filter(m =>
          `${m.User.firstName} ${m.User.lastName}`.toLowerCase().includes(term) ||
          m.User.email.toLowerCase().includes(term)
        );
      case 'appointments':
        return appointments.filter(a =>
          a.Service?.name?.toLowerCase().includes(term) ||
          a.User?.firstName?.toLowerCase().includes(term) ||
          a.User?.lastName?.toLowerCase().includes(term)
        );
      case 'reviews':
        return reviews.filter(r =>
          r.text?.toLowerCase().includes(term) ||
          r.User?.firstName?.toLowerCase().includes(term) ||
          r.User?.lastName?.toLowerCase().includes(term)
        );
      default:
        return [];
    }
  };

  const tabs = [
    { id: 'users', label: 'Пользователи', icon: FiUsers, count: users.length },
    { id: 'services', label: 'Услуги', icon: FiGrid, count: services.length },
    { id: 'categories', label: 'Категории', icon: FiTag, count: categories.length },
    { id: 'masters', label: 'Мастера', icon: FiUserCheck, count: masters.length },
    { id: 'appointments', label: 'Записи', icon: FiCalendar, count: appointments.length },
    { id: 'reviews', label: 'Отзывы', icon: FiStar, count: reviews.length }
  ];

  const filteredData = getFilteredData();

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Панель администратора</h1>
      </div>

      {message && <div className={styles.success}>{message}</div>}
      {error && <div className={styles.error}>{error}</div>}

      <div className={styles.tabs}>
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              className={`${styles.tab} ${activeTab === tab.id ? styles.active : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon />
              <span>{tab.label}</span>
              <span className={styles.tabCount}>{tab.count}</span>
            </button>
          );
        })}
      </div>

      <div className={styles.searchBar}>
        <FiSearch className={styles.searchIcon} />
        <input
          type="text"
          placeholder={`Поиск ${tabs.find(t => t.id === activeTab)?.label?.toLowerCase()}...`}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className={styles.searchInput}
        />
      </div>

      {/* Пользователи */}
      {activeTab === 'users' && (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Имя</th>
                <th>Фамилия</th>
                <th>Email</th>
                <th>Телефон</th>
                <th>Роль</th>
                <th>Статус</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map(user => (
                <tr key={user.id}>
                  <td>{user.firstName}</td>
                  <td>{user.lastName}</td>
                  <td>{user.email}</td>
                  <td>{user.phone}</td>
                  <td>
                    <select 
                      value={user.role} 
                      onChange={(e) => updateUserRole(user.id, e.target.value)}
                      className={styles.select}
                    >
                      <option value="user">Пользователь</option>
                      <option value="master">Мастер</option>
                      <option value="admin">Администратор</option>
                    </select>
                  </td>
                  <td>
                    <span className={`${styles.statusBadge} ${user.isBlocked ? styles.blocked : styles.active}`}>
                      {user.isBlocked ? 'Заблокирован' : 'Активен'}
                    </span>
                  </td>
                  <td>
                    <button 
                      onClick={() => blockUser(user.id, !user.isBlocked)}
                      className={`${styles.actionBtn} ${user.isBlocked ? styles.unblockBtn : styles.blockBtn}`}
                    >
                      {user.isBlocked ? <FiUnlock /> : <FiLock />}
                      {user.isBlocked ? 'Разблокировать' : 'Заблокировать'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Услуги */}
      {activeTab === 'services' && (
        <div>
          <div className={styles.addButtonWrapper}>
            <button onClick={() => setServiceModal({ open: true, editing: null })} className={styles.addBtn}>
              <FiPlus /> Добавить услугу
            </button>
          </div>
          <div className={styles.grid}>
            {filteredData.map(service => (
              <div key={service.id} className={styles.card}>
                {service.photo && (
                  <div className={styles.cardImage}>
                    <img src={`http://localhost:5000/uploads/${service.photo}`} alt={service.name} />
                  </div>
                )}
                <div className={styles.cardContent}>
                  <h3>{service.name}</h3>
                  <p className={styles.cardDescription}>{service.description.substring(0, 80)}...</p>
                  <div className={styles.cardDetails}>
                    <span><FiClock /> {service.duration} мин</span>
                    <span><FiDollarSign /> {service.price} ₽</span>
                  </div>
                  <div className={styles.cardActions}>
                    <button onClick={() => setServiceModal({ open: true, editing: service })} className={styles.editBtn}>
                      <FiEdit2 /> Редактировать
                    </button>
                    <button onClick={() => deleteService(service.id)} className={styles.deleteBtn}>
                      <FiTrash2 /> Удалить
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Категории */}
      {activeTab === 'categories' && (
        <div>
          <div className={styles.addButtonWrapper}>
            <button onClick={() => setCategoryModal({ open: true, editing: null })} className={styles.addBtn}>
              <FiPlus /> Добавить категорию
            </button>
          </div>
          <div className={styles.grid}>
            {filteredData.map(category => (
              <div key={category.id} className={styles.card}>
                {category.photo && (
                  <div className={styles.cardImageSmall}>
                    <img src={`http://localhost:5000/uploads/${category.photo}`} alt={category.name} />
                  </div>
                )}
                <div className={styles.cardContent}>
                  <h3>{category.name}</h3>
                  <div className={styles.cardActions}>
                    <button onClick={() => setCategoryModal({ open: true, editing: category })} className={styles.editBtn}>
                      <FiEdit2 /> Редактировать
                    </button>
                    <button onClick={() => deleteCategory(category.id)} className={styles.deleteBtn}>
                      <FiTrash2 /> Удалить
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Мастера */}
      {activeTab === 'masters' && (
        <div className={styles.grid}>
          {filteredData.map(master => (
            <div key={master.id} className={styles.masterCard}>
              <div className={styles.masterAvatar}>
                {master.photo ? (
                  <img src={`http://localhost:5000/uploads/${master.photo}`} alt={master.User.firstName} />
                ) : (
                  <div className={styles.avatarPlaceholder}><FiUser /></div>
                )}
              </div>
              <div className={styles.masterInfo}>
                <h3>{master.User.firstName} {master.User.lastName}</h3>
                <p><FiMail /> {master.User.email}</p>
                <p><FiPhone /> {master.User.phone}</p>
                <p className={styles.masterBio}>{master.bio || 'Нет информации'}</p>
                <button onClick={() => openMasterModal(master)} className={styles.editBtn}>
                  <FiEdit2 /> Редактировать
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Записи */}
      {activeTab === 'appointments' && (
        <div className={styles.appointmentsList}>
          {filteredData.map(apt => (
            <div key={apt.id} className={styles.appointmentCard}>
              <div className={styles.appointmentHeader}>
                <h4>{apt.Service?.name}</h4>
                <select 
                  value={apt.status} 
                  onChange={(e) => updateAppointmentStatus(apt.id, e.target.value)}
                  className={styles.statusSelect}
                >
                  <option value="pending">Ожидает</option>
                  <option value="confirmed">Подтвержден</option>
                  <option value="cancelled">Отменен</option>
                  <option value="completed">Завершен</option>
                </select>
              </div>
              <div className={styles.appointmentDetails}>
                <span><FiUser /> {apt.User?.firstName} {apt.User?.lastName}</span>
                <span><FiUserCheck /> {apt.Master?.User?.firstName} {apt.Master?.User?.lastName}</span>
                <span><FiCalendar /> {new Date(apt.dateTime).toLocaleString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Отзывы */}
      {activeTab === 'reviews' && (
        <div className={styles.reviewsList}>
          {filteredData.map(review => (
            <div key={review.id} className={styles.reviewCard}>
              <div className={styles.reviewHeader}>
                <div className={styles.reviewRating}>
                  {'★'.repeat(review.rating)}{'☆'.repeat(5-review.rating)}
                </div>
                <span className={`${styles.reviewStatus} ${review.isModerated ? styles.moderated : styles.pending}`}>
                  {review.isModerated ? 'Опубликован' : 'На модерации'}
                </span>
              </div>
              <p className={styles.reviewText}>{review.text}</p>
              <div className={styles.reviewMeta}>
                <span><FiUser /> {review.User?.firstName} {review.User?.lastName}</span>
                <span><FiUserCheck /> {review.Master?.User?.firstName} {review.Master?.User?.lastName}</span>
              </div>
              {!review.isModerated && (
                <div className={styles.reviewActions}>
                  <button onClick={() => moderateReview(review.id)} className={styles.moderateBtn}>
                    <FiCheckCircle /> Опубликовать
                  </button>
                  <button onClick={() => deleteReview(review.id)} className={styles.deleteBtn}>
                    <FiTrash2 /> Удалить
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Модальное окно услуги */}
      <Modal isOpen={serviceModal.open} onClose={() => setServiceModal({ open: false, editing: null })} title={serviceModal.editing ? 'Редактировать услугу' : 'Добавить услугу'}>
        <form onSubmit={handleServiceSubmit} className={styles.modalForm}>
          <div className={styles.formGroup}>
            <label>Название</label>
            <input type="text" value={serviceForm.name} onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })} required />
          </div>
          <div className={styles.formGroup}>
            <label>Описание</label>
            <textarea value={serviceForm.description} onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })} rows="4" required />
          </div>
          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label>Длительность (мин)</label>
              <input type="number" value={serviceForm.duration} onChange={(e) => setServiceForm({ ...serviceForm, duration: parseInt(e.target.value) })} required />
            </div>
            <div className={styles.formGroup}>
              <label>Цена (₽)</label>
              <input type="number" step="0.01" value={serviceForm.price} onChange={(e) => setServiceForm({ ...serviceForm, price: parseFloat(e.target.value) })} required />
            </div>
          </div>
          <div className={styles.formGroup}>
            <label>Категория</label>
            <select value={serviceForm.categoryId} onChange={(e) => setServiceForm({ ...serviceForm, categoryId: e.target.value })} required>
              <option value="">Выберите категорию</option>
              {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
            </select>
          </div>
          <div className={styles.formGroup}>
            <label>Фото</label>
            <input type="file" onChange={(e) => setServicePhoto(e.target.files[0])} accept="image/*" />
          </div>
          <div className={styles.modalActions}>
            <button type="submit" className={styles.saveBtn}>Сохранить</button>
            <button type="button" onClick={() => setServiceModal({ open: false, editing: null })} className={styles.cancelBtn}>Отмена</button>
          </div>
        </form>
      </Modal>

      {/* Модальное окно категории */}
      <Modal isOpen={categoryModal.open} onClose={() => setCategoryModal({ open: false, editing: null })} title={categoryModal.editing ? 'Редактировать категорию' : 'Добавить категорию'}>
        <form onSubmit={handleCategorySubmit} className={styles.modalForm}>
          <div className={styles.formGroup}>
            <label>Название</label>
            <input type="text" value={categoryForm.name} onChange={(e) => setCategoryForm({ name: e.target.value })} required />
          </div>
          <div className={styles.formGroup}>
            <label>Фото</label>
            <input type="file" onChange={(e) => setCategoryPhoto(e.target.files[0])} accept="image/*" />
          </div>
          <div className={styles.modalActions}>
            <button type="submit" className={styles.saveBtn}>Сохранить</button>
            <button type="button" onClick={() => setCategoryModal({ open: false, editing: null })} className={styles.cancelBtn}>Отмена</button>
          </div>
        </form>
      </Modal>

      {/* Модальное окно мастера */}
      <Modal isOpen={masterModal.open} onClose={() => setMasterModal({ open: false, editing: null })} title="Редактировать мастера">
        <form onSubmit={handleMasterSubmit} className={styles.modalForm}>
          <div className={styles.formGroup}>
            <label>Имя</label>
            <input type="text" value={`${masterModal.editing?.User?.firstName} ${masterModal.editing?.User?.lastName}`} disabled />
          </div>
          <div className={styles.formGroup}>
            <label>Email</label>
            <input type="email" value={masterModal.editing?.User?.email} disabled />
          </div>
          <div className={styles.formGroup}>
            <label>Телефон</label>
            <input type="tel" value={masterModal.editing?.User?.phone} disabled />
          </div>
          <div className={styles.formGroup}>
            <label>Описание мастера</label>
            <textarea value={masterForm.bio} onChange={(e) => setMasterForm({ ...masterForm, bio: e.target.value })} rows="4" placeholder="Расскажите о мастере..." />
          </div>
          <div className={styles.formGroup}>
            <label>Фото мастера</label>
            {masterModal.editing?.photo && (
              <div className={styles.currentPhoto}>
                <img src={`http://localhost:5000/uploads/${masterModal.editing.photo}`} alt="Master" />
              </div>
            )}
            <input type="file" onChange={(e) => setMasterForm({ ...masterForm, photo: e.target.files[0] })} accept="image/*" />
          </div>
          <div className={styles.formGroup}>
            <label>Категории услуг мастера</label>
            <div className={styles.categoriesList}>
              {masterCategories.map(mc => {
                const category = allCategories.find(c => c.id === mc.categoryId);
                return (
                  <div key={mc.id} className={styles.categoryTag}>
                    {category?.name}
                    <button type="button" onClick={() => removeCategoryFromMaster(mc.categoryId)}>×</button>
                  </div>
                );
              })}
            </div>
            <select onChange={(e) => { if (e.target.value) assignCategoryToMaster(parseInt(e.target.value)); e.target.value = ''; }} className={styles.select}>
              <option value="">Добавить категорию...</option>
              {allCategories.filter(cat => !masterCategories.some(mc => mc.categoryId === cat.id)).map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div className={styles.modalActions}>
            <button type="submit" className={styles.saveBtn}>Сохранить</button>
            <button type="button" onClick={() => setMasterModal({ open: false, editing: null })} className={styles.cancelBtn}>Отмена</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminDashboard;