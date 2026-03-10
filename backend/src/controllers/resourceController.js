const HTTP_STATUS = require('../utils/httpStatus');
const asyncHandler = require('../utils/asyncHandler');
const { listResources, createResource, getResourceById, updateResource, deleteResource } = require('../services/resourceService');

const getResources = asyncHandler(async (req, res) => {
  console.log(`[ResourceController] GET /resources - Query:`, req.query);
  console.log(`[ResourceController] Paramètre 'q' reçu:`, req.query.q, `(type: ${typeof req.query.q})`);
  
  const searchTerm = req.query.q;
  const hasSearch = searchTerm && typeof searchTerm === 'string' && searchTerm.trim().length > 0;
  
  console.log(`[ResourceController] Recherche active: ${hasSearch}, terme: "${searchTerm}"`);
  
  const data = await listResources(
    {
      search: hasSearch ? searchTerm.trim() : undefined,
      tags: req.query.tags?.split(',').filter(Boolean),
    },
    {
      page: req.query.page,
      limit: req.query.limit,
    }
  );
  console.log(`[ResourceController] Résultats: ${data.items.length} items, total: ${data.meta.total}`);
  res.json(data);
});

const getResource = asyncHandler(async (req, res) => {
  const resource = await getResourceById(req.params.id);
  res.json(resource);
});

const postResource = asyncHandler(async (req, res) => {
  const resource = await createResource({ ...req.body, createdBy: req.user?.sub });
  res.status(HTTP_STATUS.CREATED).json(resource);
});

const putResource = asyncHandler(async (req, res) => {
  const resource = await updateResource(req.params.id, req.body);
  res.json(resource);
});

const deleteResourceController = asyncHandler(async (req, res) => {
  await deleteResource(req.params.id);
  res.status(HTTP_STATUS.NO_CONTENT).send();
});

module.exports = { getResources, getResource, postResource, putResource, deleteResource: deleteResourceController };

