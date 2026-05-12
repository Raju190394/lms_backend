const { PrismaClient } = require('@prisma/client');
const { PrismaMariaDb } = require('@prisma/adapter-mariadb');

const adapter = new PrismaMariaDb({
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: '',
  database: 'lms_db',
});

const prisma = new PrismaClient({ adapter });

console.log('Prisma Client initialized with MariaDB adapter');

module.exports = prisma;
