import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { getAllEvaluations, getEvaluationBySubmission } from '../services/evaluationService';
import { getMySubmissions } from '../services/submissionService';
import { FiBarChart2, FiFile, FiCalendar, FiMessageCircle } from 'react-icons/fi';

const EvaluationPage = () => {
  const { userInfo } = useAuth();
  const [evaluations, setEvaluations] = useState([]);
  const [mySubmissions, setMySubmissions] = useState([]);
  const [submissionEvals, setSubmissionEvals] = useState({});
  const [loading, setLoading] = useState(true);

  const isFaculty = userInfo?.role === 'faculty' || userInfo?.role === 'admin';

  useEffect(() => {
    if (isFaculty) {
      fetchAllEvaluations();
    } else {
      fetchStudentEvaluations();
    }
  }, []);

  // Faculty: fetch all evaluations
  const fetchAllEvaluations = async () => {
    setLoading(true);
    try {
      const data = await getAllEvaluations();
      setEvaluations(data);
    } catch {
      toast.error('Failed to load evaluations');
    } finally {
      setLoading(false);
    }
  };

  // Student: fetch own submissions then their evaluations
  const fetchStudentEvaluations = async () => {
    setLoading(true);
    try {
      const subs = await getMySubmissions();
      const evaluated = subs.filter((s) => s.status === 'evaluated');
      setMySubmissions(evaluated);

      const evalMap = {};
      for (const sub of evaluated) {
        try {
          const evalData = await getEvaluationBySubmission(sub._id);
          evalMap[sub._id] = evalData;
        } catch (_) {}
      }
      setSubmissionEvals(evalMap);
    } catch {
      toast.error('Failed to load your evaluations');
    } finally {
      setLoading(false);
    }
  };

  const getGradeColor = (grade) => {
    if (grade >= 80) return '#38a169';
    if (grade >= 60) return '#d69e2e';
    if (grade >= 40) return '#dd6b20';
    return '#e53e3e';
  };

  const getGradeLabel = (grade) => {
    if (grade >= 90) return 'Excellent';
    if (grade >= 80) return 'Very Good';
    if (grade >= 70) return 'Good';
    if (grade >= 60) return 'Satisfactory';
    if (grade >= 40) return 'Needs Improvement';
    return 'Poor';
  };

  if (loading) {
    return (
      <div style={styles.page}>
        <h2 style={styles.heading}>
          <FiBarChart2 style={{ marginRight: '10px', verticalAlign: 'middle' }} />
          Evaluations
        </h2>
        <p style={styles.loadingText}>Loading evaluations...</p>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <h2 style={styles.heading}>
        <FiBarChart2 style={{ marginRight: '10px', verticalAlign: 'middle' }} />
        Evaluations
      </h2>
      <p style={styles.subtitle}>
        {isFaculty
          ? 'All evaluations you have given across submissions.'
          : 'Your graded submissions and faculty feedback.'}
      </p>

      {/* ===== FACULTY VIEW ===== */}
      {isFaculty && (
        <>
          {/* Summary Stats */}
          <div style={styles.statsRow}>
            <div style={styles.statCard}>
              <p style={styles.statNum}>{evaluations.length}</p>
              <p style={styles.statLabel}>Total Evaluated</p>
            </div>
            <div style={styles.statCard}>
              <p style={{ ...styles.statNum, color: '#38a169' }}>
                {evaluations.length > 0
                  ? (evaluations.reduce((sum, e) => sum + e.grade, 0) / evaluations.length).toFixed(1)
                  : '—'}
              </p>
              <p style={styles.statLabel}>Avg. Grade</p>
            </div>
            <div style={styles.statCard}>
              <p style={{ ...styles.statNum, color: '#d69e2e' }}>
                {evaluations.filter((e) => e.grade >= 80).length}
              </p>
              <p style={styles.statLabel}>Scored 80+</p>
            </div>
          </div>

          {evaluations.length === 0 ? (
            <p style={styles.empty}>No evaluations yet.</p>
          ) : (
            <div style={styles.tableWrapper}>
              <table style={styles.table}>
                <thead>
                  <tr style={styles.thead}>
                    <th style={styles.th}>Student</th>
                    <th style={styles.th}>Project</th>
                    <th style={styles.th}>Grade</th>
                    <th style={styles.th}>Feedback</th>
                    <th style={styles.th}>Evaluated On</th>
                  </tr>
                </thead>
                <tbody>
                  {evaluations.map((ev) => (
                    <tr key={ev._id} style={styles.tr}>
                      <td style={styles.td}>
                        <p style={{ fontWeight: '600', margin: 0 }}>
                          {ev.submission?.student?.name || 'N/A'}
                        </p>
                        <p style={{ fontSize: '12px', color: '#718096', margin: 0 }}>
                          {ev.submission?.student?.email || ''}
                        </p>
                      </td>
                      <td style={styles.td}>{ev.submission?.project?.title || 'N/A'}</td>
                      <td style={styles.td}>
                        <span
                          style={{
                            ...styles.gradeBadge,
                            backgroundColor: getGradeColor(ev.grade) + '20',
                            color: getGradeColor(ev.grade),
                          }}
                        >
                          {ev.grade}/100
                        </span>
                      </td>
                      <td style={{ ...styles.td, maxWidth: '280px' }}>
                        <p style={styles.feedbackText}>{ev.feedback}</p>
                      </td>
                      <td style={styles.td}>
                        {new Date(ev.evaluatedAt || ev.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* ===== STUDENT VIEW ===== */}
      {!isFaculty && (
        <>
          {mySubmissions.length === 0 ? (
            <div style={styles.emptyState}>
              <p style={styles.emptyIcon}>📭</p>
              <p style={styles.empty}>No evaluations available yet.</p>
              <p style={{ color: '#a0aec0', fontSize: '14px' }}>
                Your submissions will appear here once faculty has graded them.
              </p>
            </div>
          ) : (
            <div style={styles.grid}>
              {mySubmissions.map((sub) => {
                const ev = submissionEvals[sub._id];
                return (
                  <div key={sub._id} style={styles.card}>
                    <h4 style={styles.cardTitle}>{sub.project?.title || 'Unknown Project'}</h4>

                    <p style={styles.meta}>
                      <FiFile style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                      File: {sub.fileName}
                    </p>
                    <p style={styles.meta}>
                      <FiCalendar style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                      Submitted: {new Date(sub.submittedAt).toLocaleString()}
                    </p>

                    {ev ? (
                      <div style={styles.evalBox}>
                        {/* Grade circle */}
                        <div style={styles.gradeCircleWrapper}>
                          <div
                            style={{
                              ...styles.gradeCircle,
                              borderColor: getGradeColor(ev.grade),
                              color: getGradeColor(ev.grade),
                            }}
                          >
                            <span style={styles.gradeNum}>{ev.grade}</span>
                            <span style={styles.gradeMax}>/100</span>
                          </div>
                          <span
                            style={{
                              fontSize: '13px',
                              fontWeight: '600',
                              color: getGradeColor(ev.grade),
                              marginTop: '6px',
                            }}
                          >
                            {getGradeLabel(ev.grade)}
                          </span>
                        </div>

                        {/* Feedback */}
                        <div style={styles.feedbackBox}>
                          <p style={styles.feedbackLabel}>
                            <FiMessageCircle style={{ marginRight: '6px', verticalAlign: 'middle' }} />
                            Faculty Feedback
                          </p>
                          <p style={styles.feedbackContent}>{ev.feedback}</p>
                          <p style={styles.meta}>
                            By: {ev.faculty?.name || 'Faculty'} •{' '}
                            {new Date(ev.evaluatedAt || ev.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <p style={{ color: '#a0aec0', fontSize: '13px', marginTop: '12px' }}>
                        Evaluation data unavailable.
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};

const styles = {
  page: { maxWidth: '1200px', margin: '0 auto', padding: '32px 20px' },
  heading: { fontSize: '28px', fontWeight: '700', color: '#1e3a5f', marginBottom: '6px' },
  subtitle: { color: '#718096', fontSize: '15px', marginBottom: '28px' },
  loadingText: { color: '#718096', fontSize: '16px', textAlign: 'center', marginTop: '60px' },

  // Stats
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

  // Table (Faculty)
  tableWrapper: { overflowX: 'auto' },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    backgroundColor: 'white',
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 2px 12px rgba(0,0,0,0.07)',
  },
  thead: { backgroundColor: '#1e3a5f' },
  th: { padding: '14px 16px', color: 'white', fontWeight: '600', fontSize: '14px', textAlign: 'left' },
  tr: { borderBottom: '1px solid #e2e8f0' },
  td: { padding: '14px 16px', fontSize: '14px', color: '#2d3748', verticalAlign: 'top' },
  gradeBadge: {
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '13px',
    fontWeight: '700',
    display: 'inline-block',
  },
  feedbackText: {
    fontSize: '13px',
    color: '#4a5568',
    lineHeight: '1.5',
    margin: 0,
    whiteSpace: 'pre-wrap',
  },

  // Grid (Student)
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '20px' },
  card: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '22px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
    border: '1px solid #e2e8f0',
  },
  cardTitle: { fontSize: '17px', fontWeight: '700', color: '#1e3a5f', marginBottom: '10px' },
  meta: { fontSize: '13px', color: '#718096', marginTop: '4px' },

  // Evaluation box
  evalBox: {
    marginTop: '16px',
    backgroundColor: '#f7fafc',
    borderRadius: '10px',
    padding: '16px',
    border: '1px solid #e2e8f0',
  },
  gradeCircleWrapper: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: '14px',
  },
  gradeCircle: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    border: '4px solid',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
  },
  gradeNum: { fontSize: '24px', fontWeight: '800', lineHeight: '1' },
  gradeMax: { fontSize: '12px', fontWeight: '600', opacity: 0.7 },

  feedbackBox: {
    borderTop: '1px solid #e2e8f0',
    paddingTop: '12px',
  },
  feedbackLabel: { fontWeight: '700', color: '#2d3748', marginBottom: '6px', fontSize: '14px' },
  feedbackContent: {
    fontSize: '14px',
    color: '#4a5568',
    fontStyle: 'italic',
    lineHeight: '1.6',
    marginBottom: '8px',
    whiteSpace: 'pre-wrap',
  },

  // Empty state
  empty: { color: '#718096', fontSize: '16px' },
  emptyState: { textAlign: 'center', padding: '60px 20px' },
  emptyIcon: { fontSize: '48px', marginBottom: '12px' },
};

export default EvaluationPage;
