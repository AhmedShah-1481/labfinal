const Notification = require('../models/Notification');

const notify = async (userId, title, message, type = 'system', link = '') => {
  await Notification.create({ user_id: userId, title, message, type, link });
};

module.exports = { notify };
