import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Users, UserPlus, FileText, ClipboardList, LogOut, Loader2, AlertCircle, FolderOpen, ListChecks, CheckCircle, Clock, XCircle, Bell, Trophy, UserCheck, Trash2, X, BookOpen, PlusCircle, Award } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import '../styles/global.css';

interface HodStats {
    counts: {
        totalBatches: number;
        totalStudents: number;
        totalGuides: number;
        totalProposals: number;
        totalTasks: number;
    };
    proposals: {
        pending: number;
        accepted: number;
        rejected: number;
    };
    tasks: {
        completed: number;
        inProgress: number;
        pending: number;
    };
    batchProgress: {
        batchId: string;
        batchName: string;
        guide?: { name: string; email: string };
        studentCount: number;
        taskCount: number;
        avgProgress: number;
    }[];
    recentProposals: {
        _id: string;
        title: string;
        status: string;
        batchId?: { batchName?: string };
    }[];
    recentTaskUpdates: {
        _id: string;
        title: string;
        progressPercentage: number;
        lastProgressUpdate: string;
        updatedAt: string;
        assignedStudent?: { name?: string };
        batchId?: { batchName?: string };
    }[];
    leaderboard: {
        studentName: string;
        batchName: string;
        totalUpdates: number;
        avgProgress: number;
    }[];
}

interface GuideWithBatches {
    _id: string;
    name: string;
    email: string;
    role: string;
    assignedBatches: { _id: string; batchName: string }[];
}

const HODDashboard: React.FC = () => {
    const navigate = useNavigate();
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
    const [stats, setStats] = useState<HodStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
    const closeMobileSidebar = () => setMobileSidebarOpen(false);

    // Guide modal state
    const [showGuidesModal, setShowGuidesModal] = useState(false);
    const [guides, setGuides] = useState<GuideWithBatches[]>([]);
    const [guidesLoading, setGuidesLoading] = useState(false);
    const [guidesError, setGuidesError] = useState('');
    const [removingId, setRemovingId] = useState<string | null>(null);

    const fetchGuidesWithBatches = async () => {
        setGuidesLoading(true);
        setGuidesError('');
        try {
            const res = await api.get('/hod/guides-with-batches');
            setGuides(res.data);
        } catch (err: unknown) {
            const axiosErr = err as { response?: { data?: { message?: string } } };
            setGuidesError(axiosErr.response?.data?.message || 'Failed to load guides');
        } finally {
            setGuidesLoading(false);
        }
    };

    const handleOpenGuides = () => {
        setShowGuidesModal(true);
        fetchGuidesWithBatches();
    };

    const handleRemoveGuide = async (id: string) => {
        if (!window.confirm('Remove this guide? They will be unassigned from all batches.')) return;
        setRemovingId(id);
        try {
            await api.delete(`/hod/guides/${id}`);
            setGuides(prev => prev.filter(g => g._id !== id));
            // Refresh dashboard counts
            const res = await api.get('/hod/dashboard');
            setStats(res.data);
        } catch (err: unknown) {
            const axiosErr = err as { response?: { data?: { message?: string } } };
            alert(axiosErr.response?.data?.message || 'Failed to remove guide.');
        } finally {
            setRemovingId(null);
        }
    };

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await api.get('/hod/dashboard');
                setStats(res.data);
            } catch (err: unknown) {
                const axiosErr = err as { response?: { data?: { message?: string } } };
                setError(axiosErr.response?.data?.message || 'Failed to load dashboard data');
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('userInfo');
        navigate('/login');
    };

    return (
        <div className="dashboard-layout" style={{ background: '#f8fafc', gridTemplateColumns: '280px 1fr' }}>
            {/* ── Mobile Header ── */}
            <div className="mobile-header">
                <button className="mobile-header-hamburger" onClick={() => setMobileSidebarOpen(true)} aria-label="Open menu">☰</button>
                <span className="mobile-header-title">TunaTracker</span>
                <div className="mobile-header-avatar">{userInfo.name?.charAt(0)?.toUpperCase() || 'H'}</div>
            </div>
            {/* ── Mobile Overlay ── */}
            <div className={`mobile-sidebar-overlay ${mobileSidebarOpen ? 'visible' : ''}`} onClick={closeMobileSidebar} />

            <aside className={`sidebar ${mobileSidebarOpen ? 'mobile-open' : ''}`} style={{
                background: 'white',
                borderRight: '1px solid #e2e8f0',
                padding: '2rem 1.5rem',
                display: 'flex',
                flexDirection: 'column'
            }}>
                <button className="mobile-sidebar-close" onClick={closeMobileSidebar} aria-label="Close menu">✕</button>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '3rem', padding: '0 0.5rem' }}>
                    <div style={{ background: 'var(--primary)', color: 'white', padding: '0.5rem', borderRadius: '0.75rem' }}>
                        <LayoutDashboard size={24} />
                    </div>
                    <h2 style={{ color: '#0f172a', fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>Tuna HOD</h2>
                </div>

                <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <a href="#" className="nav-item active" onClick={closeMobileSidebar} style={{
                        display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.875rem 1rem', borderRadius: '0.75rem',
                        background: 'rgba(99, 102, 241, 0.08)', color: 'var(--primary)', textDecoration: 'none', fontWeight: 600, transition: 'all 0.2s'
                    }}>
                        <LayoutDashboard size={20} /> Dashboard
                    </a>
                    <a onClick={() => { navigate('/hod/create-student'); closeMobileSidebar(); }} className="nav-item" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.875rem 1rem', borderRadius: '0.75rem', color: '#64748b', textDecoration: 'none', fontWeight: 500, transition: 'all 0.2s', cursor: 'pointer' }}>
                        <UserPlus size={20} /> Create Students
                    </a>
                    <a onClick={() => { navigate('/hod/create-batch'); closeMobileSidebar(); }} className="nav-item" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.875rem 1rem', borderRadius: '0.75rem', color: '#64748b', textDecoration: 'none', fontWeight: 500, transition: 'all 0.2s', cursor: 'pointer' }}>
                        <ClipboardList size={20} /> Create Batches
                    </a>
                    <a onClick={() => { navigate('/hod/view-proposals'); closeMobileSidebar(); }} className="nav-item" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.875rem 1rem', borderRadius: '0.75rem', color: '#64748b', textDecoration: 'none', fontWeight: 500, transition: 'all 0.2s', cursor: 'pointer' }}>
                        <FileText size={20} /> View Proposals
                    </a>
                    <a onClick={() => { navigate('/hod/monitor-tasks'); closeMobileSidebar(); }} className="nav-item" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.875rem 1rem', borderRadius: '0.75rem', color: '#64748b', textDecoration: 'none', fontWeight: 500, transition: 'all 0.2s', cursor: 'pointer' }}>
                        <ClipboardList size={20} /> View Progress
                    </a>
                    <a onClick={() => { navigate('/hod/assign-marks'); closeMobileSidebar(); }} className="nav-item" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.875rem 1rem', borderRadius: '0.75rem', color: '#64748b', textDecoration: 'none', fontWeight: 500, transition: 'all 0.2s', cursor: 'pointer' }}>
                        <Award size={20} /> Assign Marks
                    </a>
                    <a onClick={() => { navigate('/hod/send-notification'); closeMobileSidebar(); }} className="nav-item" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.875rem 1rem', borderRadius: '0.75rem', color: '#64748b', textDecoration: 'none', fontWeight: 500, transition: 'all 0.2s', cursor: 'pointer' }}>
                        <Bell size={20} /> Send Notification
                    </a>
                    <button onClick={handleLogout} className="nav-item logout" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.875rem 1rem', borderRadius: '0.75rem', color: '#ef4444', background: 'transparent', border: 'none', cursor: 'pointer', fontWeight: 500, marginTop: 'auto', transition: 'all 0.2s' }}>
                        <LogOut size={20} /> Logout
                    </button>
                </nav>
            </aside>

            <main className="content" style={{ padding: '2.5rem 3rem' }}>
                <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h1 style={{ color: '#0f172a', fontSize: '1.875rem', fontWeight: 700, marginBottom: '0.5rem' }}>HOD Dashboard</h1>
                        <p style={{ color: '#64748b', fontSize: '1rem' }}>Manage your department, <span style={{ color: 'var(--primary)', fontWeight: 600 }}>{userInfo.name}</span></p>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <button onClick={() => navigate('/hod/view-proposals')} className="btn btn-primary" style={{ padding: '0.75rem 1.25rem', borderRadius: '0.75rem', fontWeight: 600, cursor: 'pointer', border: 'none', color: 'white', background: 'linear-gradient(135deg, #6366f1, #4f46e5)' }}>
                            View Proposals
                        </button>
                    </div>
                </header>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '6rem 2rem' }}>
                        <Loader2 size={48} color="#6366f1" style={{ animation: 'spin 1s linear infinite', marginBottom: '1.25rem' }} />
                        <p style={{ color: '#64748b', fontSize: '1.05rem', margin: 0 }}>Loading dashboard...</p>
                    </div>
                ) : error ? (
                    <div style={{ textAlign: 'center', padding: '4rem 2rem', background: '#ffffff', borderRadius: '1.15rem', border: '1px solid #fecaca' }}>
                        <AlertCircle size={48} color="#dc2626" style={{ marginBottom: '1rem' }} />
                        <p style={{ color: '#dc2626', fontSize: '1.05rem', margin: 0 }}>{error}</p>
                    </div>
                ) : stats && (
                    <>
                        {/* Stats Cards */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
                            {[
                                { label: 'Total Batches', value: stats.counts.totalBatches, color: '#6366f1', icon: FolderOpen },
                                { label: 'Total Students', value: stats.counts.totalStudents, color: '#10b981', icon: Users },
                                { label: 'Total Guides', value: stats.counts.totalGuides, color: '#06b6d4', icon: BookOpen },
                                { label: 'Proposals', value: stats.counts.totalProposals, color: '#8b5cf6', icon: FileText },
                                { label: 'Pending Proposals', value: stats.proposals.pending, color: '#f59e0b', icon: Clock },
                                { label: 'Total Tasks', value: stats.counts.totalTasks, color: '#0ea5e9', icon: ListChecks }
                            ].map(({ label, value, color, icon: Icon }) => (
                                <div
                                    key={label}
                                    className="stat-card"
                                    onClick={() => {
                                        if (label === 'Total Batches') navigate('/hod/view-batches');
                                        if (label === 'Total Students') navigate('/hod/view-students');
                                        if (label === 'Proposals' || label === 'Pending Proposals') navigate('/hod/view-proposals');
                                        if (label === 'Total Guides') handleOpenGuides();
                                    }}
                                    style={{
                                        background: 'white',
                                        padding: '1.5rem',
                                        borderRadius: '1.1rem',
                                        border: '1px solid #f1f5f9',
                                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
                                        position: 'relative',
                                        overflow: 'hidden',
                                        cursor: 'pointer',
                                        transition: 'transform 0.2s, box-shadow 0.2s'
                                    }}
                                    onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 28px rgba(0, 0, 0, 0.1)'; }}
                                    onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.05)'; }}
                                >
                                    <div style={{ position: 'absolute', top: 0, left: 0, width: '4px', height: '100%', background: color }} />
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                                        <Icon size={18} color={color} />
                                        <h3 style={{ color: '#64748b', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.025em', margin: 0 }}>{label}</h3>
                                    </div>
                                    <p style={{ fontSize: '2.25rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>{value}</p>
                                </div>
                            ))}
                        </div>

                        {/* Proposal Status Summary */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                            <div style={{ background: 'white', borderRadius: '1.15rem', border: '1px solid #f1f5f9', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', padding: '1.75rem' }}>
                                <h3 style={{ color: '#0f172a', fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <FileText size={20} color="#8b5cf6" /> Proposal Status
                                </h3>
                                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1rem', borderRadius: '0.75rem', background: '#f0fdf4', flex: 1 }}>
                                        <CheckCircle size={18} color="#059669" />
                                        <div>
                                            <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700, color: '#059669' }}>{stats.proposals.accepted}</p>
                                            <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>Accepted</span>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1rem', borderRadius: '0.75rem', background: '#fffbeb', flex: 1 }}>
                                        <Clock size={18} color="#d97706" />
                                        <div>
                                            <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700, color: '#d97706' }}>{stats.proposals.pending}</p>
                                            <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>Pending</span>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1rem', borderRadius: '0.75rem', background: '#fef2f2', flex: 1 }}>
                                        <XCircle size={18} color="#dc2626" />
                                        <div>
                                            <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700, color: '#dc2626' }}>{stats.proposals.rejected}</p>
                                            <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>Rejected</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Student Leaderboard */}
                            <div style={{ background: 'white', borderRadius: '1.15rem', border: '1px solid #f1f5f9', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', padding: '1.75rem' }}>
                                <h3 style={{ color: '#0f172a', fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <Trophy size={20} color="#f59e0b" /> Batch Leaderboard
                                </h3>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                    {stats.leaderboard && stats.leaderboard.length === 0 ? (
                                        <p style={{ color: '#94a3b8', textAlign: 'center', padding: '1rem' }}>No contribution data yet</p>
                                    ) : (
                                        stats.leaderboard.map((item, i) => (
                                            <div key={i} style={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                padding: '0.75rem',
                                                background: i === 0 ? 'linear-gradient(to right, #fffbeb, #ffffff)' : '#f8fafc',
                                                borderRadius: '0.75rem',
                                                border: i === 0 ? '1px solid #fde68a' : '1px solid #f1f5f9'
                                            }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                    <div style={{
                                                        width: '28px', height: '28px',
                                                        borderRadius: '50%', background: i === 0 ? '#f59e0b' : '#e2e8f0',
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                        color: i === 0 ? 'white' : '#64748b', fontWeight: 700, fontSize: '0.75rem'
                                                    }}>
                                                        {i + 1}
                                                    </div>
                                                    <div>
                                                        <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: 600, color: '#0f172a' }}>{item.studentName}</p>
                                                        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{item.batchName}</span>
                                                    </div>
                                                </div>
                                                <div style={{ textAlign: 'right' }}>
                                                    <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: 700, color: 'var(--primary)' }}>{item.totalUpdates} Updates</p>
                                                    <span style={{ fontSize: '0.7rem', color: '#64748b' }}>Avg. {item.avgProgress}%</span>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>



                        {/* Visual Analytics Section */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                            {/* Proposal Distribution Pie Chart */}
                            <div style={{ background: 'white', borderRadius: '1.15rem', border: '1px solid #f1f5f9', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', padding: '1.75rem' }}>
                                <h3 style={{ color: '#0f172a', fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.25rem' }}>Proposal Distribution</h3>
                                <div style={{ height: '250px', width: '100%' }}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={[
                                                    { name: 'Accepted', value: stats.proposals.accepted, color: '#10b981' },
                                                    { name: 'Pending', value: stats.proposals.pending, color: '#f59e0b' },
                                                    { name: 'Rejected', value: stats.proposals.rejected, color: '#ef4444' }
                                                ]}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={60}
                                                outerRadius={80}
                                                paddingAngle={5}
                                                dataKey="value"
                                            >
                                                {[
                                                    { name: 'Accepted', color: '#10b981' },
                                                    { name: 'Pending', color: '#f59e0b' },
                                                    { name: 'Rejected', color: '#ef4444' }
                                                ].map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                                ))}
                                            </Pie>
                                            <Tooltip
                                                contentStyle={{ borderRadius: '0.75rem', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                                            />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '1rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>
                                        <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981' }} /> Accepted
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>
                                        <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#f59e0b' }} /> Pending
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>
                                        <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ef4444' }} /> Rejected
                                    </div>
                                </div>
                            </div>

                            {/* Batch Progress Bar Chart */}
                            <div style={{ background: 'white', borderRadius: '1.15rem', border: '1px solid #f1f5f9', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', padding: '1.75rem' }}>
                                <h3 style={{ color: '#0f172a', fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.25rem' }}>Batch Progress Analysis</h3>
                                <div style={{ height: '250px', width: '100%' }}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={stats.batchProgress}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                            <XAxis
                                                dataKey="batchName"
                                                axisLine={false}
                                                tickLine={false}
                                                tick={{ fill: '#94a3b8', fontSize: 12 }}
                                            />
                                            <YAxis
                                                axisLine={false}
                                                tickLine={false}
                                                tick={{ fill: '#94a3b8', fontSize: 12 }}
                                                domain={[0, 100]}
                                            />
                                            <Tooltip
                                                cursor={{ fill: '#f8fafc' }}
                                                contentStyle={{ borderRadius: '0.75rem', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                                                formatter={(value) => [`${value}%`, 'Progress']}
                                            />
                                            <Bar dataKey="avgProgress" radius={[4, 4, 0, 0]}>
                                                {stats.batchProgress.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.avgProgress > 70 ? '#10b981' : entry.avgProgress > 30 ? '#6366f1' : '#f43f5e'} />
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>

                        {/* Batch Progress Comparison Section */}
                        <section>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                <h2 style={{ color: '#0f172a', fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>Batch Progress Comparison</h2>
                                <button onClick={() => navigate('/hod/monitor-tasks')} style={{ color: 'var(--primary)', background: 'transparent', border: 'none', fontWeight: 600, cursor: 'pointer' }}>View All Progress</button>
                            </div>
                            <div style={{
                                background: 'white',
                                borderRadius: '1.25rem',
                                border: '1px solid #f1f5f9',
                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
                                padding: '2rem'
                            }}>
                                {stats.batchProgress.length === 0 ? (
                                    <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                                        <FolderOpen size={36} color="#bfd8f5" style={{ marginBottom: '0.75rem' }} />
                                        <p style={{ color: '#94a3b8', margin: 0 }}>No batches created yet. Create your first batch to track progress.</p>
                                    </div>
                                ) : (
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                                        {stats.batchProgress.map(batch => (
                                            <div key={batch.batchId} style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: '#f8fafc', padding: '1rem', borderRadius: '0.75rem', border: '1px solid #f1f5f9' }}>
                                                <div style={{ minWidth: '100px' }}>
                                                    <span style={{ fontWeight: 700, color: '#475569', fontSize: '0.85rem', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                        {batch.batchName}
                                                    </span>
                                                    <span style={{ fontSize: '0.7rem', color: '#64748b', display: 'block' }}>
                                                        {batch.guide ? `Guide: ${batch.guide.name}` : 'No Guide'}
                                                    </span>
                                                    <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{batch.studentCount} students</span>
                                                </div>
                                                <div style={{ flex: 1, display: 'flex', gap: '2px', alignItems: 'center' }}>
                                                    {[...Array(10)].map((_, i) => (
                                                        <div key={i} style={{
                                                            flex: 1,
                                                            height: '14px',
                                                            background: i < Math.round(batch.avgProgress / 10) ? 'var(--primary)' : '#e2e8f0',
                                                            borderRadius: '1px'
                                                        }} />
                                                    ))}
                                                </div>
                                                <span style={{ minWidth: '40px', fontWeight: 800, color: 'var(--primary)', fontSize: '0.85rem', textAlign: 'right' }}>
                                                    {Math.round(batch.avgProgress)}%
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </section>

                        {/* Recent Proposals */}
                        {stats.recentProposals.length > 0 && (
                            <section style={{ marginTop: '2rem' }}>
                                <h2 style={{ color: '#0f172a', fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.25rem' }}>Recent Proposals</h2>
                                <div style={{ background: 'white', borderRadius: '1.25rem', border: '1px solid #f1f5f9', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', padding: '1.75rem' }}>
                                    {stats.recentProposals.map((p, i: number) => (
                                        <div key={p._id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 0', borderBottom: i < stats.recentProposals.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                                            <div style={{ flex: 1 }}>
                                                <p style={{ margin: 0, fontWeight: 600, color: '#0f172a', fontSize: '0.9rem' }}>{p.title}</p>
                                                <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.8rem' }}>{p.batchId?.batchName || 'Unknown Batch'}</p>
                                            </div>
                                            <span style={{
                                                padding: '0.3rem 0.75rem',
                                                borderRadius: '9999px',
                                                fontSize: '0.75rem',
                                                fontWeight: 600,
                                                background: p.status === 'accepted' ? '#f0fdf4' : p.status === 'rejected' ? '#fef2f2' : '#fffbeb',
                                                color: p.status === 'accepted' ? '#059669' : p.status === 'rejected' ? '#dc2626' : '#d97706'
                                            }}>
                                                {p.status.charAt(0).toUpperCase() + p.status.slice(1)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Recent Task Activity */}
                        {stats.recentTaskUpdates.length > 0 && (
                            <section style={{ marginTop: '2rem' }}>
                                <h2 style={{ color: '#0f172a', fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.25rem' }}>Recent Task Activity</h2>
                                <div style={{ background: 'white', borderRadius: '1.25rem', border: '1px solid #f1f5f9', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', padding: '1.75rem' }}>
                                    {stats.recentTaskUpdates.map((update, i: number) => (
                                        <div key={update._id} style={{ padding: '1rem 0', borderBottom: i < stats.recentTaskUpdates.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                                                <div>
                                                    <span style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.95rem' }}>{update.assignedStudent?.name}</span>
                                                    <span style={{ color: '#64748b', fontSize: '0.85rem', marginLeft: '0.5rem' }}>in {update.batchId?.batchName}</span>
                                                </div>
                                                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', background: 'rgba(99, 102, 241, 0.08)', padding: '0.25rem 0.5rem', borderRadius: '0.5rem' }}>
                                                    {update.progressPercentage}%
                                                </span>
                                            </div>
                                            <p style={{ margin: '0.25rem 0', color: '#0f172a', fontWeight: 600, fontSize: '0.9rem' }}>{update.title}</p>
                                            <p style={{ margin: 0, color: '#475569', fontSize: '0.875rem', fontStyle: 'italic', background: '#f8fafc', padding: '0.75rem', borderRadius: '0.5rem', marginTop: '0.5rem', borderLeft: '3px solid #e2e8f0' }}>
                                                "{update.lastProgressUpdate}"
                                            </p>
                                            <small style={{ display: 'block', marginTop: '0.5rem', color: '#94a3b8' }}>
                                                {new Date(update.updatedAt).toLocaleString()}
                                            </small>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}
                    </>
                )}
            </main>

            {/* ── Guides Management Modal ── */}
            {showGuidesModal && (
                <div style={{
                    position: 'fixed', inset: 0, zIndex: 1000,
                    background: 'rgba(15,23,42,0.55)', backdropFilter: 'blur(4px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem'
                }} onClick={() => setShowGuidesModal(false)}>
                    <div style={{
                        background: 'white', borderRadius: '1.5rem', width: '100%', maxWidth: '680px',
                        maxHeight: '85vh', display: 'flex', flexDirection: 'column',
                        boxShadow: '0 25px 60px rgba(0,0,0,0.2)', overflow: 'hidden'
                    }} onClick={e => e.stopPropagation()}>

                        {/* Modal Header */}
                        <div style={{
                            padding: '1.75rem 2rem', borderBottom: '1px solid #f1f5f9',
                            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                            background: 'linear-gradient(135deg, #ecfeff, #f0f9ff)'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <div style={{ background: '#06b6d4', color: 'white', padding: '0.6rem', borderRadius: '0.75rem' }}>
                                    <BookOpen size={22} />
                                </div>
                                <div>
                                    <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>Manage Guides</h2>
                                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b' }}>
                                        {guides.length} guide{guides.length !== 1 ? 's' : ''} registered
                                    </p>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <button
                                    onClick={() => { setShowGuidesModal(false); navigate('/hod/create-guide'); }}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: '0.4rem',
                                        background: '#06b6d4', color: 'white', border: 'none',
                                        borderRadius: '0.65rem', padding: '0.6rem 1rem',
                                        fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer'
                                    }}
                                >
                                    <PlusCircle size={16} /> Add Guide
                                </button>
                                <button onClick={() => setShowGuidesModal(false)} style={{
                                    background: '#f1f5f9', border: 'none', borderRadius: '0.65rem',
                                    padding: '0.6rem', cursor: 'pointer', color: '#64748b',
                                    display: 'flex', alignItems: 'center'
                                }}>
                                    <X size={18} />
                                </button>
                            </div>
                        </div>

                        {/* Modal Body */}
                        <div style={{ overflowY: 'auto', padding: '1.5rem 2rem', flex: 1 }}>
                            {guidesLoading ? (
                                <div style={{ textAlign: 'center', padding: '3rem' }}>
                                    <Loader2 size={36} color="#06b6d4" style={{ animation: 'spin 1s linear infinite' }} />
                                    <p style={{ color: '#64748b', marginTop: '1rem' }}>Loading guides...</p>
                                </div>
                            ) : guidesError ? (
                                <div style={{ textAlign: 'center', padding: '2rem', color: '#dc2626' }}>
                                    <AlertCircle size={32} style={{ marginBottom: '0.5rem' }} />
                                    <p>{guidesError}</p>
                                </div>
                            ) : guides.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '3rem' }}>
                                    <BookOpen size={48} color="#cbd5e1" style={{ marginBottom: '1rem' }} />
                                    <p style={{ color: '#94a3b8', fontWeight: 600 }}>No guides registered yet.</p>
                                    <p style={{ color: '#cbd5e1', fontSize: '0.85rem' }}>Click "Add Guide" to register your first guide.</p>
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                                    {guides.map(guide => (
                                        <div key={guide._id} style={{
                                            background: '#f8fafc', borderRadius: '1rem',
                                            border: '1px solid #e2e8f0', padding: '1.1rem 1.25rem',
                                            display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem'
                                        }}>
                                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.9rem', flex: 1 }}>
                                                <div style={{
                                                    width: '42px', height: '42px', borderRadius: '50%',
                                                    background: 'linear-gradient(135deg, #06b6d4, #0891b2)',
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                    color: 'white', fontWeight: 700, fontSize: '1rem', flexShrink: 0
                                                }}>
                                                    {guide.name.charAt(0).toUpperCase()}
                                                </div>
                                                <div style={{ flex: 1 }}>
                                                    <p style={{ margin: 0, fontWeight: 700, color: '#0f172a', fontSize: '0.95rem' }}>{guide.name}</p>
                                                    <p style={{ margin: '0.1rem 0 0.5rem', color: '#64748b', fontSize: '0.8rem' }}>{guide.email}</p>
                                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                                                        {guide.assignedBatches.length === 0 ? (
                                                            <span style={{
                                                                fontSize: '0.72rem', padding: '0.2rem 0.6rem',
                                                                borderRadius: '9999px', background: '#f1f5f9',
                                                                color: '#94a3b8', fontWeight: 600
                                                            }}>No batches assigned</span>
                                                        ) : (
                                                            guide.assignedBatches.map(b => (
                                                                <span key={b._id} style={{
                                                                    fontSize: '0.72rem', padding: '0.2rem 0.65rem',
                                                                    borderRadius: '9999px',
                                                                    background: 'linear-gradient(135deg, #ecfeff, #cffafe)',
                                                                    color: '#0e7490', fontWeight: 600,
                                                                    border: '1px solid #a5f3fc'
                                                                }}>{b.batchName}</span>
                                                            ))
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => handleRemoveGuide(guide._id)}
                                                disabled={removingId === guide._id}
                                                title="Remove guide"
                                                style={{
                                                    background: removingId === guide._id ? '#fee2e2' : '#fef2f2',
                                                    border: '1px solid #fecaca', color: '#dc2626',
                                                    borderRadius: '0.6rem', padding: '0.5rem 0.75rem',
                                                    cursor: removingId === guide._id ? 'not-allowed' : 'pointer',
                                                    display: 'flex', alignItems: 'center', gap: '0.35rem',
                                                    fontSize: '0.8rem', fontWeight: 600, flexShrink: 0
                                                }}
                                            >
                                                {removingId === guide._id
                                                    ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />
                                                    : <Trash2 size={14} />}
                                                Remove
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Modal Footer */}
                        <div style={{
                            padding: '1rem 2rem', borderTop: '1px solid #f1f5f9',
                            background: '#f8fafc', display: 'flex', justifyContent: 'flex-end'
                        }}>
                            <button onClick={() => setShowGuidesModal(false)} style={{
                                background: 'white', border: '1px solid #e2e8f0', color: '#475569',
                                borderRadius: '0.65rem', padding: '0.6rem 1.25rem',
                                fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer'
                            }}>Close</button>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                .nav-item:hover:not(.active):not(.logout) {
                    background: #f1f5f9;
                    color: #0f172a;
                }
                .nav-item.logout:hover {
                    background: #fef2f2;
                }
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                @media (max-width: 1024px) {
                    .dashboard-layout {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default HODDashboard;
