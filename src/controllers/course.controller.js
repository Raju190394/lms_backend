const courseService = require('../services/course.service');
const { sendResponse } = require('../utils/response');

const createCourse = async (req, res, next) => {
  try {
    const course = await courseService.createCourse(req.body);
    sendResponse(res, 201, true, 'Course created', course);
  } catch (error) {
    next(error);
  }
};

const getCourses = async (req, res, next) => {
  try {
    const filters = req.user?.role === 'ADMIN' ? {} : { isPublished: true };
    const courses = await courseService.getCourses(filters);
    sendResponse(res, 200, true, 'Courses fetched', courses);
  } catch (error) {
    next(error);
  }
};

const getCourseById = async (req, res, next) => {
  try {
    const course = await courseService.getCourseById(req.params.id);
    if (!course) {
      return sendResponse(res, 404, false, 'Course not found');
    }
    // If not admin and not published
    if (req.user?.role !== 'ADMIN' && !course.isPublished) {
      return sendResponse(res, 403, false, 'Course not accessible');
    }
    sendResponse(res, 200, true, 'Course fetched', course);
  } catch (error) {
    next(error);
  }
};

const updateCourse = async (req, res, next) => {
  try {
    const course = await courseService.updateCourse(req.params.id, req.body);
    sendResponse(res, 200, true, 'Course updated', course);
  } catch (error) {
    next(error);
  }
};

const deleteCourse = async (req, res, next) => {
  try {
    await courseService.deleteCourse(req.params.id);
    sendResponse(res, 200, true, 'Course deleted');
  } catch (error) {
    next(error);
  }
};

module.exports = { createCourse, getCourses, getCourseById, updateCourse, deleteCourse };
