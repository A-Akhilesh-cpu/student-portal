import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { SERVER_URL } from '../api/axios';
import { getAllProjects, createProject as createProjectAPI, deleteProject as deleteProjectAPI } from '../services/projectService';
import { getAllSubmissions } from '../services/submissionService';
import { createEvaluation } from '../services/evaluationService';
import { checkPlagiarism } from '../services/plagiarismService';
import { useSocket } from '../context/SocketContext';
import Loading from '../components/Loading';
import FilePreview from '../components/FilePreview';
import { FiClipboard, FiPlus, FiFolder, FiCalendar, FiUser, FiTrash2, FiEdit, FiCheck, FiX, FiDownload, FiBarChart2, FiEye, FiSearch, FiAlertTriangle } from 'react-icons/fi';

const FacultyDashboard = () => {
  const [activeTab, setActiveTab] = useState('projects');
  const [projects, setProjects] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [projectForm, setProjectForm] = useState({ title: '', description: '', deadline: '' });
  const [gradeForm, setGradeForm] = useState({ grade: '', feedback: '' });
  const [gradingSubmission, setGradingSubmission] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  // File Preview state
  const [previewFile, setPreviewFile] = useState(null);

  // Plagiarism state
  const [plagiarismResults, setPlagiarismResults] = useState(null);
  const [plagiarismLoading, setPlagiarismLoading] = useState(false);

  // Socket.IO
  const { socket } = useSocket();

  useEffect(() => {
    Promise.all([fetchProjects(), fetchSubmissions()]).finally(() =>
      setPageLoading(false)
    );
  }, []);

  // Listen for real-time events
  useEffect(() => {
    if (!socket) return;

    socket.on('new-submission', (data) => {
      toast.info(data.message || 'New submission received!');
      fetchSubmissions();
    });

    return () => {
      socket.off('new-submission');
    };
  }, [socket]);

  const fetchProjects = async () => {
    try {
      const data = await getAllProjects();
      setProjects(data);
    } catch {
      toast.error('Failed to load projects');
    }
  };

  const fetchSubmissions = async () => {
    try {
      const data = await getAllSubmissions();
      setSubmissions(data);
    } catch {
      toast.error('Failed to load submissions');
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await createProjectAPI(projectForm);
      toast.success('Project created!');
      setProjectForm({ title: '', description: '', deadline: '' });
      fetchProjects();
      setActiveTab('projects');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create project');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProject = async (id) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    try {
      await deleteProjectAPI(id);
      toast.success('Project deleted');
      fetchProjects();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleGrade = async (e) => {
    e.preventDefault();
    if (!gradeForm.grade || !gradeForm.feedback) {
      return toast.error('Please fill in grade and feedback');
    }
    try {
      await createEvaluation({
        submissionId: gradingSubmission._id,
        grade: Number(gradeForm.grade),
        feedback: gradeForm.feedback,
      });
      toast.success('Evaluation saved!');
      setGradingSubmission(null);
      setGradeForm({ grade: '', feedback: '' });
      fetchSubmissions();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Evaluation failed');
    }
  };

  const handleCheckPlagiarism = async (projectId) => {
    setPlagiarismLoading(true);
    setPlagiarismResults(null);
    try {
      const result = await checkPlagiarism(projectId);
      setPlagiarismResults(result);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Plagiarism check failed');
    } finally {
      setPlagiarismLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      submitted: { bg: '#c6f6d5', color: '#276749' },
      late: { bg: '#fed7d7', color: '#9b2c2c' },
      evaluated: { bg: '#bee3f8', color: '#2a4365' },
    };
    const s = colors[status] || { bg: '#edf2f7', color: '#4a5568' };
    return (
      <span style={{ ...styles.badge, backgroundColor: s.bg, color: s.color }}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getSimilarityColor = (percent) => {
    if (percent >= 70) return '#e53e3e';
    if (percent >= 40) return '#d69e2e';
    return '#38a169';
  };

  const submittedCount = submissions.filter((s) => s.status === 'submitted' || s.status === 'late').length;
  const evaluatedCount = submissions.filter((s) => s.status === 'evaluated').length;

  if (pageLoading) return <Loading message="Loading dashboard..." />;

  return (
    <div style={styles.page}>
      <h2 style={styles.heading}>Faculty Dashboard</h2>

      {/* Stats */}
      <div style={styles.statsRow}>
        <div style={styles.statCard}>
          <p style={styles.statNum}>{projects.length}</p>
          <p style={styles.statLabel}>Total Projects</p>
        </div>
        <div style={styles.statCard}>
          <p style={styles.statNum}>{submissions.length}</p>
          <p style={styles.statLabel}>Total Submissions</p>
        </div>
        <div style={styles.statCard}>
          <p style={{ ...styles.statNum, color: '#e53e3e' }}>{submittedCount}</p>
          <p style={styles.statLabel}>Pending Review</p>
        </div>
        <div style={styles.statCard}>
          <p style={{ ...styles.statNum, color: '#38a169' }}>{evaluatedCount}</p>
          <p style={styles.statLabel}>Evaluated</p>
        </div>
      </div>

      {/* Tabs */}
      <div style={styles.tabs}>
        {['projects', 'create', 'submissions'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{ ...styles.tabBtn, ...(activeTab === tab ? styles.activeTab : {}) }}
          >
            {tab === 'projects' && <><FiClipboard style={{ marginRight: '6px', verticalAlign: 'middle' }} /> My Projects</>}
            {tab === 'create' && <><FiPlus style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Create Project</>}
            {tab === 'submissions' && <><FiFolder style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Submissions</>}
          </button>
        ))}
      </div>

      {/* PROJECTS TAB */}
      {activeTab === 'projects' && (
        <div>
          <h3 style={styles.sectionTitle}>All Projects</h3>
          {projects.length === 0 ? (
            <p style={styles.empty}>No projects yet. Create one!</p>
          ) : (
            <div style={styles.grid}>
              {projects.map((p) => (
                <div key={p._id} style={styles.card}>
                  <h4 style={styles.cardTitle}>{p.title}</h4>
                  <p style={styles.cardDesc}>{p.description}</p>
                  <p style={styles.meta}>
                    <FiCalendar style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                    Deadline: {new Date(p.deadline).toLocaleDateString()}
                  </p>
                  <p style={styles.meta}>
                    <FiUser style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                    By: {p.createdBy?.name}
                  </p>
                  <p style={styles.meta}>
                    <FiBarChart2 style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                    Submissions: {submissions.filter((s) => s.project?._id === p._id).length}
                  </p>
                  <div style={{ display: 'flex', gap: '8px', marginTop: '12px', flexWrap: 'wrap' }}>
                    <button
                      onClick={() => handleDeleteProject(p._id)}
                      style={styles.deleteBtn}
                    >
                      <FiTrash2 style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                      Delete
                    </button>
                    <button
                      onClick={() => handleCheckPlagiarism(p._id)}
                      style={styles.plagiarismBtn}
                      disabled={plagiarismLoading}
                    >
                      <FiSearch style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                      {plagiarismLoading ? 'Checking...' : 'Plagiarism Check'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* CREATE PROJECT TAB */}
      {activeTab === 'create' && (
        <div style={styles.formWrapper}>
          <h3 style={styles.sectionTitle}>Create New Project</h3>
          <form onSubmit={handleCreateProject} style={styles.form}>
            <div style={styles.field}>
              <label style={styles.label}>Project Title</label>
              <input
                type="text"
                placeholder="e.g. E-Commerce Website"
                value={projectForm.title}
                onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                required
                style={styles.input}
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Description</label>
              <textarea
                placeholder="Describe the project requirements..."
                value={projectForm.description}
                onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                required
                rows={4}
                style={{ ...styles.input, resize: 'vertical' }}
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Submission Deadline</label>
              <input
                type="datetime-local"
                value={projectForm.deadline}
                onChange={(e) => setProjectForm({ ...projectForm, deadline: e.target.value })}
                required
                style={styles.input}
              />
            </div>

            <button type="submit" disabled={loading} style={styles.btn}>
              {loading ? 'Creating...' : <><FiPlus style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Create Project</>}
            </button>
          </form>
        </div>
      )}

      {/* SUBMISSIONS TAB */}
      {activeTab === 'submissions' && (
        <div>
          <h3 style={styles.sectionTitle}>All Submissions</h3>
          {submissions.length === 0 ? (
            <p style={styles.empty}>No submissions yet.</p>
          ) : (
            <div style={styles.tableWrapper}>
              <table style={styles.table}>
                <thead>
                  <tr style={styles.thead}>
                    <th style={styles.th}>Student</th>
                    <th style={styles.th}>Project</th>
                    <th style={styles.th}>File</th>
                    <th style={styles.th}>Version</th>
                    <th style={styles.th}>Submitted At</th>
                    <th style={styles.th}>Status</th>
                    <th style={styles.th}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {submissions.map((s) => (
                    <tr key={s._id} style={styles.tr}>
                      <td style={styles.td}>
                        <p style={{ fontWeight: '600', margin: 0 }}>{s.student?.name}</p>
                        <p style={{ fontSize: '12px', color: '#718096', margin: 0 }}>{s.student?.email}</p>
                      </td>
                      <td style={styles.td}>{s.project?.title}</td>
                      <td style={styles.td}>
                        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                          <a
                            href={`${SERVER_URL}${s.fileUrl}`}
                            target="_blank"
                            rel="noreferrer"
                            style={{ color: '#3182ce', fontSize: '13px' }}
                          >
                            <FiDownload style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                            {s.fileName}
                          </a>
                          <button
                            onClick={() => setPreviewFile({ fileUrl: s.fileUrl, fileName: s.fileName })}
                            style={styles.previewBtn}
                            title="Preview file"
                          >
                            <FiEye size={14} />
                          </button>
                        </div>
                      </td>
                      <td style={styles.td}>
                        <span style={styles.versionBadge}>v{s.version || 1}</span>
                      </td>
                      <td style={styles.td}>{new Date(s.submittedAt).toLocaleString()}</td>
                      <td style={styles.td}>{getStatusBadge(s.status)}</td>
                      <td style={styles.td}>
                        {s.status !== 'evaluated' ? (
                          <button
                            style={styles.gradeBtn}
                            onClick={() => {
                              setGradingSubmission(s);
                              setGradeForm({ grade: '', feedback: '' });
                            }}
                          >
                            <FiEdit style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                            Grade
                          </button>
                        ) : (
                          <span style={{ color: '#38a169', fontSize: '13px', fontWeight: '600' }}>
                            <FiCheck style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                            Graded
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* GRADE MODAL */}
      {gradingSubmission && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <h3 style={styles.modalTitle}>
              <FiEdit style={{ marginRight: '8px', verticalAlign: 'middle' }} />
              Grade Submission
            </h3>
            <p style={styles.meta}>
              Student: <strong>{gradingSubmission.student?.name}</strong>
            </p>
            <p style={styles.meta}>
              Project: <strong>{gradingSubmission.project?.title}</strong>
            </p>

            <form onSubmit={handleGrade} style={{ ...styles.form, marginTop: '16px' }}>
              <div style={styles.field}>
                <label style={styles.label}>Grade (0 - 100)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  placeholder="e.g. 85"
                  value={gradeForm.grade}
                  onChange={(e) => setGradeForm({ ...gradeForm, grade: e.target.value })}
                  required
                  style={styles.input}
                />
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Feedback</label>
                <textarea
                  placeholder="Write your feedback here..."
                  value={gradeForm.feedback}
                  onChange={(e) => setGradeForm({ ...gradeForm, feedback: e.target.value })}
                  required
                  rows={4}
                  style={{ ...styles.input, resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="submit" style={styles.btn}>
                  <FiCheck style={{ marginRight: '6px', verticalAlign: 'middle' }} />
                  Save Evaluation
                </button>
                <button
                  type="button"
                  onClick={() => setGradingSubmission(null)}
                  style={styles.cancelBtn}
                >
                  <FiX style={{ marginRight: '6px', verticalAlign: 'middle' }} />
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PLAGIARISM RESULTS MODAL */}
      {plagiarismResults && (
        <div style={styles.overlay}>
          <div style={{ ...styles.modal, maxWidth: '620px', maxHeight: '80vh', overflowY: 'auto' }}>
            <h3 style={styles.modalTitle}>
              <FiSearch style={{ marginRight: '8px', verticalAlign: 'middle' }} />
              Plagiarism Report
            </h3>
            <p style={styles.meta}>
              Submissions compared: <strong>{plagiarismResults.totalSubmissions}</strong>
            </p>
            {plagiarismResults.highRiskCount > 0 && (
              <div style={styles.warningBox}>
                <FiAlertTriangle style={{ marginRight: '6px', verticalAlign: 'middle' }} />
                {plagiarismResults.highRiskCount} high similarity pair{plagiarismResults.highRiskCount > 1 ? 's' : ''} detected (≥70%)
              </div>
            )}

            {plagiarismResults.comparisons.length === 0 ? (
              <p style={styles.meta}>Not enough submissions to compare.</p>
            ) : (
              <div style={{ marginTop: '16px' }}>
                {plagiarismResults.comparisons.map((c, i) => (
                  <div key={i} style={styles.plagiarismRow}>
                    <div style={styles.plagiarismStudents}>
                      <span style={styles.plagiarismName}>{c.student1.name}</span>
                      <span style={{ color: '#a0aec0', fontSize: '12px' }}>vs</span>
                      <span style={styles.plagiarismName}>{c.student2.name}</span>
                    </div>
                    <div style={styles.plagiarismBar}>
                      <div style={{ ...styles.barTrackSmall }}>
                        <div style={{
                          height: '100%',
                          width: `${c.similarityPercent}%`,
                          backgroundColor: getSimilarityColor(c.similarityPercent),
                          borderRadius: '4px',
                          transition: 'width 0.5s',
                        }} />
                      </div>
                      <span style={{ fontWeight: '700', fontSize: '14px', color: getSimilarityColor(c.similarityPercent), width: '50px', textAlign: 'right' }}>
                        {c.similarityPercent}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={() => setPlagiarismResults(null)}
              style={{ ...styles.cancelBtn, marginTop: '20px', width: '100%' }}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* FILE PREVIEW MODAL */}
      {previewFile && (
        <FilePreview
          fileUrl={previewFile.fileUrl}
          fileName={previewFile.fileName}
          onClose={() => setPreviewFile(null)}
        />
      )}
    </div>
  );
};

const styles = {
  page: { maxWidth: '1200px', margin: '0 auto', padding: '32px 20px' },
  heading: { fontSize: '28px', fontWeight: '700', color: '#1e3a5f', marginBottom: '20px' },
  statsRow: { display: 'flex', gap: '16px', marginBottom: '28px', flexWrap: 'wrap' },
  statCard: {
    backgroundColor: 'white',
    padding: '20px 28px',
    borderRadius: '12px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.07)',
    textAlign: 'center',
    minWidth: '130px',
    flex: '1',
  },
  statNum: { fontSize: '32px', fontWeight: '800', color: '#1e3a5f', margin: 0 },
  statLabel: { fontSize: '13px', color: '#718096', marginTop: '4px' },
  tabs: { display: 'flex', gap: '12px', marginBottom: '28px', flexWrap: 'wrap' },
  tabBtn: {
    padding: '10px 22px',
    borderRadius: '8px',
    border: '2px solid #cbd5e0',
    backgroundColor: 'white',
    color: '#4a5568',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '14px',
  },
  activeTab: { backgroundColor: '#1e3a5f', color: 'white', borderColor: '#1e3a5f' },
  sectionTitle: { fontSize: '20px', fontWeight: '600', color: '#2d3748', marginBottom: '20px' },
  empty: { color: '#718096', fontSize: '15px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' },
  card: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '20px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
    border: '1px solid #e2e8f0',
  },
  cardTitle: { fontSize: '17px', fontWeight: '700', color: '#1e3a5f', marginBottom: '8px' },
  cardDesc: { color: '#718096', fontSize: '14px', marginBottom: '12px', lineHeight: '1.5' },
  meta: { fontSize: '13px', color: '#718096', marginTop: '4px' },
  badge: { padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' },
  deleteBtn: {
    backgroundColor: '#fff5f5',
    color: '#e53e3e',
    border: '1px solid #feb2b2',
    padding: '6px 14px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '13px',
  },
  plagiarismBtn: {
    backgroundColor: '#faf5ff',
    color: '#805ad5',
    border: '1px solid #d6bcfa',
    padding: '6px 14px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '13px',
  },
  formWrapper: { maxWidth: '520px' },
  form: { display: 'flex', flexDirection: 'column', gap: '18px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '14px', fontWeight: '600', color: '#4a5568' },
  input: {
    padding: '10px 14px',
    borderRadius: '8px',
    border: '1.5px solid #cbd5e0',
    fontSize: '15px',
    outline: 'none',
  },
  btn: {
    backgroundColor: '#1e3a5f',
    color: 'white',
    padding: '12px',
    borderRadius: '8px',
    border: 'none',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  cancelBtn: {
    backgroundColor: '#edf2f7',
    color: '#4a5568',
    padding: '12px',
    borderRadius: '8px',
    border: 'none',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  tableWrapper: { overflowX: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,0,0,0.07)' },
  thead: { backgroundColor: '#1e3a5f' },
  th: { padding: '14px 16px', color: 'white', fontWeight: '600', fontSize: '14px', textAlign: 'left' },
  tr: { borderBottom: '1px solid #e2e8f0' },
  td: { padding: '14px 16px', fontSize: '14px', color: '#2d3748', verticalAlign: 'middle' },
  gradeBtn: {
    backgroundColor: '#ebf8ff',
    color: '#2b6cb0',
    border: '1px solid #bee3f8',
    padding: '6px 14px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '13px',
  },
  previewBtn: {
    backgroundColor: '#f0fff4',
    color: '#38a169',
    border: '1px solid #c6f6d5',
    padding: '4px 8px',
    borderRadius: '4px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
  },
  versionBadge: {
    padding: '2px 8px',
    borderRadius: '12px',
    fontSize: '11px',
    fontWeight: '700',
    backgroundColor: '#e9d8fd',
    color: '#553c9a',
  },
  overlay: {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 999,
  },
  modal: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '32px',
    width: '100%',
    maxWidth: '480px',
    boxShadow: '0 8px 40px rgba(0,0,0,0.2)',
  },
  modalTitle: { fontSize: '20px', fontWeight: '700', color: '#1e3a5f', marginBottom: '12px' },
  warningBox: {
    backgroundColor: '#fffaf0',
    color: '#c05621',
    padding: '10px 16px',
    borderRadius: '8px',
    border: '1px solid #fbd38d',
    fontSize: '14px',
    fontWeight: '600',
    marginTop: '12px',
  },
  plagiarismRow: {
    padding: '12px 0',
    borderBottom: '1px solid #edf2f7',
  },
  plagiarismStudents: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '8px',
  },
  plagiarismName: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#2d3748',
  },
  plagiarismBar: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  barTrackSmall: {
    flex: 1,
    height: '8px',
    backgroundColor: '#edf2f7',
    borderRadius: '4px',
    overflow: 'hidden',
  },
};

export default FacultyDashboard;