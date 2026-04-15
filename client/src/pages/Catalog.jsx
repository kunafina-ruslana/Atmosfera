import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FiSearch, FiFilter, FiX } from 'react-icons/fi';
import styles from './Catalog.module.css';

const Catalog = () => {
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    categoryId: '',
    search: '',
    minPrice: '',
    maxPrice: ''
  });

  useEffect(() => {
    fetchServices();
    fetchCategories();
  }, [filters]);

  const fetchServices = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.categoryId) params.append('categoryId', filters.categoryId);
      if (filters.search) params.append('search', filters.search);
      if (filters.minPrice) params.append('minPrice', filters.minPrice);
      if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
      
      const response = await axios.get(`/api/services?${params.toString()}`);
      setServices(response.data);
    } catch (error) {
      console.error('Ошибка загрузки услуг:', error);
    } finally {
      setLoading(false);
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

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const clearFilters = () => {
    setFilters({
      categoryId: '',
      search: '',
      minPrice: '',
      maxPrice: ''
    });
  };

  const hasActiveFilters = filters.categoryId || filters.search || filters.minPrice || filters.maxPrice;

  if (loading) return (
    <div className={styles.container}>
      <div className={styles.loading}>Загрузка услуг...</div>
    </div>
  );

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Наши услуги</h2>
      
      {/* Десктопные фильтры */}
      <div className={styles.filtersDesktop}>
        <div className={styles.filtersCard}>
          <div className={styles.filtersHeader}>
            <h3><FiFilter /> Фильтры</h3>
            {hasActiveFilters && (
              <button onClick={clearFilters} className={styles.clearBtn}>
                <FiX /> Сбросить
              </button>
            )}
          </div>
          <div className={styles.filtersGrid}>
            <div className={styles.filterGroup}>
              <label>Категория</label>
              <select name="categoryId" value={filters.categoryId} onChange={handleFilterChange}>
                <option value="">Все категории</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
            <div className={styles.filterGroup}>
              <label>Поиск</label>
              <div className={styles.searchWrapper}>
                <FiSearch className={styles.searchIcon} />
                <input 
                  type="text" 
                  name="search" 
                  value={filters.search} 
                  onChange={handleFilterChange} 
                  placeholder="Поиск услуг..." 
                />
              </div>
            </div>
            <div className={styles.filterGroup}>
              <label>Цена от</label>
              <input 
                type="number" 
                name="minPrice" 
                value={filters.minPrice} 
                onChange={handleFilterChange} 
                placeholder="0 ₽" 
              />
            </div>
            <div className={styles.filterGroup}>
              <label>Цена до</label>
              <input 
                type="number" 
                name="maxPrice" 
                value={filters.maxPrice} 
                onChange={handleFilterChange} 
                placeholder="9999 ₽" 
              />
            </div>
          </div>
        </div>
      </div>

      {/* Мобильные фильтры */}
      <div className={styles.filtersMobile}>
        <button onClick={() => setShowFilters(true)} className={styles.showFiltersBtn}>
          <FiFilter /> Фильтры {hasActiveFilters && <span className={styles.filterBadge}>•</span>}
        </button>
        
        {showFilters && (
          <div className={styles.modalOverlay} onClick={() => setShowFilters(false)}>
            <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
              <div className={styles.modalHeader}>
                <h3>Фильтры</h3>
                <button onClick={() => setShowFilters(false)} className={styles.closeModalBtn}>
                  <FiX />
                </button>
              </div>
              <div className={styles.modalBody}>
                <div className={styles.filterGroup}>
                  <label>Категория</label>
                  <select name="categoryId" value={filters.categoryId} onChange={handleFilterChange}>
                    <option value="">Все категории</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
                <div className={styles.filterGroup}>
                  <label>Поиск</label>
                  <div className={styles.searchWrapper}>
                    <FiSearch className={styles.searchIcon} />
                    <input 
                      type="text" 
                      name="search" 
                      value={filters.search} 
                      onChange={handleFilterChange} 
                      placeholder="Поиск услуг..." 
                    />
                  </div>
                </div>
                <div className={styles.filterGroup}>
                  <label>Цена от</label>
                  <input 
                    type="number" 
                    name="minPrice" 
                    value={filters.minPrice} 
                    onChange={handleFilterChange} 
                    placeholder="0 ₽" 
                  />
                </div>
                <div className={styles.filterGroup}>
                  <label>Цена до</label>
                  <input 
                    type="number" 
                    name="maxPrice" 
                    value={filters.maxPrice} 
                    onChange={handleFilterChange} 
                    placeholder="9999 ₽" 
                  />
                </div>
              </div>
              <div className={styles.modalFooter}>
                <button onClick={clearFilters} className={styles.clearFiltersBtn}>Сбросить все</button>
                <button onClick={() => setShowFilters(false)} className={styles.applyFiltersBtn}>Применить</button>
              </div>
            </div>
          </div>
        )}
      </div>

      {services.length === 0 ? (
        <div className={styles.emptyState}>
          <p>Услуги не найдены</p>
          <button onClick={clearFilters} className={styles.resetBtn}>Сбросить фильтры</button>
        </div>
      ) : (
        <>
          <div className={styles.resultsCount}>
            Найдено {services.length} услуг(а)
          </div>
          <div className={styles.grid}>
            {services.map(service => (
              <div key={service.id} className={styles.serviceCard}>
                {service.photo && (
                  <div className={styles.imageWrapper}>
                    <img src={`/uploads/${service.photo}`} alt={service.name} />
                  </div>
                )}
                <div className={styles.serviceContent}>
                  <h3>{service.name}</h3>
                  <p className={styles.price}>{service.price} ₽</p>
                  <Link to={`/services/${service.id}`}>
                    <button className={styles.detailsBtn}>Подробнее</button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default Catalog;