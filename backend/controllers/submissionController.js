const Submission = require('../models/Submission');
const Project = require('../models/Project');

// @desc    Submit a project (Student only) — supports re-submission with version control
// @route   POST /api/submissions
// @access  Private/Student
const submitProject = async (req, res) => {
  try {
    const { projectId } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a file' });
    }

    // Check project exists
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if student already submitted for this project
    const existingSubmission = await Submission.findOne({
      student: req.user._id,
      project: projectId,
    });

    // Determine if submission is late
    const isLate = new Date() > new Date(project.deadline);

    if (existingSubmission) {
      // VERSION CONTROL: Re-submit — push current to previousVersions
      existingSubmission.previousVersions.push({
        fileUrl: existingSubmission.fileUrl,
        fileName: existingSubmission.fileName,
        submittedAt: existingSubmission.submittedAt,
        version: existingSubmission.version,
      });

      existingSubmission.fileUrl = `/uploads/${req.file.filename}`;
      existingSubmission.fileName = req.file.originalname;
      existingSubmission.version += 1;
      existingSubmission.submittedAt = new Date();
      existingSubmission.status = isLate ? 'late' : 'submitted';

      await existingSubmission.save();

      // Emit socket event if available
      const io = req.app.get('io');
      if (io) {
        io.emit('new-submission', {
          message: `${req.user.name} re-submitted (v${existingSubmission.version}) for "${project.title}"`,
          submission: existingSubmission,
        });
      }

      return res.json(existingSubmission);
    }

    // First-time submission
    const submission = await Submission.create({
      student: req.user._id,
      project: projectId,
      fileUrl: `/uploads/${req.file.filename}`,
      fileName: req.file.originalname,
      status: isLate ? 'late' : 'submitted',
      version: 1,
    });

    // Emit socket event if available
    const io = req.app.get('io');
    if (io) {
      io.emit('new-submission', {
        message: `${req.user.name} submitted for "${project.title}"`,
        submission,
      });
    }

    res.status(201).json(submission);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all submissions for logged-in student
// @route   GET /api/submissions/my
// @access  Private/Student
const getMySubmissions = async (req, res) => {
  try {
    const submissions = await Submission.find({ student: req.user._id })
      .populate('project', 'title description deadline')
      .sort({ createdAt: -1 });

    res.json(submissions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all submissions (Faculty only)
// @route   GET /api/submissions
// @access  Private/Faculty
const getAllSubmissions = async (req, res) => {
  try {
    const submissions = await Submission.find()
      .populate('student', 'name email')
      .populate('project', 'title deadline')
      .sort({ createdAt: -1 });

    res.json(submissions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single submission by ID
// @route   GET /api/submissions/:id
// @access  Private
const getSubmissionById = async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id)
      .populate('student', 'name email')
      .populate('project', 'title description deadline');

    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }

    // Students can only view their own submissions
    if (
      req.user.role === 'student' &&
      submission.student._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(submission);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get submissions by project ID (Faculty only)
// @route   GET /api/submissions/project/:projectId
// @access  Private/Faculty
const getSubmissionsByProject = async (req, res) => {
  try {
    const submissions = await Submission.find({ project: req.params.projectId })
      .populate('student', 'name email')
      .populate('project', 'title deadline');

    res.json(submissions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get version history for a submission
// @route   GET /api/submissions/:id/versions
// @access  Private
const getSubmissionVersions = async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id)
      .populate('student', 'name email')
      .populate('project', 'title');

    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }

    // Students can only view their own submission versions
    if (
      req.user.role === 'student' &&
      submission.student._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Build full version list (current + previous)
    const versions = [
      {
        version: submission.version,
        fileUrl: submission.fileUrl,
        fileName: submission.fileName,
        submittedAt: submission.submittedAt,
        isCurrent: true,
      },
      ...submission.previousVersions
        .map((v) => ({
          version: v.version,
          fileUrl: v.fileUrl,
          fileName: v.fileName,
          submittedAt: v.submittedAt,
          isCurrent: false,
        }))
        .sort((a, b) => b.version - a.version),
    ];

    res.json({
      submissionId: submission._id,
      studentName: submission.student?.name,
      projectTitle: submission.project?.title,
      currentVersion: submission.version,
      versions,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  submitProject,
  getMySubmissions,
  getAllSubmissions,
  getSubmissionById,
  getSubmissionsByProject,
  getSubmissionVersions,
};