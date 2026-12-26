export const toSkipTake = ({ page, pageSize }) => ({ skip: (page - 1) * pageSize, take: pageSize });

export const toMeta = ({ page, pageSize }, total) => ({
  page,
  pageSize,
  total,
  pageCount: Math.max(1, Math.ceil(total / pageSize)),
});
