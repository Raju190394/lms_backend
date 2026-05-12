const { sendResponse } = require('../utils/response');

const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  sendResponse(res, statusCode, false, message);
};

const notFound = (req, res, next) => {
  sendResponse(res, 404, false, `Not Found - ${req.originalUrl}`);
};

module.exports = { errorHandler, notFound };
