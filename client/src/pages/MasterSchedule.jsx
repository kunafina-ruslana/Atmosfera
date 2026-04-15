import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import MasterScheduleManager from '../components/MasterScheduleManager';
import axios from 'axios';

const MasterSchedule = () => {
  const { user } = useAuth();
  const [master, setMaster] = useState(null);

  useEffect(() => {
    fetchMaster();
  }, [user]);

  const fetchMaster = async () => {
    try {
      const response = await axios.get('/api/masters');
      const currentMaster = response.data.find(m => m.userId === user.id);
      setMaster(currentMaster);
    } catch (error) {
      console.error('Ошибка загрузки мастера:', error);
    }
  };

  if (!master) return <div>Загрузка...</div>;

  return (
    <div>
      <h1>Мое расписание</h1>
      <p className="card">
        Здесь вы можете просмотреть и запросить изменение вашего рабочего графика.
        Все изменения будут отправлены администратору на подтверждение.
      </p>
      <MasterScheduleManager masterId={master.id} isAdmin={false} />
    </div>
  );
};

export default MasterSchedule;