require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testLateStudents() {
  console.log('Testing findLateStudents...');
  const cutoffDate = new Date();
  const LATE_THRESHOLD_DAYS = 3;
  cutoffDate.setDate(cutoffDate.getDate() - LATE_THRESHOLD_DAYS);
  console.log('Cutoff Date:', cutoffDate);

  const enrollments = await prisma.enrollment.findMany({
    where: {
      progress: { lt: 100 },
      createdAt: { lte: cutoffDate },
    },
    include: {
      user: { select: { id: true, name: true, phone: true, parentPhone: true } },
      course: { select: { title: true, lessons: { select: { id: true } } } },
    },
  });

  console.log(`Found ${enrollments.length} enrollments matching criteria (created before cutoff and progress < 100)`);

  const lateStudents = [];

  for (const enrollment of enrollments) {
    const totalLessons = enrollment.course.lessons.length;
    if (totalLessons === 0) continue;

    const completedCount = await prisma.lessonProgress.count({
      where: {
        userId: enrollment.user.id,
        lesson: { courseId: enrollment.courseId },
        isCompleted: true,
      },
    });

    const pendingLessons = totalLessons - completedCount;
    if (pendingLessons <= 0) continue;

    const alreadyAdded = lateStudents.find((s) => s.userId === enrollment.user.id);
    if (alreadyAdded) {
      alreadyAdded.pendingLessons += pendingLessons;
      continue;
    }

    lateStudents.push({
      userId: enrollment.user.id,
      name: enrollment.user.name || 'طالب',
      phone: enrollment.user.phone,
      parentPhone: enrollment.user.parentPhone,
      courseName: enrollment.course.title,
      pendingLessons,
      enrolledAt: enrollment.createdAt,
    });
  }

  console.log(`Final late students count: ${lateStudents.length}`);
  console.log(JSON.stringify(lateStudents, null, 2));
}

testLateStudents()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
