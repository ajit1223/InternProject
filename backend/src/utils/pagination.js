function buildPagination(req) {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.max(parseInt(req.query.limit) || 10, 1);
  const skip = (page - 1) * limit;

  const sortField = req.query.sort || "createdAt";
  const sortOrder = req.query.order === "desc" ? -1 : 1;

  return { page, limit, skip, sort: { [sortField]: sortOrder } };
}

module.exports = { buildPagination };
