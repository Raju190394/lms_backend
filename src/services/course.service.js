const prisma = require('../config/db');

const createCourse = async (data) => {
  if (data.price) data.price = parseFloat(data.price);
  return prisma.course.create({ data });
};

const getCourses = async (filters = {}) => {
  return prisma.course.findMany({
    where: filters,
    include: {
      modules: {
        include: { lessons: true }
      }
    }
  });
};

const getCourseById = async (id) => {
  return prisma.course.findUnique({
    where: { id },
    include: {
      modules: {
        include: { lessons: true }
      }
    }
  });
};

const updateCourse = async (id, data) => {
  if (data.price) data.price = parseFloat(data.price);
  // Remove id from data if present to avoid prisma error
  const { id: _, ...updateData } = data;
  return prisma.course.update({
    where: { id },
    data: updateData
  });
};

const deleteCourse = async (id) => {
  return prisma.course.delete({ where: { id } });
};

module.exports = { createCourse, getCourses, getCourseById, updateCourse, deleteCourse };
