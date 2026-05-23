const Project = require('../models/Project');
const Submission = require('../models/Submission');
const Evaluation = require('../models/Evaluation');

// @desc    Get analytics data for performance tracking
// @route   GET /api/analytics
// @access  Private/Faculty
const getAnalytics = async (req, res) => {
  try {
    // Get all projects
    const projects = await Project.find()
      .populate('createdBy', 'name')
      .sort({ deadline: -1 });

    // Get all submissions
    const submissions = await Submission.find()
      .populate('student', 'name email')
      .populate('project', 'title deadline');

    // Get all evaluations
    const evaluations = await Evaluation.find()
      .populate({
        path: 'submission',
        populate: [
          { path: 'student', select: 'name email' },
          { path: 'project', select: 'title' },
        ],
      });

    // --- Per-project stats ---
    const projectStats = projects.map((project) => {
      const projectSubs = submissions.filter(
        (s) => s.project?._id.toString() === project._id.toString()
      );
      const projectEvals = evaluations.filter(
        (e) => e.submission?.project?._id.toString() === project._id.toString()
      );

      const grades = projectEvals.map((e) => e.grade);
      const avgGrade = grades.length > 0 ? grades.reduce((a, b) => a + b, 0) / grades.length : 0;
      const onTime = projectSubs.filter((s) => s.status === 'submitted' || s.status === 'evaluated').length;
      const late = projectSubs.filter((s) => s.status === 'late').length;

      return {
        projectId: project._id,
        title: project.title,
        createdBy: project.createdBy?.name || 'Unknown',
        deadline: project.deadline,
        totalSubmissions: projectSubs.length,
        evaluatedCount: projectEvals.length,
        avgGrade: Math.round(avgGrade * 10) / 10,
        onTimeCount: onTime,
        lateCount: late,
      };
    });

    // --- Grade distribution ---
    const allGrades = evaluations.map((e) => e.grade);
    const gradeDistribution = {
      excellent: allGrades.filter((g) => g >= 80).length,
      good: allGrades.filter((g) => g >= 60 && g < 80).length,
      average: allGrades.filter((g) => g >= 40 && g < 60).length,
      poor: allGrades.filter((g) => g < 40).length,
    };

    // --- Submission timeline (last 30 days) ---
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const recentSubmissions = submissions
      .filter((s) => new Date(s.submittedAt) >= thirtyDaysAgo)
      .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));

    const timelineMap = {};
    recentSubmissions.forEach((s) => {
      const dateKey = new Date(s.submittedAt).toLocaleDateString('en-IN');
      timelineMap[dateKey] = (timelineMap[dateKey] || 0) + 1;
    });

    const submissionTimeline = Object.entries(timelineMap).map(([date, count]) => ({
      date,
      count,
    }));

    // --- Recent activity ---
    const recentActivity = recentSubmissions.slice(0, 10).map((s) => ({
      studentName: s.student?.name || 'Unknown',
      projectTitle: s.project?.title || 'Unknown',
      status: s.status,
      submittedAt: s.submittedAt,
    }));

    // --- Summary ---
    const overallAvgGrade =
      allGrades.length > 0
        ? Math.round((allGrades.reduce((a, b) => a + b, 0) / allGrades.length) * 10) / 10
        : 0;

    const completionRate =
      submissions.length > 0
        ? Math.round((evaluations.length / submissions.length) * 100)
        : 0;

    res.json({
      summary: {
        totalProjects: projects.length,
        totalSubmissions: submissions.length,
        totalEvaluations: evaluations.length,
        overallAvgGrade,
        completionRate,
      },
      projectStats,
      gradeDistribution,
      submissionTimeline,
      recentActivity,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAnalytics };
