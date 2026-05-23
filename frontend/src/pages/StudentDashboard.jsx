import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { SERVER_URL } from '../api/axios';
import { getAllProjects } from '../services/projectService';
import { getMySubmissions, submitProject, getSubmissionVersions } from '../services/submissionService';
import { getEvaluationBySubmission } from '../services/evaluationService';
import { useSocket } from '../context/SocketContext';
import Loading from '../components/Loading';
import FilePreview from '../components/FilePreview';
import { FiClipboard, FiUpload, FiFolder, FiCalendar, FiUser, FiCheckCircle, FiDownload, FiFile, FiEye, FiGitBranch, FiX } from 'react-icons/fi';

const StudentDashboard = () => {
  const [projects, setProjects] = useState([]);
  const [mySubmissions, setMySubmissions] = useState([]);
  const [activeTab, setActiveTab] = useState('projects');
  const [selectedProject, setSelectedProject] = useState('');
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [evaluations, setEvaluations] = useState({});
  const [pageLoading, setPageLoading] = useState(true);

  // File Preview
  const [previewFile, setPreviewFile] = useState(null);

  // Version History
  const [versionHistory, setVersionHistory] = useState(null);
  const [versionLoading, setVersionLoading] = useState(false);

  // Socket.IO
  const { socket } = useSocket();

  useEffect(() => {
    Promise.all([fetchProjects(), fetchMySubmissions()]).finally(() =>
      setPageLoading(false)
    );
  }, []);

  // Listen for real-time events
  useEffect(() => {
    if (!socket) return;

    socket.on('new-project', (data) => {
      toast.info(data.message || 'A new project has been posted!');
      fetchProjects();
    });

    socket.on('new-evaluation', (data) => {
      toast.success(data.message || 'Your submission has been graded!');
      fetchMySubmissions();
    });

    return () => {
      socket.off('new-project');
      socket.off('new-evaluation');
    };
  }, [socket]);

  const fetchProjects = async () => {
    try {
      const data = await getAllProjects();
      setProjects(data);
    } catch (err) {
      toast.error('Failed to load projects');
    }
  };

  const fetchMySubmissions = async () => {
    try {
      const data = await getMySubmissions();
      setMySubmissions(data);
      // Fetch evaluations for each evaluated submission
      data.forEach(async (sub) => {
        if (sub.status === 'evaluated') {
          try {
            const evalData = await getEvaluationBySubmission(sub._id);
            setEvaluations((prev) => ({ ...prev, [sub._id]: evalData }));
          } catch (_) {}
        }
      });
    } catch (err) {
      toast.error('Failed to load your submissions');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedProject || !file) {
      return toast.error('Please select a project and upload a file');
    }
    const formData = new FormData();
    formData.append('file', file);
    formData.append('projectId', selectedProject);

    setUploading(true);
    try {
      await submitProject(formData);
      toast.success('Project submitted successfully!');
      setFile(null);
      setSelectedProject('');
      fetchMySubmissions();
      setActiveTab('submissions');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally {
      setUploading(false);
    }
  };

  const handleViewVersions = async (submissionId) => {
    setVersionLoading(true);
    try {
      const data = await getSubmissionVersions(submissionId);
      setVersionHistory(data);
    } catch (err) {
      toast.error('Failed to load version history');
    } finally {
      setVersionLoading(false);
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

  const isDeadlinePassed = (deadline) => new Date() > new Date(deadline);
  const getSubmissionForProject = (projectId) =>
    mySubmissions.find((s) => s.project?._id === projectId);

  if (pageLoading) return <Loading message="Loading your dashboard..." />;

  return (
    <div style={styles.page}>
      <h2 style={styles.heading}>Student Dashboard</h2>

      {/* Tabs */}
      <div style={styles.tabs}>
        {['projects', 'submit', 'submissions'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              ...styles.tabBtn,
              ...(activeTab === tab ? styles.activeTab : {}),
            }}
          >
            {tab === 'projects' && <><FiClipboard style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Projects</>}
            {tab === 'submit' && <><FiUpload style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Submit</>}
            {tab === 'submissions' && <><FiFolder style={{ marginRight: '6px', verticalAlign: 'middle' }} /> My Submissions</>}
          </button>
        ))}
      </div>

      {/* PROJECTS TAB */}
      {activeTab === 'projects' && (
        <div>
          <h3 style={styles.sectionTitle}>Available Projects</h3>
          {projects.length === 0 ? (
            <p style={styles.empty}>No projects assigned yet.</p>
          ) : (
            <div style={styles.grid}>
              {projects.map((p) => {
                const existingSub = getSubmissionForProject(p._id);
                return (
                  <div key={p._id} style={styles.card}>
                    <h4 style={styles.cardTitle}>{p.title}</h4>
                    <p style={styles.cardDesc}>{p.description}</p>
                    <div style={styles.cardFooter}>
                      <span style={styles.meta}>
                        <FiCalendar style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                        Deadline: {new Date(p.deadline).toLocaleDateString()}
                      </span>
                      {isDeadlinePassed(p.deadline) ? (
                        <span style={{ ...styles.badge, backgroundColor: '#fed7d7', color: '#9b2c2c' }}>
                          Deadline Passed
                        </span>
                      ) : (
                        <span style={{ ...styles.badge, backgroundColor: '#c6f6d5', color: '#276749' }}>
                          Open
                        </span>
                      )}
                    </div>
                    <p style={styles.meta}>
                      <FiUser style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                      Faculty: {p.createdBy?.name}
                    </p>
                    {existingSub && (
                      <div style={styles.submittedInfo}>
                        <p style={{ color: '#3182ce', fontSize: '13px', margin: '8px 0 4px' }}>
                          <FiCheckCircle style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                          Submitted (v{existingSub.version || 1})
                        </p>
                        <button
                          onClick={() => {
                            setSelectedProject(p._id);
                            setActiveTab('submit');
                          }}
                          style={styles.resubmitBtn}
                        >
                          <FiUpload style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                          Re-submit (Update)
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SUBMIT TAB */}
      {activeTab === 'submit' && (
        <div style={styles.formWrapper}>
          <h3 style={styles.sectionTitle}>Submit Your Project</h3>
          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.field}>
              <label style={styles.label}>Select Project</label>
              <select
                value={selectedProject}
                onChange={(e) => setSelectedProject(e.target.value)}
                style={styles.input}
                required
              >
                <option value="">-- Choose a project --</option>
                {projects.map((p) => {
                  const existingSub = getSubmissionForProject(p._id);
                  return (
                    <option key={p._id} value={p._id}>
                      {p.title} {existingSub ? `(Re-submit — currently v${existingSub.version || 1})` : ''}
                    </option>
                  );
                })}
              </select>
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Upload File</label>
              <input
                type="file"
                accept=".pdf,.zip,.doc,.docx,.jpg,.png"
                onChange={(e) => setFile(e.target.files[0])}
                style={styles.input}
                required
              />
              <small style={styles.hint}>
                Allowed: PDF, ZIP, DOC, DOCX, JPG, PNG (Max 10MB)
              </small>
            </div>

            {file && (
              <div style={styles.filePreview}>
                <FiFile style={{ marginRight: '6px', verticalAlign: 'middle' }} />
                {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
              </div>
            )}

            <button type="submit" disabled={uploading} style={styles.btn}>
              {uploading ? 'Uploading...' : <><FiUpload style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Submit Project</>}
            </button>
          </form>
        </div>
      )}

      {/* MY SUBMISSIONS TAB */}
      {activeTab === 'submissions' && (
        <div>
          <h3 style={styles.sectionTitle}>My Submissions</h3>
          {mySubmissions.length === 0 ? (
            <p style={styles.empty}>You haven't submitted anything yet.</p>
          ) : (
            <div style={styles.grid}>
              {mySubmissions.map((s) => (
                <div key={s._id} style={styles.card}>
                  <h4 style={styles.cardTitle}>{s.project?.title}</h4>
                  <p style={styles.meta}>
                    <FiFolder style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                    File: {s.fileName}
                  </p>
                  <p style={styles.meta}>
                    <FiCalendar style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                    Submitted: {new Date(s.submittedAt).toLocaleString()}
                  </p>
                  <p style={styles.meta}>
                    <FiCalendar style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                    Deadline: {new Date(s.project?.deadline).toLocaleDateString()}
                  </p>
                  <div style={{ marginTop: '10px', display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                    {getStatusBadge(s.status)}
                    <span style={styles.versionBadge}>v{s.version || 1}</span>
                  </div>

                  {/* Show evaluation if available */}
                  {evaluations[s._id] && (
                    <div style={styles.evalBox}>
                      <p style={styles.evalTitle}>Evaluation Result</p>
                      <p style={styles.grade}>
                        Grade: <strong>{evaluations[s._id].grade}/100</strong>
                      </p>
                      <p style={styles.feedback}>
                        {evaluations[s._id].feedback}
                      </p>
                      <p style={styles.meta}>
                        By: {evaluations[s._id].faculty?.name}
                      </p>
                    </div>
                  )}

                  {/* Action buttons */}
                  <div style={styles.actionRow}>
                    <button
                      onClick={() => setPreviewFile({ fileUrl: s.fileUrl, fileName: s.fileName })}
                      style={styles.actionBtn}
                    >
                      <FiEye style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                      Preview
                    </button>
                    <a
                      href={`${SERVER_URL}${s.fileUrl}`}
                      target="_blank"
                      rel="noreferrer"
                      style={{ ...styles.actionBtn, textDecoration: 'none' }}
                    >
                      <FiDownload style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                      Download
                    </a>
                    {(s.version || 1) > 1 && (
                      <button
                        onClick={() => handleViewVersions(s._id)}
                        style={{ ...styles.actionBtn, backgroundColor: '#faf5ff', color: '#805ad5', borderColor: '#d6bcfa' }}
                      >
                        <FiGitBranch style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                        Versions
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* VERSION HISTORY MODAL */}
      {versionHistory && (
        <div style={styles.overlay}>
          <div style={styles.modalWide}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={styles.modalTitle}>
                <FiGitBranch style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                Version History — {versionHistory.projectTitle}
              </h3>
              <button onClick={() => setVersionHistory(null)} style={styles.closeBtn}>
                <FiX size={20} />
              </button>
            </div>
            <p style={styles.meta}>Current version: <strong>v{versionHistory.currentVersion}</strong></p>

            <div style={styles.versionList}>
              {versionHistory.versions.map((v) => (
                <div key={v.version} style={{ ...styles.versionItem, ...(v.isCurrent ? { borderLeft: '4px solid #3182ce', backgroundColor: '#ebf8ff' } : {}) }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span style={{ fontWeight: '700', color: v.isCurrent ? '#2b6cb0' : '#2d3748', fontSize: '15px' }}>
                        v{v.version} {v.isCurrent && '(Current)'}
                      </span>
                      <p style={styles.meta}>{v.fileName}</p>
                      <p style={styles.meta}>
                        Submitted: {new Date(v.submittedAt).toLocaleString()}
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        onClick={() => setPreviewFile({ fileUrl: v.fileUrl, fileName: v.fileName })}
                        style={styles.actionBtnSmall}
                      >
                        <FiEye size={14} />
                      </button>
                      <a
                        href={`${SERVER_URL}${v.fileUrl}`}
                        target="_blank"
                        rel="noreferrer"
                        style={{ ...styles.actionBtnSmall, textDecoration: 'none' }}
                      >
                        <FiDownload size={14} />
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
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
  page: { maxWidth: '1100px', margin: '0 auto', padding: '32px 20px' },
  heading: { fontSize: '28px', fontWeight: '700', color: '#1e3a5f', marginBottom: '24px' },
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
    transition: 'all 0.2s',
  },
  activeTab: {
    backgroundColor: '#1e3a5f',
    color: 'white',
    borderColor: '#1e3a5f',
  },
  sectionTitle: { fontSize: '20px', fontWeight: '600', color: '#2d3748', marginBottom: '20px' },
  empty: { color: '#718096', fontSize: '15px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' },
  card: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '20px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
    border: '1px solid #e2e8f0',
  },
  cardTitle: { fontSize: '17px', fontWeight: '700', color: '#1e3a5f', marginBottom: '8px' },
  cardDesc: { color: '#718096', fontSize: '14px', marginBottom: '12px', lineHeight: '1.5' },
  cardFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' },
  meta: { fontSize: '13px', color: '#718096', marginTop: '4px' },
  badge: {
    padding: '3px 10px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600',
  },
  versionBadge: {
    padding: '2px 8px',
    borderRadius: '12px',
    fontSize: '11px',
    fontWeight: '700',
    backgroundColor: '#e9d8fd',
    color: '#553c9a',
  },
  submittedInfo: { marginTop: '4px' },
  resubmitBtn: {
    backgroundColor: '#ebf8ff',
    color: '#2b6cb0',
    border: '1px solid #bee3f8',
    padding: '5px 12px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '12px',
    marginTop: '4px',
  },
  formWrapper: { maxWidth: '500px' },
  form: { display: 'flex', flexDirection: 'column', gap: '20px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '14px', fontWeight: '600', color: '#4a5568' },
  input: {
    padding: '10px 14px',
    borderRadius: '8px',
    border: '1.5px solid #cbd5e0',
    fontSize: '15px',
    outline: 'none',
  },
  hint: { color: '#a0aec0', fontSize: '12px', marginTop: '4px' },
  filePreview: {
    backgroundColor: '#ebf8ff',
    color: '#2b6cb0',
    padding: '10px 14px',
    borderRadius: '8px',
    fontSize: '14px',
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
  evalBox: {
    marginTop: '14px',
    backgroundColor: '#f7fafc',
    borderLeft: '4px solid #3182ce',
    padding: '12px',
    borderRadius: '0 8px 8px 0',
  },
  evalTitle: { fontWeight: '700', color: '#2d3748', marginBottom: '6px', fontSize: '14px' },
  grade: { fontSize: '16px', color: '#2d3748', marginBottom: '6px' },
  feedback: { fontSize: '14px', color: '#4a5568', fontStyle: 'italic', marginBottom: '4px' },
  actionRow: {
    display: 'flex',
    gap: '8px',
    marginTop: '14px',
    flexWrap: 'wrap',
  },
  actionBtn: {
    backgroundColor: '#f0fff4',
    color: '#38a169',
    border: '1px solid #c6f6d5',
    padding: '5px 12px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '12px',
    display: 'flex',
    alignItems: 'center',
  },
  actionBtnSmall: {
    backgroundColor: '#f0fff4',
    color: '#38a169',
    border: '1px solid #c6f6d5',
    padding: '6px 8px',
    borderRadius: '4px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
  },
  overlay: {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 999,
  },
  modalWide: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '32px',
    width: '100%',
    maxWidth: '560px',
    maxHeight: '80vh',
    overflowY: 'auto',
    boxShadow: '0 8px 40px rgba(0,0,0,0.2)',
  },
  modalTitle: { fontSize: '18px', fontWeight: '700', color: '#1e3a5f', margin: 0 },
  closeBtn: {
    backgroundColor: 'transparent',
    border: 'none',
    cursor: 'pointer',
    color: '#718096',
    padding: '4px',
    display: 'flex',
    alignItems: 'center',
  },
  versionList: { display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '16px' },
  versionItem: {
    padding: '14px',
    borderRadius: '8px',
    backgroundColor: '#f7fafc',
    border: '1px solid #e2e8f0',
  },
};

export default StudentDashboard;