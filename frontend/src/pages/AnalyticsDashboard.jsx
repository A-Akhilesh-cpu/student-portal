import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { getAnalytics } from '../services/analyticsService';
import Loading from '../components/Loading';
import { FiBarChart2, FiTrendingUp, FiClipboard, FiCheckCircle, FiClock, FiActivity } from 'react-icons/fi';

const AnalyticsDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const result = await getAnalytics();
      setData(result);
    } catch {
      toast.error('Failed to load analytics');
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

  if (loading) return <Loading message="Loading analytics..." />;
  if (!data) return <p style={{ textAlign: 'center', marginTop: '60px', color: '#718096' }}>No analytics data available.</p>;

  const { summary, projectStats, gradeDistribution, submissionTimeline, recentActivity } = data;
  const totalGraded = gradeDistribution.excellent + gradeDistribution.good + gradeDistribution.average + gradeDistribution.poor;

  return (
    <div style={styles.page}>
      <h2 style={styles.heading}>
        <FiBarChart2 style={{ marginRight: '10px', verticalAlign: 'middle' }} />
        Analytics Dashboard
      </h2>
      <p style={styles.subtitle}>Performance tracking and insights across all projects.</p>

      {/* Summary Cards */}
      <div style={styles.summaryRow}>
        {[
          { label: 'Total Projects', value: summary.totalProjects, icon: <FiClipboard />, color: '#1e3a5f' },
          { label: 'Total Submissions', value: summary.totalSubmissions, icon: <FiTrendingUp />, color: '#805ad5' },
          { label: 'Overall Avg Grade', value: `${summary.overallAvgGrade}%`, icon: <FiBarChart2 />, color: getGradeColor(summary.overallAvgGrade) },
          { label: 'Completion Rate', value: `${summary.completionRate}%`, icon: <FiCheckCircle />, color: '#38a169' },
        ].map((s) => (
          <div key={s.label} style={styles.summaryCard}>
            <div style={{ fontSize: '24px', color: s.color, marginBottom: '8px' }}>{s.icon}</div>
            <p style={{ ...styles.summaryNum, color: s.color }}>{s.value}</p>
            <p style={styles.summaryLabel}>{s.label}</p>
          </div>
        ))}
      </div>

      <div style={styles.gridTwo}>
        {/* Per-Project Performance */}
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>
            <FiBarChart2 style={{ marginRight: '8px', verticalAlign: 'middle' }} />
            Per-Project Performance
          </h3>
          {projectStats.length === 0 ? (
            <p style={styles.empty}>No project data yet.</p>
          ) : (
            <div style={styles.projectList}>
              {projectStats.map((p) => (
                <div key={p.projectId} style={styles.projectItem}>
                  <div style={styles.projectHeader}>
                    <span style={styles.projectName}>{p.title}</span>
                    <span style={styles.projectMeta}>{p.totalSubmissions} submission{p.totalSubmissions !== 1 ? 's' : ''}</span>
                  </div>
                  <div style={styles.barRow}>
                    <span style={styles.barLabel}>Avg Grade</span>
                    <div style={styles.barTrack}>
                      <div style={{
                        ...styles.barFill,
                        width: `${p.avgGrade}%`,
                        backgroundColor: getGradeColor(p.avgGrade),
                      }} />
                    </div>
                    <span style={{ ...styles.barValue, color: getGradeColor(p.avgGrade) }}>
                      {p.avgGrade}%
                    </span>
                  </div>
                  <div style={styles.barRow}>
                    <span style={styles.barLabel}>On-time</span>
                    <div style={styles.barTrack}>
                      <div style={{
                        ...styles.barFill,
                        width: `${p.totalSubmissions ? (p.onTimeCount / p.totalSubmissions) * 100 : 0}%`,
                        backgroundColor: '#38a169',
                      }} />
                    </div>
                    <span style={styles.barValue}>{p.onTimeCount}</span>
                  </div>
                  <div style={styles.barRow}>
                    <span style={styles.barLabel}>Late</span>
                    <div style={styles.barTrack}>
                      <div style={{
                        ...styles.barFill,
                        width: `${p.totalSubmissions ? (p.lateCount / p.totalSubmissions) * 100 : 0}%`,
                        backgroundColor: '#e53e3e',
                      }} />
                    </div>
                    <span style={styles.barValue}>{p.lateCount}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Grade Distribution */}
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>
            <FiTrendingUp style={{ marginRight: '8px', verticalAlign: 'middle' }} />
            Grade Distribution
          </h3>
          {totalGraded === 0 ? (
            <p style={styles.empty}>No evaluations yet.</p>
          ) : (
            <div>
              {/* Stacked bar */}
              <div style={styles.stackedBar}>
                {gradeDistribution.excellent > 0 && (
                  <div style={{ ...styles.stackSegment, width: `${(gradeDistribution.excellent / totalGraded) * 100}%`, backgroundColor: '#38a169' }}
                    title={`Excellent: ${gradeDistribution.excellent}`} />
                )}
                {gradeDistribution.good > 0 && (
                  <div style={{ ...styles.stackSegment, width: `${(gradeDistribution.good / totalGraded) * 100}%`, backgroundColor: '#d69e2e' }}
                    title={`Good: ${gradeDistribution.good}`} />
                )}
                {gradeDistribution.average > 0 && (
                  <div style={{ ...styles.stackSegment, width: `${(gradeDistribution.average / totalGraded) * 100}%`, backgroundColor: '#dd6b20' }}
                    title={`Average: ${gradeDistribution.average}`} />
                )}
                {gradeDistribution.poor > 0 && (
                  <div style={{ ...styles.stackSegment, width: `${(gradeDistribution.poor / totalGraded) * 100}%`, backgroundColor: '#e53e3e' }}
                    title={`Poor: ${gradeDistribution.poor}`} />
                )}
              </div>

              {/* Legend */}
              <div style={styles.legendGrid}>
                {[
                  { label: 'Excellent (80-100)', count: gradeDistribution.excellent, color: '#38a169' },
                  { label: 'Good (60-79)', count: gradeDistribution.good, color: '#d69e2e' },
                  { label: 'Average (40-59)', count: gradeDistribution.average, color: '#dd6b20' },
                  { label: 'Poor (0-39)', count: gradeDistribution.poor, color: '#e53e3e' },
                ].map((item) => (
                  <div key={item.label} style={styles.legendItem}>
                    <div style={{ ...styles.legendDot, backgroundColor: item.color }} />
                    <div>
                      <p style={styles.legendLabel}>{item.label}</p>
                      <p style={styles.legendCount}>
                        {item.count} ({totalGraded ? Math.round((item.count / totalGraded) * 100) : 0}%)
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Submission Timeline + Recent Activity */}
      <div style={styles.gridTwo}>
        {/* Timeline */}
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>
            <FiClock style={{ marginRight: '8px', verticalAlign: 'middle' }} />
            Submission Timeline (Last 30 Days)
          </h3>
          {submissionTimeline.length === 0 ? (
            <p style={styles.empty}>No recent submissions.</p>
          ) : (
            <div style={styles.timeline}>
              {submissionTimeline.slice(0, 14).map((t) => {
                const maxCount = Math.max(...submissionTimeline.map((x) => x.count));
                return (
                  <div key={t.date} style={styles.timelineRow}>
                    <span style={styles.timelineDate}>{t.date}</span>
                    <div style={styles.barTrack}>
                      <div style={{
                        ...styles.barFill,
                        width: `${(t.count / maxCount) * 100}%`,
                        backgroundColor: '#805ad5',
                      }} />
                    </div>
                    <span style={styles.timelineCount}>{t.count}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>
            <FiActivity style={{ marginRight: '8px', verticalAlign: 'middle' }} />
            Recent Activity
          </h3>
          {recentActivity.length === 0 ? (
            <p style={styles.empty}>No recent activity.</p>
          ) : (
            <div style={styles.activityList}>
              {recentActivity.map((a, i) => (
                <div key={i} style={styles.activityItem}>
                  <div style={{ ...styles.activityDot, backgroundColor: a.status === 'late' ? '#e53e3e' : '#38a169' }} />
                  <div style={styles.activityContent}>
                    <p style={styles.activityText}>
                      <strong>{a.studentName}</strong> submitted <strong>{a.projectTitle}</strong>
                    </p>
                    <p style={styles.activityTime}>
                      {new Date(a.submittedAt).toLocaleString()} · {a.status === 'late' ? '⚠️ Late' : '✅ On-time'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  page: { maxWidth: '1300px', margin: '0 auto', padding: '32px 20px' },
  heading: { fontSize: '28px', fontWeight: '700', color: '#1e3a5f', marginBottom: '6px' },
  subtitle: { color: '#718096', fontSize: '15px', marginBottom: '28px' },

  // Summary
  summaryRow: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '16px', marginBottom: '28px' },
  summaryCard: {
    backgroundColor: 'white',
    padding: '22px',
    borderRadius: '12px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.07)',
    textAlign: 'center',
  },
  summaryNum: { fontSize: '32px', fontWeight: '800', margin: 0 },
  summaryLabel: { fontSize: '13px', color: '#718096', marginTop: '4px' },

  // Grid
  gridTwo: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '20px', marginBottom: '24px' },
  card: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.07)',
    border: '1px solid #e2e8f0',
  },
  cardTitle: { fontSize: '17px', fontWeight: '700', color: '#1e3a5f', marginBottom: '20px' },
  empty: { color: '#a0aec0', fontSize: '14px', textAlign: 'center', padding: '30px' },

  // Bars
  barRow: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' },
  barLabel: { fontSize: '12px', color: '#4a5568', fontWeight: '600', width: '70px', flexShrink: 0 },
  barTrack: { flex: 1, height: '8px', backgroundColor: '#edf2f7', borderRadius: '4px', overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: '4px', transition: 'width 0.8s ease' },
  barValue: { fontSize: '13px', fontWeight: '700', width: '50px', textAlign: 'right', color: '#2d3748' },

  // Project list
  projectList: { display: 'flex', flexDirection: 'column', gap: '18px' },
  projectItem: { borderBottom: '1px solid #edf2f7', paddingBottom: '14px' },
  projectHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' },
  projectName: { fontWeight: '700', color: '#2d3748', fontSize: '14px' },
  projectMeta: { fontSize: '12px', color: '#a0aec0' },

  // Stacked bar
  stackedBar: { display: 'flex', height: '24px', borderRadius: '12px', overflow: 'hidden', marginBottom: '20px' },
  stackSegment: { height: '100%', transition: 'width 0.6s ease' },

  // Legend
  legendGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' },
  legendItem: { display: 'flex', alignItems: 'center', gap: '10px' },
  legendDot: { width: '12px', height: '12px', borderRadius: '3px', flexShrink: 0 },
  legendLabel: { fontSize: '13px', fontWeight: '600', color: '#4a5568', margin: 0 },
  legendCount: { fontSize: '12px', color: '#718096', margin: 0 },

  // Timeline
  timeline: { display: 'flex', flexDirection: 'column', gap: '8px' },
  timelineRow: { display: 'flex', alignItems: 'center', gap: '10px' },
  timelineDate: { fontSize: '12px', color: '#718096', width: '80px', flexShrink: 0 },
  timelineCount: { fontSize: '13px', fontWeight: '700', color: '#805ad5', width: '30px', textAlign: 'right' },

  // Activity
  activityList: { display: 'flex', flexDirection: 'column', gap: '14px' },
  activityItem: { display: 'flex', alignItems: 'flex-start', gap: '12px' },
  activityDot: { width: '10px', height: '10px', borderRadius: '50%', flexShrink: 0, marginTop: '4px' },
  activityContent: { flex: 1 },
  activityText: { fontSize: '14px', color: '#2d3748', margin: 0, lineHeight: '1.4' },
  activityTime: { fontSize: '12px', color: '#a0aec0', marginTop: '2px' },
};

export default AnalyticsDashboard;
