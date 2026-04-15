import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Modal from './Modal';

const EditServiceModal = ({ isOpen, onClose, service, categories, onUpdate }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    duration: 60,
    price: 0,
    categoryId: ''
  });
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (service) {
      setFormData({
        name: service.name || '',
        description: service.description || '',
        duration: service.duration || 60,
        price: service.price || 0,
        categoryId: service.categoryId || ''
      });
    }
  }, [service]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === 'duration' || name === 'price' ? parseFloat(value) : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const submitData = new FormData();
      submitData.append('name', formData.name);
      submitData.append('description', formData.description);
      submitData.append('duration', formData.duration);
      submitData.append('price', formData.price);
      submitData.append('categoryId', formData.categoryId);
      
      if (selectedPhoto) {
        submitData.append('photo', selectedPhoto);
      }

      await axios.put(`/api/admin/services/${service.id}`, submitData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      onUpdate();
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка обновления услуги');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Редактирование услуги">
      <form onSubmit={handleSubmit}>
        {error && <div className="error" style={{ marginBottom: '15px' }}>{error}</div>}
        
        <div className="form-group">
          <label>Название</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Описание</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="4"
            required
          />
        </div>

        <div className="form-group">
          <label>Длительность (минуты)</label>
          <input
            type="number"
            name="duration"
            value={formData.duration}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Цена (₽)</label>
          <input
            type="number"
            step="0.01"
            name="price"
            value={formData.price}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Категория</label>
          <select
            name="categoryId"
            value={formData.categoryId}
            onChange={handleChange}
            required
          >
            <option value="">Выберите категорию</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Новое фото</label>
          <input
            type="file"
            onChange={(e) => setSelectedPhoto(e.target.files[0])}
            accept="image/*"
          />
          {service?.photo && (
            <div style={{ marginTop: '10px' }}>
              <img src={`/uploads/${service.photo}`} alt={service.name} style={{ maxWidth: '100px' }} />
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
          <button type="submit" disabled={loading}>
            {loading ? 'Сохранение...' : 'Сохранить'}
          </button>
          <button type="button" onClick={onClose} style={{ backgroundColor: '#6c757d' }}>
            Отмена
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default EditServiceModal;