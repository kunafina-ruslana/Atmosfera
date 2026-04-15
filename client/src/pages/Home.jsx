import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div>

      <div className="title" style={{ textAlign: 'center' }}>
        <h1>Cалон красоты «Atmosfera»</h1>
        <p style={{ fontSize: '16px', marginTop: '10px' }}>Профессиональные услуги красоты по доступным ценам</p>
        <Link to="/catalog">
          <button className="titlebtn" style={{ marginTop: '20px' }}>Записаться сейчас</button>
        </Link>
      </div>

    </div>
  );
};

export default Home;