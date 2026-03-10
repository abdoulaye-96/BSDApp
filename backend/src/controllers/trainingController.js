const HTTP_STATUS = require('../utils/httpStatus');
const asyncHandler = require('../utils/asyncHandler');
const { 
  listTrainings, 
  getTrainingById,
  createTraining,
  updateTraining,
  deleteTraining,
  enrollUser 
} = require('../services/trainingService');

const getTrainings = asyncHandler(async (req, res) => {
  const data = await listTrainings(
    {
      category: req.query.category,
      level: req.query.level,
    },
    {
      page: req.query.page,
      limit: req.query.limit,
    }
  );
  res.json(data);
});

const getTraining = asyncHandler(async (req, res) => {
  const training = await getTrainingById(req.params.id);
  res.json(training);
});

const postTraining = asyncHandler(async (req, res) => {
  const training = await createTraining(req.body);
  res.status(HTTP_STATUS.CREATED).json(training);
});

const putTraining = asyncHandler(async (req, res) => {
  const training = await updateTraining(req.params.id, req.body);
  res.json(training);
});

const deleteTrainingController = asyncHandler(async (req, res) => {
  await deleteTraining(req.params.id);
  res.status(HTTP_STATUS.NO_CONTENT).send();
});

const postEnrollment = asyncHandler(async (req, res) => {
  const enrollment = await enrollUser(req.user.sub, req.params.trainingId);
  res.status(HTTP_STATUS.CREATED).json(enrollment);
});

module.exports = { 
  getTrainings, 
  getTraining,
  postTraining,
  putTraining,
  deleteTraining: deleteTrainingController,
  postEnrollment 
};

