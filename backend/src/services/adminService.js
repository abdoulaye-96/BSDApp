const User = require('../models/User');
const Resource = require('../models/Resource');
const Training = require('../models/Training');
const JobOffer = require('../models/JobOffer');
const Enrollment = require('../models/Enrollment');
const Application = require('../models/Application');

async function getStatistics() {
  try {
    const [
      totalUsers,
      totalLearners,
      totalAdmins,
      totalResources,
      totalLocalResources,
      totalExternalResources,
      totalTrainings,
      totalJobOffers,
      totalEnrollments,
      totalApplications,
      recentUsers,
      recentResources,
    ] = await Promise.all([
      User.countDocuments({ isActive: true }),
      User.countDocuments({ role: 'learner', isActive: true }),
      User.countDocuments({ role: 'admin', isActive: true }),
      Resource.countDocuments({ isActive: true }),
      Resource.countDocuments({ isActive: true, isExternal: false }),
      Resource.countDocuments({ isActive: true, isExternal: true }),
      Training.countDocuments({ isPublished: true }),
      JobOffer.countDocuments({ isActive: true }),
      Enrollment.countDocuments(),
      Application.countDocuments(),
      User.find({ isActive: true })
        .sort('-createdAt')
        .limit(5)
        .select('email role createdAt')
        .lean(),
      Resource.find({ isActive: true })
        .sort('-createdAt')
        .limit(5)
        .populate('createdBy', 'email')
        .select('title type createdAt createdBy')
        .lean(),
    ]);

    // Statistiques par type de ressource
    const resourcesByType = await Resource.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$type', count: { $sum: 1 } } },
    ]);

    // Statistiques par catégorie de formation
    const trainingsByCategory = await Training.aggregate([
      { $match: { isPublished: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);

    return {
      users: {
        total: totalUsers,
        learners: totalLearners,
        admins: totalAdmins,
        recent: recentUsers,
      },
      resources: {
        total: totalResources,
        local: totalLocalResources,
        external: totalExternalResources,
        byType: resourcesByType.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {}),
        recent: recentResources,
      },
      trainings: {
        total: totalTrainings,
        byCategory: trainingsByCategory.reduce((acc, item) => {
          acc[item._id || 'uncategorized'] = item.count;
          return acc;
        }, {}),
      },
      jobs: {
        total: totalJobOffers,
      },
      enrollments: {
        total: totalEnrollments,
      },
      applications: {
        total: totalApplications,
      },
    };
  } catch (error) {
    throw error;
  }
}

module.exports = { getStatistics };

