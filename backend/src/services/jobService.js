const JobOffer = require('../models/JobOffer');
const Application = require('../models/Application');

async function listJobOffers(filters = {}, options = {}) {
  const query = {};
  if (filters.search) {
    query.$text = { $search: filters.search };
  }
  if (filters.tags?.length) {
    query.tags = { $in: filters.tags };
  }
  if (filters.location) {
    query.location = filters.location;
  }

  const page = Number(options.page) || 1;
  const limit = Number(options.limit) || 10;

  const [items, total] = await Promise.all([
    JobOffer.find(query)
      .skip((page - 1) * limit)
      .limit(limit)
      .sort('-createdAt')
      .populate('postedBy', 'email profile'),
    JobOffer.countDocuments(query),
  ]);

  const totalPages = Math.ceil(total / limit);

  return { 
    items, 
    meta: { 
      total, 
      page, 
      limit, 
      totalPages 
    } 
  };
}

async function getJobById(id) {
  const job = await JobOffer.findById(id).populate('postedBy', 'email profile');
  if (!job) {
    const ApiError = require('../utils/ApiError');
    const HTTP_STATUS = require('../utils/httpStatus');
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Job offer not found');
  }
  return job;
}

async function createJobOffer(payload) {
  return JobOffer.create(payload);
}

async function updateJobOffer(id, payload) {
  const job = await JobOffer.findByIdAndUpdate(
    id,
    { ...payload, updatedAt: new Date() },
    { new: true, runValidators: true }
  ).populate('postedBy', 'email profile');
  
  if (!job) {
    const ApiError = require('../utils/ApiError');
    const HTTP_STATUS = require('../utils/httpStatus');
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Job offer not found');
  }
  
  return job;
}

async function deleteJobOffer(id) {
  const job = await JobOffer.findByIdAndDelete(id);
  
  if (!job) {
    const ApiError = require('../utils/ApiError');
    const HTTP_STATUS = require('../utils/httpStatus');
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Job offer not found');
  }
  
  // Optionally, delete related applications
  await Application.deleteMany({ jobOffer: id });
  
  return { message: 'Job offer deleted successfully' };
}

async function applyToJob(userId, jobId, payload) {
  const application = await Application.findOneAndUpdate(
    { user: userId, jobOffer: jobId },
    { user: userId, jobOffer: jobId, ...payload },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  return application;
}

module.exports = { 
  listJobOffers, 
  getJobById,
  createJobOffer,
  updateJobOffer,
  deleteJobOffer,
  applyToJob 
};

