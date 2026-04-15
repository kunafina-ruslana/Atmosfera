import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import ScheduleCalendar from '../components/ScheduleCalendar';
import { 
  FiCheck, FiChevronLeft, FiChevronRight, FiClock, FiDollarSign, 
  FiUser, FiCalendar, FiTag, FiArrowLeft, FiArrowRight, FiCheckCircle 
} from 'react-icons/fi';
import styles from './Booking.module.css';

const Booking = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [masters, setMasters] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedMaster, setSelectedMaster] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchServices();
    fetchCategories();
    const serviceId = new URLSearchParams(location.search).get('serviceId');
    if (serviceId) {
      fetchServiceDetails(serviceId);
    }
  }, []);

  const fetchServices = async () => {
    try {
      const response = await axios.get('/api/services');
      setServices(response.data);
    } catch (error) {
      console.error('Ошибка загрузки услуг:', error);
      setError('Не удалось загрузить услуги');
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await axios.get('/api/services/categories');
      setCategories(response.data);
    } catch (error) {
      console.error('Ошибка загрузки категорий:', error);
    }
  };

  const fetchServiceDetails = async (id) => {
    try {
      const response = await axios.get(`/api/services/${id}`);
      setSelectedService(response.data);
      await fetchMastersForService(id);
      setStep(2);
    } catch (error) {
      console.error('Ошибка загрузки услуги:', error);
      setError('Не удалось загрузить услугу');
    }
  };

  const fetchMastersForService = async (serviceId) => {
    try {
      const response = await axios.get(`/api/services/${serviceId}/masters`);
      setMasters(response.data);
    } catch (error) {
      console.error('Ошибка загрузки мастеров:', error);
      setError('Не удалось загрузить мастеров');
    }
  };

  const handleServiceSelect = async (service) => {
    setSelectedService(service);
    await fetchMastersForService(service.id);
    setStep(2);
  };

  const handleMasterSelect = (master) => {
    setSelectedMaster(master);
    setStep(3);
  };

  const handleSlotSelect = (slot) => {
    setSelectedSlot(slot);
  };

  const handleConfirmBooking = async () => {
    if (!selectedSlot) {
      setError('Пожалуйста, выберите время');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await axios.post('/api/appointments', {
        serviceId: selectedService.id,
        masterId: selectedMaster.id,
        dateTime: selectedSlot.start
      });

      if (response.status === 201) {
        navigate('/appointments', {
          state: { message: 'Запись успешно создана!' }
        });
      }
    } catch (error) {
      console.error('Ошибка создания записи:', error);
      setError(error.response?.data?.error || 'Не удалось создать запись. Попробуйте другое время.');
      setSelectedSlot(null);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryName = (categoryId) => {
    const category = categories.find(c => c.id === categoryId);
    return category ? category.name : 'Без категории';
  };

  const steps = [
    { number: 1, title: 'Услуга', icon: FiTag },
    { number: 2, title: 'Мастер', icon: FiUser },
    { number: 3, title: 'Время', icon: FiCalendar },
    { number: 4, title: 'Подтверждение', icon: FiCheckCircle }
  ];

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Запись на услугу</h1>
      
      {error && <div className={styles.error}>{error}</div>}

      {/* Индикатор шагов */}
      <div className={styles.stepsContainer}>
        {steps.map((stepItem) => {
          const isActive = step === stepItem.number;
          const isCompleted = step > stepItem.number;
          const Icon = stepItem.icon;
          
          return (
            <div key={stepItem.number} className={styles.stepItem}>
              <div className={`${styles.stepCircle} ${isActive ? styles.active : ''} ${isCompleted ? styles.completed : ''}`}>
                {isCompleted ? <FiCheck /> : stepItem.number}
              </div>
              <div className={styles.stepLabel}>
                <Icon className={styles.stepIcon} />
                <span>{stepItem.title}</span>
              </div>
              {stepItem.number < 4 && <div className={styles.stepLine} />}
            </div>
          );
        })}
      </div>

      {/* Шаг 1: Выбор услуги */}
      {step === 1 && (
        <div className={styles.stepContent}>
          <h2 className={styles.sectionTitle}>Выберите услугу</h2>
          <div className={styles.servicesGrid}>
            {services.map(service => (
              <div
                key={service.id}
                className={styles.serviceCard}
                onClick={() => handleServiceSelect(service)}
              >
                {service.photo && (
                  <div className={styles.serviceImageWrapper}>
                    <img
                      src={`http://localhost:5000/uploads/${service.photo}`}
                      alt={service.name}
                      className={styles.serviceImage}
                    />
                  </div>
                )}
                <div className={styles.serviceContent}>
                  <h3 className={styles.serviceName}>{service.name}</h3>
                  <span className={styles.serviceCategory}>{getCategoryName(service.categoryId)}</span>
                  <p className={styles.serviceDescription}>{service.description.substring(0, 80)}...</p>
                  <div className={styles.serviceFooter}>
                    <span className={styles.serviceDuration}>
                      <FiClock /> {service.duration} мин
                    </span>
                    <span className={styles.servicePrice}>
                      <FiDollarSign /> {service.price} ₽
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Шаг 2: Выбор мастера */}
      {step === 2 && selectedService && (
        <div className={styles.stepContent}>
          <div className={styles.selectedInfoCard}>
            <div className={styles.selectedInfoHeader}>
              <FiTag />
              <span>Выбранная услуга:</span>
              <strong>{selectedService.name}</strong>
            </div>
            <div className={styles.selectedInfoDetails}>
              <span><FiClock /> {selectedService.duration} мин</span>
              <span><FiDollarSign /> {selectedService.price} ₽</span>
            </div>
            <button onClick={() => setStep(1)} className={styles.backBtn}>
              <FiArrowLeft /> Назад
            </button>
          </div>

          <h2 className={styles.sectionTitle}>Выберите мастера</h2>
          
          {masters.length === 0 ? (
            <div className={styles.emptyState}>
              <p>Нет доступных мастеров для этой услуги</p>
              <button onClick={() => setStep(1)} className={styles.emptyBtn}>
                Выбрать другую услугу
              </button>
            </div>
          ) : (
            <div className={styles.mastersGrid}>
              {masters.map(master => (
                <div
                  key={master.id}
                  className={styles.masterCard}
                  onClick={() => handleMasterSelect(master)}
                >
                  <div className={styles.masterAvatar}>
                    {master.photo ? (
                      <img
                        src={`http://localhost:5000/uploads/${master.photo}`}
                        alt={master.User.firstName}
                      />
                    ) : (
                      <div className={styles.avatarPlaceholder}>
                        <FiUser />
                      </div>
                    )}
                  </div>
                  <div className={styles.masterContent}>
                    <h3>{master.User.firstName} {master.User.lastName}</h3>
                    <p>{master.bio || 'Опытный мастер'}</p>
                    <div className={styles.masterRating}>⭐ 4.8</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Шаг 3: Выбор времени */}
      {step === 3 && selectedService && selectedMaster && (
        <div className={styles.stepContent}>
          <div className={styles.selectedInfoCard}>
            <div className={styles.selectedInfoRow}>
              <div>
                <FiTag /> <span>Услуга:</span> <strong>{selectedService.name}</strong>
              </div>
              <div>
                <FiUser /> <span>Мастер:</span> <strong>{selectedMaster.User.firstName} {selectedMaster.User.lastName}</strong>
              </div>
            </div>
            <div className={styles.selectedInfoDetails}>
              <span><FiClock /> {selectedService.duration} мин</span>
              <span><FiDollarSign /> {selectedService.price} ₽</span>
            </div>
            <button onClick={() => setStep(2)} className={styles.backBtn}>
              <FiArrowLeft /> Назад
            </button>
          </div>

          <div className={styles.calendarWrapper}>
            <ScheduleCalendar
              masterId={selectedMaster.id}
              serviceId={selectedService.id}
              onSlotSelect={handleSlotSelect}
            />
          </div>

          {selectedSlot && (
            <div className={styles.selectedSlotCard}>
              <h3><FiCalendar /> Выбранное время</h3>
              <div className={styles.slotInfo}>
                <div className={styles.slotDate}>
                  {new Date(selectedSlot.start).toLocaleDateString('ru-RU', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </div>
                <div className={styles.slotTime}>
                  {new Date(selectedSlot.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - 
                  {new Date(selectedSlot.end).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
              <button onClick={() => setStep(4)} className={styles.continueBtn}>
                Продолжить <FiArrowRight />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Шаг 4: Подтверждение */}
      {step === 4 && selectedService && selectedMaster && selectedSlot && (
        <div className={styles.stepContent}>
          <div className={styles.confirmationCard}>
            <h2 className={styles.confirmationTitle}>
              <FiCheckCircle /> Подтверждение записи
            </h2>

            <div className={styles.confirmationDetails}>
              <div className={styles.detailRow}>
                <div className={styles.detailLabel}>
                  <FiTag /> Услуга
                </div>
                <div className={styles.detailValue}>{selectedService.name}</div>
              </div>
              <div className={styles.detailRow}>
                <div className={styles.detailLabel}>
                  <FiClock /> Длительность
                </div>
                <div className={styles.detailValue}>{selectedService.duration} минут</div>
              </div>
              <div className={styles.detailRow}>
                <div className={styles.detailLabel}>
                  <FiDollarSign /> Цена
                </div>
                <div className={styles.detailValue}>{selectedService.price} ₽</div>
              </div>
              <div className={styles.detailRow}>
                <div className={styles.detailLabel}>
                  <FiUser /> Мастер
                </div>
                <div className={styles.detailValue}>
                  {selectedMaster.User.firstName} {selectedMaster.User.lastName}
                </div>
              </div>
              <div className={styles.detailRow}>
                <div className={styles.detailLabel}>
                  <FiCalendar /> Дата
                </div>
                <div className={styles.detailValue}>
                  {new Date(selectedSlot.start).toLocaleDateString('ru-RU', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </div>
              </div>
              <div className={styles.detailRow}>
                <div className={styles.detailLabel}>
                  <FiClock /> Время
                </div>
                <div className={styles.detailValue}>
                  {new Date(selectedSlot.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - 
                  {new Date(selectedSlot.end).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>

            <div className={styles.confirmationActions}>
              <button onClick={() => setStep(3)} className={styles.backBtnLarge}>
                <FiArrowLeft /> Назад
              </button>
              <button onClick={handleConfirmBooking} disabled={loading} className={styles.confirmBtn}>
                {loading ? 'Обработка...' : 'Подтвердить запись'}
                {!loading && <FiCheck />}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Booking;