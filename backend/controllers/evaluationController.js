const Evaluation = require('../models/Evaluation');
const Submission = require('../models/Submission');
const { sendEvaluationNotification } = require('../utils/emailService');

// @desc    Create evaluation for a submission (Faculty only)
// @route   POST /api/evaluations
// @access  Private/Faculty
const createEvaluation = async (req, res) => {
  try {
    const { submissionId, grade, feedback } = req.body;

    // Check submission exists
    const submission = await Submission.findById(submissionId).populate('student', 'name email').populate('project', 'title');
    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }

    // Check if already evaluated
    const alreadyEvaluated = await Evaluation.findOne({ submission: submissionId });
    if (alreadyEvaluated) {
      return res.status(400).json({ message: 'This submission has already been evaluated' });
    }

    const evaluation = await Evaluation.create({
      submission: submissionId,
      faculty: req.user._id,
      grade,
      feedback,
    });

    // Update submission status to 'evaluated'
    submission.status = 'evaluated';
    await submission.save();

    const populated = await evaluation.populate([
      { path: 'submission', populate: { path: 'student', select: 'name email' } },
      { path: 'faculty', select: 'name email' },
    ]);

    // Emit socket event if available
    const io = req.app.get('io');
    if (io) {
      io.emit('new-evaluation', {
        message: `Your submission for "${submission.project?.title}" has been graded`,
        studentId: submission.student?._id,
        evaluation: populated,
      });
    }

    // Send email notification to student (async, don't block response)
    if (submission.student?.email) {
      sendEvaluationNotification(
        submission.student.email,
        submission.student.name,
        submission.project?.title || 'Unknown Project',
        grade,
        feedback
      ).catch(() => {}); // fire and forget
    }

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update an evaluation (Faculty only)
// @route   PUT /api/evaluations/:id
// @access  Private/Faculty
const updateEvaluation = async (req, res) => {
  try {
    const evaluation = await Evaluation.findById(req.params.id);

    if (!evaluation) {
      return res.status(404).json({ message: 'Evaluation not found' });
    }

    // Only the faculty who created it can update
    if (evaluation.faculty.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this evaluation' });
    }

    const updated = await Evaluation.findByIdAndUpdate(
      req.params.id,
      { grade: req.body.grade, feedback: req.body.feedback },
      { new: true, runValidators: true }
    ).populate('faculty', 'name email');

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get evaluation by submission ID
// @route   GET /api/evaluations/submission/:submissionId
// @access  Private
const getEvaluationBySubmission = async (req, res) => {
  try {
    const evaluation = await Evaluation.findOne({
      submission: req.params.submissionId,
    }).populate('faculty', 'name email');

    if (!evaluation) {
      return res.status(404).json({ message: 'Evaluation not found for this submission' });
    }

    res.json(evaluation);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all evaluations (Faculty only)
// @route   GET /api/evaluations
// @access  Private/Faculty
const getAllEvaluations = async (req, res) => {
  try {
    const evaluations = await Evaluation.find()
      .populate({
        path: 'submission',
        populate: [
          { path: 'student', select: 'name email' },
          { path: 'project', select: 'title' },
        ],
      })
      .populate('faculty', 'name email')
      .sort({ createdAt: -1 });

    res.json(evaluations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createEvaluation,
  updateEvaluation,
  getEvaluationBySubmission,
  getAllEvaluations,
};