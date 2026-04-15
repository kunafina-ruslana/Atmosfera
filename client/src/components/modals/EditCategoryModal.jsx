import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Modal from './Modal';

const EditCategoryModal = ({ isOpen, onClose, category, onUpdate }) => {
  const [name, setName] = useState('');
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (category) {
      setName(category.name || '');
    }
  }, [category]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('name', name);
      if (selectedPhoto) {
        formData.append('photo', selectedPhoto);
      }

      await axios.put(`/api/admin/categories/${category.id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      onUpdate();
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка обновления категории');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Редактирование категории">
      <form onSubmit={handleSubmit}>
        {error && <div className="error" style={{ marginBottom: '15px' }}>{error}</div>}
        
        <div className="form-group">
          <label>Название</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label>Новое фото</label>
          <input
            type="file"
            onChange={(e) => setSelectedPhoto(e.target.files[0])}
            accept="image/*"
          />
          {category?.photo && (
            <div style={{ marginTop: '10px' }}>
              <img src={`/uploads/${category.photo}`} alt={category.name} style={{ maxWidth: '100px' }} />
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

export default EditCategoryModal;