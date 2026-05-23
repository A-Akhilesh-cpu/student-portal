const Submission = require('../models/Submission');
const stringSimilarity = require('string-similarity');
const fs = require('fs');
const path = require('path');

// @desc    Check plagiarism for a project's submissions
// @route   GET /api/plagiarism/:projectId
// @access  Private/Faculty
const checkPlagiarism = async (req, res) => {
  try {
    const submissions = await Submission.find({ project: req.params.projectId })
      .populate('student', 'name email');

    if (submissions.length < 2) {
      return res.status(400).json({
        message: 'Need at least 2 submissions to check plagiarism',
      });
    }

    // Read file contents for text-based comparison
    const submissionData = [];
    for (const sub of submissions) {
      const filePath = path.join(__dirname, '..', sub.fileUrl);
      let content = '';

      try {
        // Only read text-based files
        const ext = path.extname(sub.fileName).toLowerCase();
        if (['.txt', '.js', '.jsx', '.py', '.java', '.c', '.cpp', '.html', '.css', '.md'].includes(ext)) {
          content = fs.readFileSync(filePath, 'utf-8');
        } else {
          // For non-text files, use file name + metadata as proxy
          content = `${sub.fileName}_${sub.student?.name}_${fs.statSync(filePath).size}`;
        }
      } catch (err) {
        content = sub.fileName || 'unknown';
      }

      submissionData.push({
        submissionId: sub._id,
        studentName: sub.student?.name || 'Unknown',
        studentEmail: sub.student?.email || '',
        fileName: sub.fileName,
        version: sub.version || 1,
        content,
      });
    }

    // Compute pairwise similarity
    const results = [];
    for (let i = 0; i < submissionData.length; i++) {
      for (let j = i + 1; j < submissionData.length; j++) {
        const similarity = stringSimilarity.compareTwoStrings(
          submissionData[i].content,
          submissionData[j].content
        );

        results.push({
          student1: {
            name: submissionData[i].studentName,
            email: submissionData[i].studentEmail,
            fileName: submissionData[i].fileName,
          },
          student2: {
            name: submissionData[j].studentName,
            email: submissionData[j].studentEmail,
            fileName: submissionData[j].fileName,
          },
          similarityPercent: Math.round(similarity * 100),
        });
      }
    }

    // Sort by highest similarity first
    results.sort((a, b) => b.similarityPercent - a.similarityPercent);

    res.json({
      projectId: req.params.projectId,
      totalSubmissions: submissions.length,
      comparisons: results,
      highRiskCount: results.filter((r) => r.similarityPercent >= 70).length,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { checkPlagiarism };
