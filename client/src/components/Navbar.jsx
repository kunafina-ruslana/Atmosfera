import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { FiMenu, FiX } from 'react-icons/fi';
import styles from './Navbar.module.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  return (
    <nav className={styles.navbar}>
      <div className={styles.container}>
        {/* Левая часть - публичные ссылки */}
        <div className={styles.navLeft}>
          <Link to="/" onClick={closeMobileMenu}>Главная</Link>
          <Link to="/catalog" onClick={closeMobileMenu}>Услуги</Link>
          <Link to="/about" onClick={closeMobileMenu}>О салоне</Link>
        </div>

        {/* Центр - логотип */}
        <Link to="/" className={styles.logo} onClick={closeMobileMenu}>
          <img src="../../public/icons/logo.svg" alt="Logo" />
        </Link>

        {/* Правая часть - ссылки авторизации */}
        <div className={styles.navRight}>
          {user && (
            <>
              <Link to="/profile" onClick={closeMobileMenu}>Профиль</Link>
              {user.role === 'master' && <Link to="/master-dashboard" onClick={closeMobileMenu}>Расписание</Link>}
              {user.role === 'admin' && <Link to="/admin" onClick={closeMobileMenu}>Админ-панель</Link>}
              {user && user.role === 'master' && (
                <Link to="/master-schedule" onClick={closeMobileMenu}>Мое расписание</Link>
              )}
              {user && user.role === 'admin' && (
                <Link to="/admin-schedule" onClick={closeMobileMenu}>Расписание мастеров</Link>
              )}
            </>
          )}
          {!user ? (
            <>
              <Link to="/login" onClick={closeMobileMenu}>Войти в профиль</Link>
              <Link to="/register" onClick={closeMobileMenu}>Зарегистрироваться</Link>
            </>
          ) : (
            <button onClick={handleLogout} className={styles.logoutBtn}>Выйти</button>
          )}
        </div>

        {/* Кнопка гамбургер-меню для мобильных устройств */}
        <button className={styles.menuToggle} onClick={toggleMobileMenu}>
          {mobileMenuOpen ? <FiX /> : <FiMenu />}
        </button>
      </div>

      {/* Мобильное меню */}
      <div className={`${styles.mobileMenu} ${mobileMenuOpen ? styles.active : ''}`}>
        <div className={styles.mobileNavLinks}>
          <Link to="/" onClick={closeMobileMenu}>Главная</Link>
          <Link to="/catalog" onClick={closeMobileMenu}>Услуги</Link>
          <Link to="/about" onClick={closeMobileMenu}>О салоне</Link>
          
          {user && (
            <>
              <Link to="/profile" onClick={closeMobileMenu}>Профиль</Link>
              {user.role === 'master' && <Link to="/master-dashboard" onClick={closeMobileMenu}>Расписание</Link>}
              {user.role === 'admin' && <Link to="/admin" onClick={closeMobileMenu}>Админ-панель</Link>}
              {user && user.role === 'master' && (
                <Link to="/master-schedule" onClick={closeMobileMenu}>Мое расписание</Link>
              )}
              {user && user.role === 'admin' && (
                <Link to="/admin-schedule" onClick={closeMobileMenu}>Расписание мастеров</Link>
              )}
            </>
          )}
          
          {!user ? (
            <>
              <Link to="/login" onClick={closeMobileMenu}>Войти в профиль</Link>
              <Link to="/register" onClick={closeMobileMenu}>Зарегистрироваться</Link>
            </>
          ) : (
            <button onClick={handleLogout} className={styles.mobileLogoutBtn}>Выйти</button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;