const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { ROLES } = require('../config/constants');
const { generateAccessToken, generateRefreshToken } = require('../services/tokenService');
const { User } = require('../config/database');

const refreshTokens = new Set();

exports.register = async (req, res) => {
  try {
    const { email, first_name, last_name, age, password, role } = req.body;

    if (!email || !first_name || !last_name || age === undefined || !password) {
      return res.status(400).json({ error: 'Все поля обязательны' });
    }

    if (age < 0 || age > 150) {
      return res.status(400).json({ error: 'Возраст должен быть от 0 до 150' });
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'Email уже существует' });
    }

    let userRole = ROLES.USER;
    if (role && Object.values(ROLES).includes(role)) {
      userRole = role;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({
      email,
      first_name,
      last_name,
      age,
      hashedPassword,
      role: userRole,
      isBlocked: false
    });

    console.log(`User created: ${newUser.email} at ${new Date().toISOString()}`);

    const { hashedPassword: _, ...userWithoutPassword } = newUser.toJSON();
    res.status(201).json(userWithoutPassword);
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email и пароль обязательны' });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'Неверный email или пароль' });
    }

    if (user.isBlocked) {
      return res.status(403).json({ error: 'Аккаунт заблокирован' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.hashedPassword);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Неверный email или пароль' });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    refreshTokens.add(refreshToken);

    console.log(`User logged in: ${user.email} at ${new Date().toISOString()}`);

    res.status(200).json({
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        age: user.age,
        role: user.role
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};

exports.refresh = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ error: 'Отсутствует refresh токен' });
    }

    if (!refreshTokens.has(refreshToken)) {
      return res.status(401).json({ error: 'Недействительный refresh токен' });
    }

    const { REFRESH_SECRET } = require('../config/constants');
    const payload = jwt.verify(refreshToken, REFRESH_SECRET);
    
    const user = await User.findByPk(payload.sub);
    if (!user || user.isBlocked) {
      return res.status(401).json({ error: 'Пользователь не найден или заблокирован' });
    }

    refreshTokens.delete(refreshToken);
    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);
    refreshTokens.add(newRefreshToken);

    res.json({ accessToken: newAccessToken, refreshToken: newRefreshToken });
  } catch (err) {
    console.error('Refresh error:', err);
    return res.status(401).json({ error: 'Недействительный refresh токен' });
  }
};

exports.me = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.sub, {
      attributes: { exclude: ['hashedPassword'] }
    });
    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }
    res.status(200).json(user);
  } catch (err) {
    console.error('Me error:', err);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};