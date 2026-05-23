const cron = require('node-cron');
const Project = require('../models/Project');
const Submission = require('../models/Submission');
const User = require('../models/User');
const { sendDeadlineReminder } = require('./emailService');

// @desc    Check for upcoming deadlines and send reminder emails
const checkDeadlinesAndNotify = async () => {
  try {
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    // Find projects with deadlines within the next 24 hours (that haven't passed yet)
    const upcomingProjects = await Project.find({
      deadline: {
        $gte: now,
        $lte: tomorrow,
      },
    });

    if (upcomingProjects.length === 0) {
      console.log('⏰ Cron: No upcoming deadlines in the next 24 hours.');
      return;
    }

    console.log(`⏰ Cron: Found ${upcomingProjects.length} project(s) with upcoming deadlines.`);

    // Get all students
    const students = await User.find({ role: 'student' }).select('name email');

    for (const project of upcomingProjects) {
      // Find students who already submitted for this project
      const submittedStudentIds = await Submission.find({ project: project._id }).distinct('student');
      const submittedSet = new Set(submittedStudentIds.map((id) => id.toString()));

      // Send reminders to students who haven't submitted
      for (const student of students) {
        if (!submittedSet.has(student._id.toString())) {
          await sendDeadlineReminder(student.email, student.name, project.title, project.deadline);
        }
      }
    }

    console.log('⏰ Cron: Deadline reminder emails processed.');
  } catch (error) {
    console.error('❌ Cron job error:', error.message);
  }
};

// Start all cron jobs
const startCronJobs = () => {
  // Run every day at 8:00 AM
  cron.schedule('0 8 * * *', () => {
    console.log('⏰ Running deadline reminder cron job...');
    checkDeadlinesAndNotify();
  });

  console.log('⏰ Cron jobs scheduled (daily at 8:00 AM).');
};

module.exports = { startCronJobs, checkDeadlinesAndNotify };
