const HTTP_STATUS = require('../utils/httpStatus');
const asyncHandler = require('../utils/asyncHandler');
const { 
  listJobOffers, 
  getJobById,
  createJobOffer,
  updateJobOffer,
  deleteJobOffer,
  applyToJob 
} = require('../services/jobService');

const getJobOffers = asyncHandler(async (req, res) => {
  const data = await listJobOffers(
    {
      search: req.query.q,
      tags: req.query.tags?.split(',').filter(Boolean),
      location: req.query.location,
    },
    {
      page: req.query.page,
      limit: req.query.limit,
    }
  );
  res.json(data);
});

const getJob = asyncHandler(async (req, res) => {
  const job = await getJobById(req.params.id);
  res.json(job);
});

const postJob = asyncHandler(async (req, res) => {
  const job = await createJobOffer(req.body);
  res.status(HTTP_STATUS.CREATED).json(job);
});

const putJob = asyncHandler(async (req, res) => {
  const job = await updateJobOffer(req.params.id, req.body);
  res.json(job);
});

const deleteJob = asyncHandler(async (req, res) => {
  await deleteJobOffer(req.params.id);
  res.status(HTTP_STATUS.NO_CONTENT).send();
});

const postJobApplication = asyncHandler(async (req, res) => {
  const application = await applyToJob(req.user.sub, req.params.jobId, req.body);
  res.status(HTTP_STATUS.CREATED).json(application);
});

module.exports = { 
  getJobOffers, 
  getJob,
  postJob,
  putJob,
  deleteJob,
  postJobApplication 
};

