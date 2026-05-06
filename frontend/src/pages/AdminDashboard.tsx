import React, { useState, useEffect } from 'react';
import {
    LayoutDashboard,
    Users,
    LogOut,
    Bell,
    BarChart3,
    ClipboardList,
    GraduationCap,
    FolderOpen,
    ListChecks,
    Loader2,
    AlertCircle,
    Activity,
    PieChart as PieIcon,
    ChevronRight,
    TrendingUp,
    CheckCircle2,
    Clock,
    FileText
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Legend
} from 'recharts';
import api from '../services/api';
import '../styles/global.css';

interface RecentHOD { _id: string; name: string; email: string; createdAt: string; }
interface RecentBatch { _id: string; batchName: string; createdAt: string; }
interface RecentProposal { _id: string; title: string; status: string; batchId?: { batchName?: string }; }

interface BatchProgress {
    batchId: string;
    batchName: string;
    avgProgress: number;
    taskCount: number;
}

interface WorkDistribution {
    name: string;
    value: number;
}

interface HODItem {
    _id: string;
    name: string;
    email: string;
    department: string;
    batchCount: number;
    overallProgress: number;
}

interface SystemActivity {
    type: string;
    message: string;
    time: string;
    color: string;
}

interface Stats {
    counts: {
        totalHODs: number;
        totalStudents: number;
        totalBatches: number;
        totalProposals: number;
        totalTasks: number;
        overallProgress: number;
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
    batchProgress: BatchProgress[];
    workTypeDistribution: WorkDistribution[];
    hodOverview: HODItem[];
    recentActivities: SystemActivity[];
    recentHODs: RecentHOD[];
    recentBatches: RecentBatch[];
    recentProposals: RecentProposal[];
}

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const AdminDashboard: React.FC = () => {
    const navigate = useNavigate();
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
    const [stats, setStats] = useState<Stats | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
    const closeMobileSidebar = () => setMobileSidebarOpen(false);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await api.get('/admin/stats');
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

    const getTimeAgo = (dateString: string) => {
        const now = new Date();
        const date = new Date(dateString);
        const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
        
        if (diffInSeconds < 60) return 'Just now';
        if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
        if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
        return `${Math.floor(diffInSeconds / 86400)} days ago`;
    };

    return (
        <div className="dashboard-layout" style={{ background: '#f8fafc', gridTemplateColumns: '280px 1fr', minHeight: '100vh' }}>
            {/* ── Mobile Header ── */}
            <div className="mobile-header">
                <button className="mobile-header-hamburger" onClick={() => setMobileSidebarOpen(true)} aria-label="Open menu">☰</button>
                <span className="mobile-header-title">TunaTracker</span>
                <div className="mobile-header-avatar">{userInfo.name?.charAt(0)?.toUpperCase() || 'A'}</div>
            </div>
            {/* ── Mobile Overlay ── */}
            <div className={`mobile-sidebar-overlay ${mobileSidebarOpen ? 'visible' : ''}`} onClick={closeMobileSidebar} />

            <aside className={`sidebar ${mobileSidebarOpen ? 'mobile-open' : ''}`} style={{ background: 'white', borderRight: '1px solid #e2e8f0', padding: '2rem 1.5rem', display: 'flex', flexDirection: 'column' }}>
                <button className="mobile-sidebar-close" onClick={closeMobileSidebar} aria-label="Close menu">✕</button>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '3rem' }}>
                    <div style={{ background: 'var(--primary)', color: 'white', padding: '0.5rem', borderRadius: '0.75rem' }}>
                        <LayoutDashboard size={24} />
                    </div>
                    <h2 style={{ color: '#0f172a', fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>Tuna Admin</h2>
                </div>

                <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <button onClick={() => { navigate('/admin'); closeMobileSidebar(); }} className="nav-item active" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.875rem 1rem', borderRadius: '0.75rem', background: '#f1f5f9', color: 'var(--primary)', border: 'none', fontWeight: 700, cursor: 'pointer', textAlign: 'left', width: '100%' }}>
                        <LayoutDashboard size={20} /> Overview
                    </button>
                    <button onClick={() => { navigate('/admin/manage-hods'); closeMobileSidebar(); }} className="nav-item" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.875rem 1rem', borderRadius: '0.75rem', background: 'transparent', color: '#64748b', border: 'none', fontWeight: 600, cursor: 'pointer', textAlign: 'left', width: '100%' }}>
                        <Users size={20} /> Manage HODs
                    </button>
                    <button onClick={() => { navigate('/admin/reports'); closeMobileSidebar(); }} className="nav-item" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.875rem 1rem', borderRadius: '0.75rem', background: 'transparent', color: '#64748b', border: 'none', fontWeight: 600, cursor: 'pointer', textAlign: 'left', width: '100%' }}>
                        <FileText size={20} /> Reports
                    </button>
                    <button onClick={() => { navigate('/admin/notifications'); closeMobileSidebar(); }} className="nav-item" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.875rem 1rem', borderRadius: '0.75rem', background: 'transparent', color: '#64748b', border: 'none', fontWeight: 600, cursor: 'pointer', textAlign: 'left', width: '100%' }}>
                        <Bell size={20} /> Notifications
                    </button>
                    <button onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.875rem 1rem', borderRadius: '0.75rem', background: 'transparent', color: '#ef4444', border: 'none', fontWeight: 600, cursor: 'pointer', textAlign: 'left', width: '100%', marginTop: 'auto' }}>
                        <LogOut size={20} /> Logout
                    </button>
                </nav>
            </aside>

            <main style={{ padding: '2.5rem' }}>
                <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2.5rem' }}>
                    <div>
                        <h1 style={{ color: '#0f172a', fontSize: '2rem', fontWeight: 800, margin: 0 }}>Admin Dashboard</h1>
                        <p style={{ color: '#64748b', margin: '0.25rem 0 0' }}>System-wide analytics overview</p>
                    </div>
                    <button onClick={() => navigate('/admin/reports')} style={{ background: 'white', border: '1px solid #e2e8f0', padding: '0.75rem 1.5rem', borderRadius: '0.75rem', fontWeight: 600, color: '#0f172a', cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>Generate Report</button>
                </header>

                {loading ? (
                    <div style={{ height: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                        <Loader2 className="spin" size={40} style={{ marginBottom: '1rem' }} />
                        <p>Loading analytics...</p>
                    </div>
                ) : error ? (
                    <div style={{ background: '#fef2f2', border: '1px solid #fee2e2', padding: '2rem', borderRadius: '1rem', textAlign: 'center', color: '#dc2626' }}>
                        <AlertCircle size={40} style={{ marginBottom: '1rem' }} />
                        <p>{error}</p>
                    </div>
                ) : stats && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                        {/* Summary Cards */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
                            <div className="stat-card" onClick={() => navigate('/admin/manage-hods')} style={{ background: 'white', padding: '1.5rem', borderRadius: '1.25rem', border: '1px solid #e2e8f0', borderTop: '4px solid #6366f1', cursor: 'pointer' }}>
                                <span style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total HODs</span>
                                <p style={{ fontSize: '2.5rem', fontWeight: 800, color: '#0f172a', margin: '0.5rem 0' }}>{stats.counts.totalHODs}</p>
                                <span style={{ background: '#f0fdf4', color: '#166534', padding: '0.25rem 0.75rem', borderRadius: '2rem', fontSize: '0.75rem', fontWeight: 600 }}>+1 this month</span>
                            </div>
                            <div className="stat-card" onClick={() => navigate('/admin/reports')} style={{ background: 'white', padding: '1.5rem', borderRadius: '1.25rem', border: '1px solid #e2e8f0', borderTop: '4px solid #10b981', cursor: 'pointer' }}>
                                <span style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Students</span>
                                <p style={{ fontSize: '2.5rem', fontWeight: 800, color: '#0f172a', margin: '0.5rem 0' }}>{stats.counts.totalStudents}</p>
                                <span style={{ background: '#f0fdf4', color: '#166534', padding: '0.25rem 0.75rem', borderRadius: '2rem', fontSize: '0.75rem', fontWeight: 600 }}>Active</span>
                            </div>
                            <div className="stat-card" onClick={() => navigate('/admin/reports')} style={{ background: 'white', padding: '1.5rem', borderRadius: '1.25rem', border: '1px solid #e2e8f0', borderTop: '4px solid #f59e0b', cursor: 'pointer' }}>
                                <span style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Active Batches</span>
                                <p style={{ fontSize: '2.5rem', fontWeight: 800, color: '#0f172a', margin: '0.5rem 0' }}>{stats.counts.totalBatches}</p>
                                <span style={{ background: '#fffbeb', color: '#92400e', padding: '0.25rem 0.75rem', borderRadius: '2rem', fontSize: '0.75rem', fontWeight: 600 }}>{stats.proposals.pending} pending</span>
                            </div>
                            <div className="stat-card" onClick={() => navigate('/admin/reports')} style={{ background: 'white', padding: '1.5rem', borderRadius: '1.25rem', border: '1px solid #e2e8f0', borderTop: '4px solid #10b981', cursor: 'pointer' }}>
                                <span style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Proposals</span>
                                <p style={{ fontSize: '2.5rem', fontWeight: 800, color: '#0f172a', margin: '0.5rem 0' }}>{stats.counts.totalProposals}</p>
                                <span style={{ background: '#f0fdf4', color: '#166534', padding: '0.25rem 0.75rem', borderRadius: '2rem', fontSize: '0.75rem', fontWeight: 600 }}>{stats.proposals.accepted} accepted</span>
                            </div>
                            <div className="stat-card" onClick={() => navigate('/admin/reports')} style={{ background: 'white', padding: '1.5rem', borderRadius: '1.25rem', border: '1px solid #e2e8f0', borderTop: '4px solid #f59e0b', cursor: 'pointer' }}>
                                <span style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Overall Progress</span>
                                <p style={{ fontSize: '2.5rem', fontWeight: 800, color: '#0f172a', margin: '0.5rem 0' }}>{stats.counts.overallProgress}%</p>
                                <span style={{ background: '#fffbeb', color: '#92400e', padding: '0.25rem 0.75rem', borderRadius: '2rem', fontSize: '0.75rem', fontWeight: 600 }}>On track</span>
                            </div>
                            <div className="stat-card" onClick={() => navigate('/admin/reports')} style={{ background: 'white', padding: '1.5rem', borderRadius: '1.25rem', border: '1px solid #e2e8f0', borderTop: '4px solid #6366f1', cursor: 'pointer' }}>
                                <span style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Tasks</span>
                                <p style={{ fontSize: '2.5rem', fontWeight: 800, color: '#0f172a', margin: '0.5rem 0' }}>{stats.counts.totalTasks}</p>
                                <span style={{ background: '#f0fdf4', color: '#166534', padding: '0.25rem 0.75rem', borderRadius: '2rem', fontSize: '0.75rem', fontWeight: 600 }}>{stats.tasks.completed} done</span>
                            </div>
                        </div>

                        {/* Charts Row */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '1.5rem' }}>
                            <div style={{ background: 'white', padding: '2rem', borderRadius: '1.25rem', border: '1px solid #e2e8f0' }}>
                                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, margin: '0 0 2rem' }}>Batch-wise progress</h3>
                                <div style={{ height: '300px' }}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={stats.batchProgress}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                            <XAxis dataKey="batchName" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                                            <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                                            <Bar dataKey="avgProgress" fill="#6366f1" radius={[6, 6, 0, 0]} barSize={40} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            <div style={{ background: 'white', padding: '2rem', borderRadius: '1.25rem', border: '1px solid #e2e8f0' }}>
                                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, margin: '0 0 2rem' }}>Work type distribution</h3>
                                <div style={{ height: '260px' }}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={stats.workTypeDistribution}
                                                innerRadius={60}
                                                outerRadius={80}
                                                paddingAngle={5}
                                                dataKey="value"
                                            >
                                                {stats.workTypeDistribution.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                                            <Legend verticalAlign="bottom" height={36} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>

                        {/* Bottom Row */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                            {/* HOD Overview */}
                            <div style={{ background: 'white', padding: '2rem', borderRadius: '1.25rem', border: '1px solid #e2e8f0' }}>
                                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, margin: '0 0 2rem' }}>HOD overview</h3>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                    {stats.hodOverview.map((hod) => (
                                        <div key={hod._id} style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                                            <div style={{ flex: 1 }}>
                                                <p style={{ margin: 0, fontWeight: 700, color: '#0f172a' }}>{hod.name}</p>
                                                <p style={{ margin: 0, fontSize: '0.875rem', color: '#64748b' }}>{hod.department} Dept · {hod.batchCount} batches</p>
                                            </div>
                                            <div style={{ width: '120px', height: '8px', background: '#f1f5f9', borderRadius: '1rem', overflow: 'hidden' }}>
                                                <div style={{ width: `${hod.overallProgress}%`, height: '100%', background: '#6366f1', borderRadius: '1rem' }} />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Recent Activity */}
                            <div style={{ background: 'white', padding: '2rem', borderRadius: '1.25rem', border: '1px solid #e2e8f0' }}>
                                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, margin: '0 0 2rem' }}>Recent system activity</h3>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                    {stats.recentActivities.map((activity, i) => (
                                        <div key={i} style={{ display: 'flex', gap: '1rem' }}>
                                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                                <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: activity.color, marginTop: '4px' }} />
                                                {i < stats.recentActivities.length - 1 && (
                                                    <div style={{ width: '2px', flex: 1, background: '#f1f5f9', margin: '4px 0' }} />
                                                )}
                                            </div>
                                            <div style={{ paddingBottom: i < stats.recentActivities.length - 1 ? '1.5rem' : 0 }}>
                                                <p style={{ margin: 0, fontSize: '0.95rem', fontWeight: 500, color: '#0f172a' }}>{activity.message}</p>
                                                <p style={{ margin: '0.25rem 0 0', fontSize: '0.8rem', color: '#94a3b8' }}>{getTimeAgo(activity.time)}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </main>

            <style>{`
                .nav-item:hover:not(.active) {
                    background: #f8fafc !important;
                    color: #0f172a !important;
                }
                .stat-card:hover {
                    transform: translateY(-4px);
                    box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1);
                    transition: all 0.3s;
                }
                .stat-card:active {
                    transform: scale(0.96);
                    box-shadow: 0 4px 12px rgba(0,0,0,0.05);
                }
                .spin { animation: spin 1s linear infinite; }
                @keyframes spin { 100% { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
};

export default AdminDashboard;
