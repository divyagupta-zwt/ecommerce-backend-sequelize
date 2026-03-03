'use strict';

exports.buildPaginationOptions=(query)=>{
    const page= Math.max(parseInt(query.page) || 1, 1);
    const limit = Math.min(
        Math.max(parseInt(query.limit) || parseInt(process.env.DEFAULT_PAGE_SIZE) || 10, 1),
        parseInt(process.env.MAX_PAGE_SIZE) || 100
    );
    const offset= (page - 1) * limit;

    const sortField= query.sortBy || 'created_at';
    const sortOrder= (query.sortOrder || 'DESC').toUpperCase()=== 'ASC' ? 'ASC' : 'DESC';

    return {page, limit, offset, sortField, sortOrder};
};

exports.buildPaginationMeta = (count, page, limit) => {
    const totalPages = Math.ceil(count / limit);
    return {
        total: count,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
    };
};

exports.asyncHandler=(fn)=>(req, res, next)=>{
    Promise.resolve(fn(req, res, next)).catch(next);
};