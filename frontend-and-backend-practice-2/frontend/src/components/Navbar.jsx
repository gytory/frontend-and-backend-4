import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';

const Navbar = () => {
  const navigate = useNavigate();
  const [role, setRole] = useState(null);
  const isAuth = !!localStorage.getItem('accessToken');

  useEffect(() => {
    if (isAuth) {
      authAPI.getMe()
        .then(res => setRole(res.data.role))
        .catch(() => setRole(null));
    }
  }, [isAuth]);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="logo">Магазин Пряжи</Link>
      <div className="nav-links">
        {isAuth ? (
          <>
            <Link to="/">Товары</Link>
            {(role === 'seller' || role === 'admin') && (
              <Link to="/products/new">Добавить товар</Link>
            )}
            {role === 'admin' && (
              <Link to="/users">Пользователи</Link>
            )}
            <span>
              {role === 'admin' ? 'Администратор' : role === 'seller' ? 'Продавец' : 'Покупатель'}
            </span>
            
            <button onClick={handleLogout} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#e74c3c' }}>Выйти</button>
          </>
        ) : (
          <>
            <Link to="/login">Вход</Link>
            <Link to="/register">Регистрация</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
