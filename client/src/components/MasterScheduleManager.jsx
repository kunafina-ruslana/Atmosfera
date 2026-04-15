import React, { useState, useEffect } from 'react';
import axios from 'axios';

const MasterScheduleManager = ({ masterId, isAdmin = false }) => {
  const [weekSchedule, setWeekSchedule] = useState(null);
  const [overrides, setOverrides] = useState([]);
  const [techBreak, setTechBreak] = useState(15);
  const [editingDay, setEditingDay] = useState(null);
  const [newOverride, setNewOverride] = useState({
    date: '',
    startTime: '09:00',
    endTime: '18:00',
    breakStart: '13:00',
    breakEnd: '14:00',
    isDayOff: false,
    reason: 'custom'
  });
  const [pendingRequest, setPendingRequest] = useState(null);
  const [message, setMessage] = useState('');

  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  const dayNames = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];

  useEffect(() => {
    fetchSchedule();
    fetchOverrides();
  }, [masterId]);

  const fetchSchedule = async () => {
    try {
      const response = await axios.get(`/api/schedule/masters/${masterId}/schedule`);
      setWeekSchedule(response.data.weekSchedule);
      setTechBreak(response.data.techBreakMinutes);
    } catch (error) {
      console.error('Ошибка загрузки расписания:', error);
    }
  };

  const fetchOverrides = async () => {
    try {
      const response = await axios.get(`/api/schedule/masters/${masterId}/schedule`);
      setOverrides(response.data.overrides || []);
    } catch (error) {
      console.error('Ошибка загрузки исключений:', error);
    }
  };

  const saveSchedule = async () => {
    try {
      const url = isAdmin 
        ? `/api/schedule/masters/${masterId}/schedule`
        : `/api/schedule/masters/${masterId}/request-change`;
      
      const data = {
        weekSchedule,
        techBreakMinutes: techBreak
      };
      
      if (isAdmin) {
        await axios.put(url, data);
        setMessage('Расписание сохранено');
      } else {
        await axios.post(url, data);
        setMessage('Запрос на изменение отправлен администратору');
      }
      
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Ошибка сохранения');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const updateDaySchedule = (day, field, value) => {
    const updated = { ...weekSchedule[day], [field]: value };
    setWeekSchedule({ ...weekSchedule, [day]: updated });
    setEditingDay(null);
  };

  const createOverride = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`/api/schedule/masters/${masterId}/overrides`, newOverride);
      fetchOverrides();
      setNewOverride({
        date: '',
        startTime: '09:00',
        endTime: '18:00',
        breakStart: '13:00',
        breakEnd: '14:00',
        isDayOff: false,
        reason: 'custom'
      });
      setMessage('Исключение добавлено');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Ошибка добавления исключения');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const deleteOverride = async (id) => {
    try {
      await axios.delete(`/api/schedule/overrides/${id}`);
      fetchOverrides();
      setMessage('Исключение удалено');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Ошибка удаления');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  if (!weekSchedule) return <div>Загрузка...</div>;

  return (
    <div>
      {message && <div className={message.includes('Ошибка') ? 'error' : 'success'}>{message}</div>}
      
      <div className="card">
        <h3>Недельное расписание</h3>
        <div className="form-group">
          <label>Техническая пауза между услугами (минуты)</label>
          <input
            type="number"
            value={techBreak}
            onChange={(e) => setTechBreak(parseInt(e.target.value))}
            min="0"
            max="60"
          />
        </div>
        
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ border: '1px solid #ddd', padding: '8px' }}>День</th>
              <th style={{ border: '1px solid #ddd', padding: '8px' }}>Работает</th>
              <th style={{ border: '1px solid #ddd', padding: '8px' }}>Начало</th>
              <th style={{ border: '1px solid #ddd', padding: '8px' }}>Конец</th>
              <th style={{ border: '1px solid #ddd', padding: '8px' }}>Обед с</th>
              <th style={{ border: '1px solid #ddd', padding: '8px' }}>Обед до</th>
              <th style={{ border: '1px solid #ddd', padding: '8px' }}>Действия</th>
            </tr>
          </thead>
          <tbody>
            {days.map((day, index) => (
              <tr key={day}>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>{dayNames[index]}</td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>
                  <input
                    type="checkbox"
                    checked={weekSchedule[day].isWorking}
                    onChange={(e) => updateDaySchedule(day, 'isWorking', e.target.checked)}
                  />
                </td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>
                  {editingDay === `${day}-start` ? (
                    <input
                      type="time"
                      defaultValue={weekSchedule[day].start}
                      onBlur={(e) => updateDaySchedule(day, 'start', e.target.value)}
                      autoFocus
                    />
                  ) : (
                    <span onClick={() => setEditingDay(`${day}-start`)} style={{ cursor: 'pointer' }}>
                      {weekSchedule[day].start}
                    </span>
                  )}
                </td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>
                  {editingDay === `${day}-end` ? (
                    <input
                      type="time"
                      defaultValue={weekSchedule[day].end}
                      onBlur={(e) => updateDaySchedule(day, 'end', e.target.value)}
                      autoFocus
                    />
                  ) : (
                    <span onClick={() => setEditingDay(`${day}-end`)} style={{ cursor: 'pointer' }}>
                      {weekSchedule[day].end}
                    </span>
                  )}
                </td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>
                  {editingDay === `${day}-breakStart` ? (
                    <input
                      type="time"
                      defaultValue={weekSchedule[day].breakStart}
                      onBlur={(e) => updateDaySchedule(day, 'breakStart', e.target.value)}
                      autoFocus
                    />
                  ) : (
                    <span onClick={() => setEditingDay(`${day}-breakStart`)} style={{ cursor: 'pointer' }}>
                      {weekSchedule[day].breakStart}
                    </span>
                  )}
                </td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>
                  {editingDay === `${day}-breakEnd` ? (
                    <input
                      type="time"
                      defaultValue={weekSchedule[day].breakEnd}
                      onBlur={(e) => updateDaySchedule(day, 'breakEnd', e.target.value)}
                      autoFocus
                    />
                  ) : (
                    <span onClick={() => setEditingDay(`${day}-breakEnd`)} style={{ cursor: 'pointer' }}>
                      {weekSchedule[day].breakEnd}
                    </span>
                  )}
                </td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>
                  <button onClick={() => setEditingDay(`${day}-start`)} style={{ fontSize: '12px', padding: '4px 8px' }}>
                    Редактировать
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        <button onClick={saveSchedule} style={{ marginTop: '20px' }}>
          {isAdmin ? 'Сохранить расписание' : 'Отправить запрос на изменение'}
        </button>
      </div>
      
      <div className="card">
        <h3>Исключения (отпуск, больничный, индивидуальный график)</h3>
        <form onSubmit={createOverride}>
          <div className="form-group">
            <label>Дата</label>
            <input
              type="date"
              value={newOverride.date}
              onChange={(e) => setNewOverride({ ...newOverride, date: e.target.value })}
              required
            />
          </div>
          
          <div className="form-group">
            <label>
              <input
                type="checkbox"
                checked={newOverride.isDayOff}
                onChange={(e) => setNewOverride({ ...newOverride, isDayOff: e.target.checked })}
              />
              Выходной день
            </label>
          </div>
          
          {!newOverride.isDayOff && (
            <>
              <div className="form-group">
                <label>Начало работы</label>
                <input
                  type="time"
                  value={newOverride.startTime}
                  onChange={(e) => setNewOverride({ ...newOverride, startTime: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Конец работы</label>
                <input
                  type="time"
                  value={newOverride.endTime}
                  onChange={(e) => setNewOverride({ ...newOverride, endTime: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Начало обеда</label>
                <input
                  type="time"
                  value={newOverride.breakStart}
                  onChange={(e) => setNewOverride({ ...newOverride, breakStart: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Конец обеда</label>
                <input
                  type="time"
                  value={newOverride.breakEnd}
                  onChange={(e) => setNewOverride({ ...newOverride, breakEnd: e.target.value })}
                />
              </div>
            </>
          )}
          
          <div className="form-group">
            <label>Причина</label>
            <select
              value={newOverride.reason}
              onChange={(e) => setNewOverride({ ...newOverride, reason: e.target.value })}
            >
              <option value="custom">Индивидуальный график</option>
              <option value="vacation">Отпуск</option>
              <option value="sick">Больничный</option>
              <option value="holiday">Праздник</option>
            </select>
          </div>
          
          <button type="submit">Добавить исключение</button>
        </form>
        
        {overrides.length > 0 && (
          <div style={{ marginTop: '20px' }}>
            <h4>Существующие исключения</h4>
            {overrides.map(override => (
              <div key={override.id} style={{ padding: '10px', border: '1px solid #ddd', marginTop: '5px', borderRadius: '4px' }}>
                <p><strong>Дата:</strong> {new Date(override.date).toLocaleDateString('ru-RU')}</p>
                {override.isDayOff ? (
                  <p><strong>Выходной день</strong></p>
                ) : (
                  <>
                    <p><strong>Рабочие часы:</strong> {override.startTime} - {override.endTime}</p>
                    {override.breakStart && override.breakEnd && (
                      <p><strong>Обед:</strong> {override.breakStart} - {override.breakEnd}</p>
                    )}
                  </>
                )}
                <p><strong>Причина:</strong> {
                  override.reason === 'vacation' ? 'Отпуск' :
                  override.reason === 'sick' ? 'Больничный' :
                  override.reason === 'holiday' ? 'Праздник' : 'Индивидуальный график'
                }</p>
                <button onClick={() => deleteOverride(override.id)} style={{ backgroundColor: '#dc3545', marginTop: '5px' }}>
                  Удалить
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MasterScheduleManager;