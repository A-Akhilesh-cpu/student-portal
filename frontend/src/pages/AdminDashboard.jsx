import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { getAdminStats, getAllUsers, deleteUser, updateUserRole, getAllProjectsAdmin, deleteProjectAdmin } from '../services/adminService';
import Loading from '../components/Loading';
import { FiUsers, FiFolder, FiTrash2, FiShield, FiBarChart2, FiUser, FiEdit, FiClipboard } from 'react-icons/fi';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [statsData, usersData, projectsData] = await Promise.all([
        getAdminStats(),
        getAllUsers(),
        getAllProjectsAdmin(),
      ]);
      setStats(statsData);
      setUsers(usersData);
      setProjects(projectsData);
    } catch {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (id, name) => {
    if (!window.confirm(`Delete user "${name}"? This cannot be undone.`)) return;
    try {
      await deleteUser(id);
      toast.success('User deleted');
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleRoleChange = async (id, newRole) => {
    try {
      await updateUserRole(id, newRole);
      toast.success('Role updated');
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Role update failed');
    }
  };

  const handleDeleteProject = async (id, title) => {
    if (!window.confirm(`Delete project "${title}"?`)) return;
    try {
      await deleteProjectAdmin(id);
      toast.success('Project deleted');
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const getRoleBadge = (role) => {
    const colors = {
      student: { bg: '#c6f6d5', color: '#276749' },
      faculty: { bg: '#bee3f8', color: '#2a4365' },
      admin: { bg: '#fed7d7', color: '#9b2c2c' },
    };
    const c = colors[role] || { bg: '#edf2f7', color: '#4a5568' };
    return (
      <span style={{ ...styles.badge, backgroundColor: c.bg, color: c.color }}>
        {role.charAt(0).toUpperCase() + role.slice(1)}
      </span>
    );
  };

  if (loading) return <Loading message="Loading admin panel..." />;

  return (
    <div style={styles.page}>
      <h2 style={styles.heading}>
        <FiShield style={{ marginRight: '10px', verticalAlign: 'middle' }} />
        Admin Panel
      </h2>

      {/* Stats */}
      {stats && (
        <div style={styles.statsRow}>
          {[
            { label: 'Total Users', value: stats.totalUsers, icon: <FiUsers />, color: '#1e3a5f' },
            { label: 'Students', value: stats.totalStudents, icon: <FiUser />, color: '#38a169' },
            { label: 'Faculty', value: stats.totalFaculty, icon: <FiEdit />, color: '#3182ce' },
            { label: 'Projects', value: stats.totalProjects, icon: <FiFolder />, color: '#d69e2e' },
            { label: 'Submissions', value: stats.totalSubmissions, icon: <FiClipboard />, color: '#805ad5' },
            { label: 'Evaluations', value: stats.totalEvaluations, icon: <FiBarChart2 />, color: '#e53e3e' },
          ].map((s) => (
            <div key={s.label} style={styles.statCard}>
              <div style={{ fontSize: '22px', color: s.color, marginBottom: '6px' }}>{s.icon}</div>
              <p style={{ ...styles.statNum, color: s.color }}>{s.value}</p>
              <p style={styles.statLabel}>{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div style={styles.tabs}>
        {['overview', 'users', 'projects'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{ ...styles.tabBtn, ...(activeTab === tab ? styles.activeTab : {}) }}
          >
            {tab === 'overview' && <><FiBarChart2 style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Overview</>}
            {tab === 'users' && <><FiUsers style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Users ({users.length})</>}
            {tab === 'projects' && <><FiFolder style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Projects ({projects.length})</>}
          </button>
        ))}
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && stats && (
        <div>
          <h3 style={styles.sectionTitle}>System Overview</h3>
          <div style={styles.overviewGrid}>
            <div style={styles.overviewCard}>
              <h4 style={styles.overviewLabel}>User Distribution</h4>
              <div style={styles.barContainer}>
                <div style={styles.barRow}>
                  <span style={styles.barLabel}>Students</span>
                  <div style={styles.barTrack}>
                    <div style={{ ...styles.barFill, width: `${stats.totalUsers ? (stats.totalStudents / stats.totalUsers) * 100 : 0}%`, backgroundColor: '#38a169' }} />
                  </div>
                  <span style={styles.barValue}>{stats.totalStudents}</span>
                </div>
                <div style={styles.barRow}>
                  <span style={styles.barLabel}>Faculty</span>
                  <div style={styles.barTrack}>
                    <div style={{ ...styles.barFill, width: `${stats.totalUsers ? (stats.totalFaculty / stats.totalUsers) * 100 : 0}%`, backgroundColor: '#3182ce' }} />
                  </div>
                  <span style={styles.barValue}>{stats.totalFaculty}</span>
                </div>
                <div style={styles.barRow}>
                  <span style={styles.barLabel}>Admins</span>
                  <div style={styles.barTrack}>
                    <div style={{ ...styles.barFill, width: `${stats.totalUsers ? (stats.totalAdmins / stats.totalUsers) * 100 : 0}%`, backgroundColor: '#e53e3e' }} />
                  </div>
                  <span style={styles.barValue}>{stats.totalAdmins}</span>
                </div>
              </div>
            </div>
            <div style={styles.overviewCard}>
              <h4 style={styles.overviewLabel}>Submission Pipeline</h4>
              <div style={styles.barContainer}>
                <div style={styles.barRow}>
                  <span style={styles.barLabel}>Submissions</span>
                  <div style={styles.barTrack}>
                    <div style={{ ...styles.barFill, width: '100%', backgroundColor: '#805ad5' }} />
                  </div>
                  <span style={styles.barValue}>{stats.totalSubmissions}</span>
                </div>
                <div style={styles.barRow}>
                  <span style={styles.barLabel}>Evaluated</span>
                  <div style={styles.barTrack}>
                    <div style={{ ...styles.barFill, width: `${stats.totalSubmissions ? (stats.totalEvaluations / stats.totalSubmissions) * 100 : 0}%`, backgroundColor: '#38a169' }} />
                  </div>
                  <span style={styles.barValue}>{stats.totalEvaluations}</span>
                </div>
                <div style={styles.barRow}>
                  <span style={styles.barLabel}>Pending</span>
                  <div style={styles.barTrack}>
                    <div style={{ ...styles.barFill, width: `${stats.totalSubmissions ? ((stats.totalSubmissions - stats.totalEvaluations) / stats.totalSubmissions) * 100 : 0}%`, backgroundColor: '#d69e2e' }} />
                  </div>
                  <span style={styles.barValue}>{stats.totalSubmissions - stats.totalEvaluations}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* USERS TAB */}
      {activeTab === 'users' && (
        <div>
          <h3 style={styles.sectionTitle}>All Users</h3>
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.thead}>
                  <th style={styles.th}>Name</th>
                  <th style={styles.th}>Email</th>
                  <th style={styles.th}>Role</th>
                  <th style={styles.th}>Joined</th>
                  <th style={styles.th}>Change Role</th>
                  <th style={styles.th}>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} style={styles.tr}>
                    <td style={styles.td}><strong>{u.name}</strong></td>
                    <td style={styles.td}>{u.email}</td>
                    <td style={styles.td}>{getRoleBadge(u.role)}</td>
                    <td style={styles.td}>{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td style={styles.td}>
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u._id, e.target.value)}
                        style={styles.roleSelect}
                      >
                        <option value="student">Student</option>
                        <option value="faculty">Faculty</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td style={styles.td}>
                      <button
                        onClick={() => handleDeleteUser(u._id, u.name)}
                        style={styles.deleteBtn}
                      >
                        <FiTrash2 style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PROJECTS TAB */}
      {activeTab === 'projects' && (
        <div>
          <h3 style={styles.sectionTitle}>All Projects</h3>
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.thead}>
                  <th style={styles.th}>Title</th>
                  <th style={styles.th}>Description</th>
                  <th style={styles.th}>Deadline</th>
                  <th style={styles.th}>Created By</th>
                  <th style={styles.th}>Action</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((p) => (
                  <tr key={p._id} style={styles.tr}>
                    <td style={styles.td}><strong>{p.title}</strong></td>
                    <td style={{ ...styles.td, maxWidth: '250px' }}>
                      <p style={{ margin: 0, fontSize: '13px', color: '#718096', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {p.description}
                      </p>
                    </td>
                    <td style={styles.td}>
                      {new Date(p.deadline).toLocaleDateString()}
                      {new Date() > new Date(p.deadline) && (
                        <span style={{ ...styles.badge, backgroundColor: '#fed7d7', color: '#9b2c2c', marginLeft: '6px' }}>Passed</span>
                      )}
                    </td>
                    <td style={styles.td}>{p.createdBy?.name || 'N/A'}</td>
                    <td style={styles.td}>
                      <button
                        onClick={() => handleDeleteProject(p._id, p.title)}
                        style={styles.deleteBtn}
                      >
                        <FiTrash2 style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  page: { maxWidth: '1300px', margin: '0 auto', padding: '32px 20px' },
  heading: { fontSize: '28px', fontWeight: '700', color: '#1e3a5f', marginBottom: '24px' },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '14px', marginBottom: '28px' },
  statCard: {
    backgroundColor: 'white',
    padding: '18px',
    borderRadius: '12px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.07)',
    textAlign: 'center',
  },
  statNum: { fontSize: '28px', fontWeight: '800', margin: '0' },
  statLabel: { fontSize: '12px', color: '#718096', marginTop: '2px' },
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
  badge: { padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' },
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
  td: { padding: '14px 16px', fontSize: '14px', color: '#2d3748', verticalAlign: 'middle' },
  roleSelect: {
    padding: '6px 10px',
    borderRadius: '6px',
    border: '1.5px solid #cbd5e0',
    fontSize: '13px',
    cursor: 'pointer',
    outline: 'none',
  },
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
  overviewGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '20px' },
  overviewCard: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.07)',
    border: '1px solid #e2e8f0',
  },
  overviewLabel: { fontSize: '16px', fontWeight: '700', color: '#1e3a5f', marginBottom: '20px' },
  barContainer: { display: 'flex', flexDirection: 'column', gap: '14px' },
  barRow: { display: 'flex', alignItems: 'center', gap: '12px' },
  barLabel: { fontSize: '13px', color: '#4a5568', fontWeight: '600', width: '90px', flexShrink: 0 },
  barTrack: { flex: 1, height: '10px', backgroundColor: '#edf2f7', borderRadius: '5px', overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: '5px', transition: 'width 0.6s ease' },
  barValue: { fontSize: '14px', fontWeight: '700', color: '#2d3748', width: '40px', textAlign: 'right' },
};

export default AdminDashboard;
