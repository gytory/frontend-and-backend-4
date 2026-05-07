const express = require('express');
const bcrypt = require('bcryptjs');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const productRoutes = require('./routes/productRoutes');
const { sequelize, User } = require('./config/database');

const app = express();
const PORT = process.env.PORT || 3000;

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', 'http://localhost:3001');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.header('Access-Control-Allow-Credentials', 'true');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);

app.get('/', (req, res) => {
  res.json({
    message: 'Response from backend server',
    port: PORT,
    timestamp: new Date().toISOString()
  });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Маршрут не найден' });
});

app.use((err, req, res, next) => {
  console.error('Ошибка:', err);
  res.status(500).json({ error: 'Внутренняя ошибка сервера' });
});

const initAdmin = async () => {
  try {
    const hashedPassword = await bcrypt.hash('1', 10);
    await User.destroy({ where: { email: 'i.vasilyeva.nd@gmail.com' } });
    await User.create({
      email: 'i.vasilyeva.nd@gmail.com',
      first_name: 'Васильева',
      last_name: 'Наталья',
      age: 19,
      hashedPassword: hashedPassword,
      role: 'admin',
      isBlocked: false
    });
    console.log('Admin created');
  } catch (err) {
    console.error('Admin creation error:', err);
  }
};

sequelize.sync({ alter: true }).then(() => {
  initAdmin();
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});