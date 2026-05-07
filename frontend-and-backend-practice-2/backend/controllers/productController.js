const { Product } = require('../config/database');
const { invalidateProductsCache } = require('../middleware/cache');

exports.createProduct = async (req, res) => {
  try {
    const { title, category, description, price } = req.body;

    if (!title || !category || !description || price === undefined) {
      return res.status(400).json({ error: 'Все поля обязательны для заполнения' });
    }

    const newProduct = await Product.create({
      title,
      category,
      description,
      price: Number(price),
      createdBy: req.user.sub
    });

    await invalidateProductsCache();

    res.status(201).json(newProduct);
  } catch (err) {
    console.error('Create product error:', err);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};

exports.getAllProducts = async (req, res) => {
  try {
    const products = await Product.findAll();
    if (req.cacheKey) {
      await require('../middleware/cache').saveToCache(req.cacheKey, products, req.cacheTTL);
    }
    res.status(200).json({ source: 'server', data: products });
  } catch (err) {
    console.error('Get products error:', err);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};

exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Товар не найден' });
    }
    if (req.cacheKey) {
      await require('../middleware/cache').saveToCache(req.cacheKey, product, req.cacheTTL);
    }
    res.status(200).json({ source: 'server', data: product });
  } catch (err) {
    console.error('Get product by id error:', err);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Товар не найден' });
    }

    const { title, category, description, price } = req.body;
    if (title !== undefined) product.title = title;
    if (category !== undefined) product.category = category;
    if (description !== undefined) product.description = description;
    if (price !== undefined) product.price = Number(price);

    await product.save();
    await invalidateProductsCache(product.id);

    res.status(200).json(product);
  } catch (err) {
    console.error('Update product error:', err);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Товар не найден' });
    }

    await product.destroy();
    await invalidateProductsCache(req.params.id);

    res.status(200).json({ message: 'Товар удалён' });
  } catch (err) {
    console.error('Delete product error:', err);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};