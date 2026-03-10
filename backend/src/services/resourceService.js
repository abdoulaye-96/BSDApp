const Resource = require('../models/Resource');
const { searchExternalResources } = require('./externalSearchService');

async function listResources(filters = {}, options = {}) {
  console.log(`[ResourceService] listResources appelé avec filters:`, filters);
  
  const query = { isActive: true };
  
  // Recherche dans le titre et la description (base de données locale)
  if (filters.search) {
    const searchRegex = new RegExp(filters.search, 'i');
    query.$or = [
      { title: searchRegex },
      { description: searchRegex },
    ];
  }
  
  if (filters.tags?.length) {
    query.tags = { $in: filters.tags };
  }

  const page = Number(options.page) || 1;
  const limit = Number(options.limit) || 12;

  // Si une recherche est effectuée, récupérer TOUS les résultats locaux (sans pagination)
  // et ajouter les résultats externes, puis paginer le tout
  const hasSearch = filters.search && typeof filters.search === 'string' && filters.search.trim().length > 0;
  
  console.log(`[ResourceService] hasSearch: ${hasSearch}, search term: "${filters.search}"`);
  
  let localItems, localTotal;
  
  if (hasSearch) {
    // Pour une recherche, récupérer tous les résultats locaux
    [localItems, localTotal] = await Promise.all([
      Resource.find(query)
        .sort('-createdAt')
        .populate('createdBy', 'email profile'),
      Resource.countDocuments(query),
    ]);
  } else {
    // Sans recherche, paginer directement
    [localItems, localTotal] = await Promise.all([
      Resource.find(query)
        .skip((page - 1) * limit)
        .limit(limit)
        .sort('-createdAt')
        .populate('createdBy', 'email profile'),
      Resource.countDocuments(query),
    ]);
  }

  let allItems = [...localItems];
  let total = localTotal;

  // Si une recherche est effectuée, ajouter les résultats externes
  if (hasSearch) {
    try {
      console.log(`[ResourceService] Recherche externe pour: "${filters.search}"`);
      const externalResults = await searchExternalResources(filters.search, {
        limit: 20, // Limiter à 20 résultats externes
      });

      if (!Array.isArray(externalResults)) {
        console.warn('[ResourceService] externalResults n\'est pas un tableau:', typeof externalResults);
        return { 
          items: localItems, 
          meta: { 
            total: localTotal, 
            page, 
            limit,
            totalPages: Math.ceil(localTotal / limit),
            localCount: localTotal,
            externalCount: 0,
          } 
        };
      }

      console.log(`[ResourceService] ${externalResults.length} résultats externes trouvés`);

      // Convertir les résultats externes au format Resource
      const externalResources = externalResults.map((ext) => {
        const tags = [];
        if (ext.categories && Array.isArray(ext.categories)) {
          tags.push(...ext.categories);
        }
        if (ext.source) {
          tags.push(ext.source);
        }
        
        return {
          _id: `ext_${ext.externalId || Date.now() + Math.random()}`,
          title: ext.title || 'Sans titre',
          description: ext.description || `${ext.authors?.join(', ') || ''} - ${ext.publishedDate || ''}`,
          type: ext.type || 'book',
          url: ext.url || ext.previewLink || ext.infoLink || '',
          tags: tags,
          imageUrl: ext.imageUrl || '',
          authors: Array.isArray(ext.authors) ? ext.authors : [],
          publisher: ext.publisher || '',
          publishedDate: ext.publishedDate || '',
          isExternal: true,
          externalSource: {
            provider: ext.source || 'unknown',
            resourceId: ext.externalId || '',
          },
          createdAt: new Date(),
          updatedAt: new Date(),
        };
      });

      // Combiner les résultats (locaux en premier, puis externes)
      allItems = [...localItems, ...externalResources];
      total = localTotal + externalResources.length;
      console.log(`[ResourceService] Total combiné: ${total} (${localTotal} locaux + ${externalResources.length} externes)`);
    } catch (error) {
      // En cas d'erreur, continuer avec seulement les résultats locaux
      console.error('Erreur lors de la recherche externe:', error);
    }
  }

  // Pagination sur les résultats combinés (seulement si recherche ou si on a combiné des résultats)
  let paginatedItems = allItems;
  if (hasSearch || allItems.length > limit) {
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    paginatedItems = allItems.slice(startIndex, endIndex);
  }
  
  const totalPages = Math.ceil(total / limit);

  return { 
    items: paginatedItems, 
    meta: { 
      total, 
      page, 
      limit,
      totalPages,
      localCount: localTotal,
      externalCount: total - localTotal,
    } 
  };
}

async function createResource(payload) {
  return Resource.create(payload);
}

async function getResourceById(id) {
  const resource = await Resource.findById(id).populate('createdBy', 'email profile');
  if (!resource) {
    const ApiError = require('../utils/ApiError');
    const HTTP_STATUS = require('../utils/httpStatus');
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Resource not found');
  }
  return resource;
}

async function updateResource(id, payload) {
  const resource = await Resource.findByIdAndUpdate(
    id,
    { ...payload, updatedAt: new Date() },
    { new: true, runValidators: true }
  ).populate('createdBy', 'email profile');
  
  if (!resource) {
    const ApiError = require('../utils/ApiError');
    const HTTP_STATUS = require('../utils/httpStatus');
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Resource not found');
  }
  
  return resource;
}

async function deleteResource(id) {
  // Soft delete : on met isActive à false au lieu de supprimer
  const resource = await Resource.findByIdAndUpdate(
    id,
    { isActive: false, updatedAt: new Date() },
    { new: true }
  );
  
  if (!resource) {
    const ApiError = require('../utils/ApiError');
    const HTTP_STATUS = require('../utils/httpStatus');
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Resource not found');
  }
  
  return resource;
}

module.exports = { listResources, createResource, getResourceById, updateResource, deleteResource };

