import React, { useState, useEffect } from 'react';
import axios from 'axios';
import MasterScheduleManager from './MasterScheduleManager';

const AdminScheduleManager = () => {
  const [masters, setMasters] = useState([]);
  const [selectedMaster, setSelectedMaster] = useState(null);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [bulkDates, setBulkDates] = useState([]);
  const [bulkStartDate, setBulkStartDate] = useState('');
  const [bulkEndDate, setBulkEndDate] = useState('');
  const [bulkConfig, setBulkConfig] = useState({
    startTime: '09:00',
    endTime: '18:00',
    breakStart: '13:00',
    breakEnd: '14:00',
    isDayOff: false,
    reason: 'holiday'
  });
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchMasters();
    fetchPendingRequests();
  }, []);

  const fetchMasters = async () => {
    try {
      const response = await axios.get('/api/admin/masters');
      setMasters(response.data);
    } catch (error) {
      console.error('Ошибка загрузки мастеров:', error);
    }
  };

  const fetchPendingRequests = async () => {
    try {
      const response = await axios.get('/api/schedule/pending-requests');
      setPendingRequests(response.data);
    } catch (error) {
      console.error('Ошибка загрузки запросов:', error);
    }
  };

  const approveRequest = async (masterId) => {
    try {
      await axios.post(`/api/schedule/masters/${masterId}/approve-change`);
      fetchPendingRequests();
      setMessage('Запрос подтвержден');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Ошибка подтверждения');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const rejectRequest = async (masterId) => {
    try {
      await axios.post(`/api/schedule/masters/${masterId}/reject-change`);
      fetchPendingRequests();
      setMessage('Запрос отклонен');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Ошибка отклонения');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const generateDateRange = () => {
    const dates = [];
    const start = new Date(bulkStartDate);
    const end = new Date(bulkEndDate);
    
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      dates.push(new Date(d).toISOString().split('T')[0]);
    }
    setBulkDates(dates);
  };

  const applyBulkOverride = async (masterId) => {
    if (bulkDates.length === 0) {
      setMessage('Сначала сгенерируйте диапазон дат');
      return;
    }
    
    try {
      await axios.post(`/api/schedule/masters/${masterId}/bulk-overrides`, {
        masterId,
        dates: bulkDates,
        ...bulkConfig
      });
      setMessage(`Исключения добавлены для мастера`);
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Ошибка добавления исключений');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  return (
    <div>
      <h2>Расписание</h2>
      {message && <div className="success">{message}</div>}
      
      {pendingRequests.length > 0 && (
        <div className="card">
          <h3>Запросы на изменение расписания</h3>
          {pendingRequests.map(request => (
            <div key={request.masterId} style={{ padding: '10px', border: '1px solid #ddd', marginTop: '10px', borderRadius: '4px' }}>
              <p><strong>Мастер:</strong> {request.masterName}</p>
              <p><strong>Запрошенные изменения:</strong></p>
              <pre style={{ fontSize: '12px', background: '#f5f5f5', padding: '10px', borderRadius: '4px' }}>
                {JSON.stringify(request.pendingChanges, null, 2)}
              </pre>
              <div style={{ marginTop: '10px' }}>
                <button onClick={() => approveRequest(request.masterId)} style={{ marginRight: '10px' }}>
                  Подтвердить
                </button>
                <button onClick={() => rejectRequest(request.masterId)} style={{ backgroundColor: '#dc3545' }}>
                  Отклонить
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      
      <div className="card">
        <h3>Массовое создание исключений (праздники)</h3>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
          <div className="form-group">
            <label>Начальная дата</label>
            <input
              type="date"
              value={bulkStartDate}
              onChange={(e) => setBulkStartDate(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Конечная дата</label>
            <input
              type="date"
              value={bulkEndDate}
              onChange={(e) => setBulkEndDate(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button onClick={generateDateRange}>Сгенерировать диапазон</button>
          </div>
        </div>
        
        {bulkDates.length > 0 && (
          <>
            <p>Выбрано дат: {bulkDates.length}</p>
            <div className="form-group">
              <label>
                <input
                  type="checkbox"
                  checked={bulkConfig.isDayOff}
                  onChange={(e) => setBulkConfig({ ...bulkConfig, isDayOff: e.target.checked })}
                />
                Выходной день для всех выбранных дат
              </label>
            </div>
            
            {!bulkConfig.isDayOff && (
              <div className="grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
                <div className="form-group">
                  <label>Начало работы</label>
                  <input
                    type="time"
                    value={bulkConfig.startTime}
                    onChange={(e) => setBulkConfig({ ...bulkConfig, startTime: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Конец работы</label>
                  <input
                    type="time"
                    value={bulkConfig.endTime}
                    onChange={(e) => setBulkConfig({ ...bulkConfig, endTime: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Начало обеда</label>
                  <input
                    type="time"
                    value={bulkConfig.breakStart}
                    onChange={(e) => setBulkConfig({ ...bulkConfig, breakStart: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Конец обеда</label>
                  <input
                    type="time"
                    value={bulkConfig.breakEnd}
                    onChange={(e) => setBulkConfig({ ...bulkConfig, breakEnd: e.target.value })}
                  />
                </div>
              </div>
            )}
            
            <div className="form-group">
              <label>Причина</label>
              <select
                value={bulkConfig.reason}
                onChange={(e) => setBulkConfig({ ...bulkConfig, reason: e.target.value })}
              >
                <option value="holiday">Праздник</option>
                <option value="custom">Индивидуальный график</option>
              </select>
            </div>
          </>
        )}
      </div>
      
      <div className="card">
        <h3>Выберите мастера для редактирования</h3>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
          {masters.map(master => (
            <div key={master.id} className="card" style={{ cursor: 'pointer' }} onClick={() => setSelectedMaster(master)}>
              <p><strong>{master.User.firstName} {master.User.lastName}</strong></p>
              <p>{master.bio}</p>
              {bulkDates.length > 0 && (
                <button onClick={(e) => { e.stopPropagation(); applyBulkOverride(master.id); }} style={{ marginTop: '10px' }}>
                  Применить праздничные дни
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
      
      {selectedMaster && (
        <div>
          <h3>Редактирование расписания: {selectedMaster.User.firstName} {selectedMaster.User.lastName}</h3>
          <button onClick={() => setSelectedMaster(null)} style={{ marginBottom: '20px', backgroundColor: '#6c757d' }}>
            Закрыть
          </button>
          <MasterScheduleManager masterId={selectedMaster.id} isAdmin={true} />
        </div>
      )}
    </div>
  );
};

export default AdminScheduleManager;