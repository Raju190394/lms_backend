const prisma = require('../config/db');
const { sendResponse } = require('../utils/response');

const getMyCourses = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const purchases = await prisma.purchase.findMany({
      where: { userId },
      include: { course: true }
    });

    const courses = purchases.map(p => p.course);
    sendResponse(res, 200, true, 'Purchased courses fetched', courses);
  } catch (error) {
    next(error);
  }
};

const purchaseCourse = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { courseId } = req.body;

    // Check if already purchased
    const existing = await prisma.purchase.findUnique({
      where: { userId_courseId: { userId, courseId } }
    });

    if (existing) {
      return sendResponse(res, 400, false, 'Course already purchased');
    }

    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) {
      return sendResponse(res, 404, false, 'Course not found');
    }

    const purchase = await prisma.purchase.create({
      data: {
        userId,
        courseId,
        price: course.price
      }
    });

    sendResponse(res, 201, true, 'Course purchased successfully', purchase);
  } catch (error) {
    next(error);
  }
};

module.exports = { getMyCourses, purchaseCourse };
