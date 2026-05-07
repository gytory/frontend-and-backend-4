const { User } = require('../config/database');
const { ROLES } = require('../config/constants');
const { invalidateUsersCache } = require('../middleware/cache');

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['hashedPassword'] },
      order: [['created_at', 'DESC']]
    });
    console.log(`Admin fetched all users at ${new Date().toISOString()}`);
    if (req.cacheKey) {
      await require('../middleware/cache').saveToCache(req.cacheKey, users, req.cacheTTL);
    }
    res.status(200).json({ source: 'server', data: users });
  } catch (err) {
    console.error('Get all users error:', err);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['hashedPassword'] }
    });
    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }
    if (req.cacheKey) {
      await require('../middleware/cache').saveToCache(req.cacheKey, user, req.cacheTTL);
    }
    res.status(200).json({ source: 'server', data: user });
  } catch (err) {
    console.error('Get user by id error:', err);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

    const { first_name, last_name, age, role, isBlocked } = req.body;

    if (first_name !== undefined) user.first_name = first_name;
    if (last_name !== undefined) user.last_name = last_name;
    if (age !== undefined) {
      if (age < 0 || age > 150) {
        return res.status(400).json({ error: 'Возраст должен быть от 0 до 150' });
      }
      user.age = age;
    }
    if (role !== undefined && Object.values(ROLES).includes(role)) user.role = role;
    if (isBlocked !== undefined) user.isBlocked = isBlocked;

    user.updated_at = new Date();
    await user.save();

    console.log(`User updated: ${user.email} at ${new Date().toISOString()}`);
    await invalidateUsersCache(user.id);

    const { hashedPassword, ...userWithoutPassword } = user.toJSON();
    res.status(200).json(userWithoutPassword);
  } catch (err) {
    console.error('Update user error:', err);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};

exports.blockUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

    user.isBlocked = true;
    user.updated_at = new Date();
    await user.save();

    console.log(`User blocked: ${user.email} at ${new Date().toISOString()}`);
    await invalidateUsersCache(user.id);

    res.status(200).json({ message: 'Пользователь заблокирован' });
  } catch (err) {
    console.error('Block user error:', err);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};