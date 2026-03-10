const axios = require('axios');
const Resource = require('../models/Resource');
const Training = require('../models/Training');
const JobOffer = require('../models/JobOffer');
const ExternalProvider = require('../models/ExternalProvider');
const logger = require('../utils/logger');

const providerHandlers = {
  resource: async (provider, item) => {
    await Resource.findOneAndUpdate(
      { 'externalSource.provider': provider.name, 'externalSource.resourceId': item.id },
      {
        title: item.title,
        description: item.description,
        url: item.url,
        tags: item.tags,
        externalSource: {
          provider: provider.name,
          resourceId: item.id,
          syncedAt: new Date(),
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  },
  training: async (provider, item) => {
    await Training.findOneAndUpdate(
      { 'externalSource.provider': provider.name, 'externalSource.trainingId': item.id },
      {
        title: item.title,
        description: item.description,
        category: item.category,
        level: item.level,
        sessions: item.sessions,
        externalSource: {
          provider: provider.name,
          trainingId: item.id,
          syncedAt: new Date(),
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  },
  job: async (provider, item) => {
    await JobOffer.findOneAndUpdate(
      { 'externalSource.provider': provider.name, 'externalSource.jobId': item.id },
      {
        title: item.title,
        company: item.company,
        location: item.location,
        description: item.description,
        tags: item.tags,
        externalSource: {
          provider: provider.name,
          jobId: item.id,
          syncedAt: new Date(),
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  },
};

async function syncProviderData(provider) {
  try {
    const response = await axios.get(provider.baseUrl, {
      headers: provider.authConfig?.headers,
      params: provider.authConfig?.params,
      timeout: 10000,
    });
    const handler = providerHandlers[provider.type];
    if (!handler) return;
    const items = Array.isArray(response.data) ? response.data : response.data.items;
    for (const item of items) {
      await handler(provider, item);
    }
    provider.lastSyncAt = new Date();
    await provider.save();
    logger.info({ provider: provider.name, count: items.length }, 'External sync complete');
  } catch (error) {
    logger.error({ err: error, provider: provider.name }, 'External sync failed');
  }
}

async function syncAllProviders() {
  const providers = await ExternalProvider.find({ isActive: true });
  for (const provider of providers) {
    // eslint-disable-next-line no-await-in-loop
    await syncProviderData(provider);
  }
}

module.exports = { syncAllProviders, syncProviderData };

