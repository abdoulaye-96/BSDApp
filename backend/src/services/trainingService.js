const Training = require('../models/Training');
const Enrollment = require('../models/Enrollment');

async function listTrainings(filters = {}, options = {}) {
  const query = {};
  if (filters.category) {
    query.category = filters.category;
  }
  if (filters.level) {
    query.level = filters.level;
  }

  const page = Number(options.page) || 1;
  const limit = Number(options.limit) || 10;

  const [items, total] = await Promise.all([
    Training.find(query)
      .skip((page - 1) * limit)
      .limit(limit)
      .sort('title'),
    Training.countDocuments(query),
  ]);

  return { items, meta: { total, page, limit } };
}

async function getTrainingById(id) {
  const training = await Training.findById(id)
    .populate('instructors', 'email profile')
    .populate('createdBy', 'email profile');
  if (!training) {
    const ApiError = require('../utils/ApiError');
    const HTTP_STATUS = require('../utils/httpStatus');
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Training not found');
  }
  return training;
}

async function createTraining(payload) {
  return Training.create(payload);
}

async function updateTraining(id, payload) {
  const training = await Training.findByIdAndUpdate(
    id,
    { ...payload, updatedAt: new Date() },
    { new: true, runValidators: true }
  )
    .populate('instructors', 'email profile');
  
  if (!training) {
    const ApiError = require('../utils/ApiError');
    const HTTP_STATUS = require('../utils/httpStatus');
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Training not found');
  }
  
  return training;
}

async function deleteTraining(id) {
  // Suppression complète (pas de soft delete pour les formations)
  const training = await Training.findByIdAndDelete(id);
  
  if (!training) {
    const ApiError = require('../utils/ApiError');
    const HTTP_STATUS = require('../utils/httpStatus');
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Training not found');
  }
  
  return training;
}

async function enrollUser(userId, trainingId) {
  const enrollment = await Enrollment.findOneAndUpdate(
    { user: userId, training: trainingId },
    { user: userId, training: trainingId },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  return enrollment;
}

module.exports = { 
  listTrainings, 
  getTrainingById,
  createTraining,
  updateTraining,
  deleteTraining,
  enrollUser 
};

