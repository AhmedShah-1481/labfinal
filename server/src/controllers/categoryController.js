const Category = require('../models/Category');

const getCategories = async (req, res) => {
  const categories = await Category.find({ is_active: true });
  res.json(categories);
};

const createCategory = async (req, res) => {
  const { name, slug } = req.body;
  const category = await Category.create({ name, slug });
  res.status(201).json(category);
};

module.exports = { getCategories, createCategory };
