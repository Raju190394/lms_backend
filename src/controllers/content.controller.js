const prisma = require('../config/db');
const { sendResponse } = require('../utils/response');

const addModule = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const { title, order } = req.body;
    const module = await prisma.module.create({
      data: { title, order: parseInt(order) || 0, courseId }
    });
    sendResponse(res, 201, true, 'Module added', module);
  } catch (error) {
    next(error);
  }
};

const addLesson = async (req, res, next) => {
  try {
    const { moduleId } = req.params;
    const { title, videoUrl, order, releaseDate } = req.body;
    const lesson = await prisma.lesson.create({
      data: {
        title,
        videoUrl,
        order: parseInt(order) || 0,
        releaseDate: releaseDate ? new Date(releaseDate) : null,
        moduleId
      }
    });
    sendResponse(res, 201, true, 'Lesson added', lesson);
  } catch (error) {
    next(error);
  }
};

const deleteModule = async (req, res, next) => {
  try {
    await prisma.module.delete({ where: { id: req.params.id } });
    sendResponse(res, 200, true, 'Module deleted');
  } catch (error) {
    next(error);
  }
};

const deleteLesson = async (req, res, next) => {
  try {
    await prisma.lesson.delete({ where: { id: req.params.id } });
    sendResponse(res, 200, true, 'Lesson deleted');
  } catch (error) {
    next(error);
  }
};

module.exports = { addModule, addLesson, deleteModule, deleteLesson };
