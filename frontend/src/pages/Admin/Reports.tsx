import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    Users,
    LogOut,
    Bell,
    ClipboardList,
    BarChart3,
    TrendingUp,
    CheckCircle,
    Clock,
    XCircle,
    Loader2,
    AlertCircle,
    GraduationCap,
    FolderOpen,
    ListChecks
} from 'lucide-react';
import api from '../../services/api';

interface Stats {
    counts: {
        totalHODs: number;
        totalStudents: number;
        totalBatches: number;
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
    recentHODs: { _id: string; name: string; email: string; createdAt: string }[];
    recentBatches: { _id: string; batchName: string; createdAt: string }[];
    recentProposals: { _id: string; title: string; status: string; batchId?: { batchName?: string } }[];
}

const Reports: React.FC = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState<Stats | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const res = await api.get('/admin/stats');
            setStats(res.data);
        } catch (err: unknown) {
            const axiosErr = err as { response?: { data?: { message?: string } } };
            setError(axiosErr.response?.data?.message || 'Failed to load reports');
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('userInfo');
        navigate('/login');
    };

    const StatCard = ({ icon: Icon, label, value, color, gradient, subtitle }: {
        icon: React.ElementType; label: string; value: number;
        color: string; gradient: string; subtitle?: string;
    }) => (
        <div
            style={{
                background: '#ffffff',
                padding: '1.5rem',
                borderRadius: '1.1rem',
                border: '1px solid #e3edf8',
                boxShadow: '0 8px 20px rgba(15, 56, 109, 0.07)',
                position: 'relative',
                overflow: 'hidden',
                transition: 'transform 0.2s, box-shadow 0.2s'
            }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 28px rgba(15, 56, 109, 0.12)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 20px rgba(15, 56, 109, 0.07)'; }}
        >
            <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '4px', background: gradient }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                <div style={{ padding: '0.6rem', borderRadius: '0.7rem', background: `${color}12`, color }}>
                    <Icon size={20} />
                </div>
                <h3 style={{ color: '#5b6f87', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>{label}</h3>
            </div>
            <p style={{ fontSize: '2.25rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>{value}</p>
            {subtitle && <span style={{ color: '#64748b', fontSize: '0.85rem', marginTop: '0.25rem', display: 'block' }}>{subtitle}</span>}
        </div>
    );

    const ProgressBar = ({ label, value, total, color }: { label: string; value: number; total: number; color: string }) => {
        const pct = total > 0 ? Math.round((value / total) * 100) : 0;
        return (
            <div style={{ marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ color: '#334155', fontWeight: 600, fontSize: '0.9rem' }}>{label}</span>
                    <span style={{ color: '#64748b', fontSize: '0.85rem' }}>{value} / {total} ({pct}%)</span>
                </div>
                <div style={{ width: '100%', height: '10px', borderRadius: '5px', background: '#f1f5f9', overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', borderRadius: '5px', background: color, transition: 'width 0.8s ease' }} />
                </div>
            </div>
        );
    };

    return (
        <div
            className="dashboard-layout"
            style={{
                background: 'linear-gradient(145deg, #f6fbff 0%, #f8f9ff 55%, #f3f8ff 100%)',
                gridTemplateColumns: '280px 1fr',
                minHeight: '100vh'
            }}
        >
            {/* Sidebar */}
            <aside className="sidebar" style={{ background: 'rgba(255, 255, 255, 0.88)', borderRight: '1px solid #dbe9f6', padding: '2rem 1.25rem', display: 'flex', flexDirection: 'column', backdropFilter: 'blur(4px)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2.25rem', padding: '0 0.5rem' }}>
                    <div style={{ background: 'linear-gradient(135deg, #1f8bf0 0%, #4f46e5 100%)', color: 'white', padding: '0.55rem', borderRadius: '0.75rem', boxShadow: '0 8px 18px rgba(79, 70, 229, 0.2)' }}>
                        <LayoutDashboard size={24} />
                    </div>
                    <h2 style={{ color: '#0f172a', fontSize: '1.15rem', fontWeight: 700, margin: 0 }}>Tuna Admin Panel</h2>
                </div>

                <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <a onClick={() => navigate('/admin')} className="nav-item" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.875rem 1rem', borderRadius: '0.8rem', color: '#4b5f7a', textDecoration: 'none', fontWeight: 500, transition: 'all 0.2s', cursor: 'pointer' }}>
                        <LayoutDashboard size={20} /> Overview
                    </a>
                    <a onClick={() => navigate('/admin/manage-hods')} className="nav-item" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.875rem 1rem', borderRadius: '0.8rem', color: '#4b5f7a', textDecoration: 'none', fontWeight: 500, transition: 'all 0.2s', cursor: 'pointer' }}>
                        <Users size={20} /> Manage HODs
                    </a>
                    <a
                        className="nav-item active"
                        style={{
                            display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.9rem 1rem', borderRadius: '0.8rem',
                            background: 'linear-gradient(135deg, rgba(31, 139, 240, 0.12) 0%, rgba(79, 70, 229, 0.12) 100%)',
                            color: '#1b4f93', textDecoration: 'none', fontWeight: 600, border: '1px solid #d7e8ff', transition: 'all 0.2s', cursor: 'pointer'
                        }}
                    >
                        <ClipboardList size={20} /> Reports
                    </a>
                    <a onClick={() => navigate('/admin/notifications')} className="nav-item" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.875rem 1rem', borderRadius: '0.8rem', color: '#4b5f7a', textDecoration: 'none', fontWeight: 500, transition: 'all 0.2s', cursor: 'pointer' }}>
                        <Bell size={20} /> Notifications
                    </a>
                    <button onClick={handleLogout} className="nav-item logout" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.875rem 1rem', borderRadius: '0.8rem', color: '#dc2626', background: 'transparent', border: 'none', cursor: 'pointer', fontWeight: 500, marginTop: 'auto', transition: 'all 0.2s' }}>
                        <LogOut size={20} /> Logout
                    </button>
                </nav>
            </aside>

            {/* Main Content */}
            <main className="content" style={{ padding: '2rem 2.5rem' }}>
                <header style={{ marginBottom: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.4rem' }}>
                        <BarChart3 size={28} color="#1f8bf0" />
                        <h1 style={{ color: '#0f172a', fontSize: '1.8rem', fontWeight: 700, margin: 0 }}>Reports & Analytics</h1>
                    </div>
                    <p style={{ color: '#526581', fontSize: '1rem', margin: 0 }}>Comprehensive overview of your institution's performance</p>
                </header>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '6rem 2rem' }}>
                        <Loader2 size={48} color="#1f8bf0" style={{ animation: 'spin 1s linear infinite', marginBottom: '1.25rem' }} />
                        <p style={{ color: '#64748b', fontSize: '1.05rem', margin: 0 }}>Loading reports...</p>
                    </div>
                ) : error ? (
                    <div style={{ textAlign: 'center', padding: '4rem 2rem', background: '#ffffff', borderRadius: '1.15rem', border: '1px solid #fecaca' }}>
                        <AlertCircle size={48} color="#dc2626" style={{ marginBottom: '1rem' }} />
                        <p style={{ color: '#dc2626', fontSize: '1.05rem', margin: 0 }}>{error}</p>
                    </div>
                ) : stats && (
                    <>
                        {/* Overview Stats */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
                            <StatCard icon={Users} label="Total HODs" value={stats.counts.totalHODs} color="#4f46e5" gradient="linear-gradient(90deg, #1f8bf0, #4f46e5)" />
                            <StatCard icon={GraduationCap} label="Total Students" value={stats.counts.totalStudents} color="#0ea5e9" gradient="linear-gradient(90deg, #0ea5e9, #06b6d4)" />
                            <StatCard icon={FolderOpen} label="Active Batches" value={stats.counts.totalBatches} color="#f59e0b" gradient="linear-gradient(90deg, #f59e0b, #f97316)" />
                            <StatCard icon={ClipboardList} label="Proposals" value={stats.counts.totalProposals} color="#8b5cf6" gradient="linear-gradient(90deg, #8b5cf6, #a855f7)" />
                            <StatCard icon={ListChecks} label="Total Tasks" value={stats.counts.totalTasks} color="#10b981" gradient="linear-gradient(90deg, #10b981, #0ea5e9)" />
                        </div>

                        {/* Proposal & Task Breakdown */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                            {/* Proposals Breakdown */}
                            <div style={{ background: '#ffffff', borderRadius: '1.15rem', border: '1px solid #e3edf8', boxShadow: '0 8px 20px rgba(15, 56, 109, 0.07)', padding: '1.75rem' }}>
                                <h3 style={{ color: '#0f172a', fontSize: '1.15rem', fontWeight: 700, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <ClipboardList size={20} color="#8b5cf6" /> Proposal Status
                                </h3>
                                <ProgressBar label="Accepted" value={stats.proposals.accepted} total={stats.counts.totalProposals} color="linear-gradient(90deg, #10b981, #34d399)" />
                                <ProgressBar label="Pending" value={stats.proposals.pending} total={stats.counts.totalProposals} color="linear-gradient(90deg, #f59e0b, #fbbf24)" />
                                <ProgressBar label="Rejected" value={stats.proposals.rejected} total={stats.counts.totalProposals} color="linear-gradient(90deg, #ef4444, #f87171)" />

                                <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', borderRadius: '0.6rem', background: '#f0fdf4', color: '#059669', fontSize: '0.85rem', fontWeight: 600 }}>
                                        <CheckCircle size={14} /> {stats.proposals.accepted} Accepted
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', borderRadius: '0.6rem', background: '#fffbeb', color: '#d97706', fontSize: '0.85rem', fontWeight: 600 }}>
                                        <Clock size={14} /> {stats.proposals.pending} Pending
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', borderRadius: '0.6rem', background: '#fef2f2', color: '#dc2626', fontSize: '0.85rem', fontWeight: 600 }}>
                                        <XCircle size={14} /> {stats.proposals.rejected} Rejected
                                    </div>
                                </div>
                            </div>

                            {/* Tasks Breakdown */}
                            <div style={{ background: '#ffffff', borderRadius: '1.15rem', border: '1px solid #e3edf8', boxShadow: '0 8px 20px rgba(15, 56, 109, 0.07)', padding: '1.75rem' }}>
                                <h3 style={{ color: '#0f172a', fontSize: '1.15rem', fontWeight: 700, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <ListChecks size={20} color="#10b981" /> Task Progress
                                </h3>
                                <ProgressBar label="Completed" value={stats.tasks.completed} total={stats.counts.totalTasks} color="linear-gradient(90deg, #10b981, #34d399)" />
                                <ProgressBar label="In Progress" value={stats.tasks.inProgress} total={stats.counts.totalTasks} color="linear-gradient(90deg, #3b82f6, #60a5fa)" />
                                <ProgressBar label="Pending" value={stats.tasks.pending} total={stats.counts.totalTasks} color="linear-gradient(90deg, #94a3b8, #cbd5e1)" />

                                <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', borderRadius: '0.6rem', background: '#f0fdf4', color: '#059669', fontSize: '0.85rem', fontWeight: 600 }}>
                                        <CheckCircle size={14} /> {stats.tasks.completed} Done
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', borderRadius: '0.6rem', background: '#eff6ff', color: '#2563eb', fontSize: '0.85rem', fontWeight: 600 }}>
                                        <TrendingUp size={14} /> {stats.tasks.inProgress} Active
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', borderRadius: '0.6rem', background: '#f8fafc', color: '#64748b', fontSize: '0.85rem', fontWeight: 600 }}>
                                        <Clock size={14} /> {stats.tasks.pending} Pending
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Recent Activity Tables */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '1.5rem' }}>
                            {/* Recent HODs */}
                            <div style={{ background: '#ffffff', borderRadius: '1.15rem', border: '1px solid #e3edf8', boxShadow: '0 8px 20px rgba(15, 56, 109, 0.07)', padding: '1.75rem' }}>
                                <h3 style={{ color: '#0f172a', fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.25rem' }}>Recently Added HODs</h3>
                                {stats.recentHODs.length === 0 ? (
                                    <p style={{ color: '#94a3b8', textAlign: 'center', padding: '1.5rem 0' }}>No HODs yet</p>
                                ) : (
                                    stats.recentHODs.map((hod, i: number) => (
                                        <div key={hod._id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 0', borderBottom: i < stats.recentHODs.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                                            <div style={{ width: '36px', height: '36px', borderRadius: '0.6rem', background: `${['#4f46e5', '#0ea5e9', '#8b5cf6', '#f59e0b', '#10b981'][i % 5]}15`, color: ['#4f46e5', '#0ea5e9', '#8b5cf6', '#f59e0b', '#10b981'][i % 5], display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.9rem' }}>
                                                {hod.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <p style={{ margin: 0, fontWeight: 600, color: '#0f172a', fontSize: '0.9rem' }}>{hod.name}</p>
                                                <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.8rem' }}>{hod.email}</p>
                                            </div>
                                            <span style={{ color: '#94a3b8', fontSize: '0.75rem' }}>{new Date(hod.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                                        </div>
                                    ))
                                )}
                            </div>

                            {/* Recent Proposals */}
                            <div style={{ background: '#ffffff', borderRadius: '1.15rem', border: '1px solid #e3edf8', boxShadow: '0 8px 20px rgba(15, 56, 109, 0.07)', padding: '1.75rem' }}>
                                <h3 style={{ color: '#0f172a', fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.25rem' }}>Recent Proposals</h3>
                                {stats.recentProposals.length === 0 ? (
                                    <p style={{ color: '#94a3b8', textAlign: 'center', padding: '1.5rem 0' }}>No proposals yet</p>
                                ) : (
                                    stats.recentProposals.map((p, i: number) => (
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
                                    ))
                                )}
                            </div>
                        </div>
                    </>
                )}
            </main>

            <style>{`
                .nav-item:hover:not(.active):not(.logout) {
                    background: #eef5ff;
                    color: #193b67;
                }
                .nav-item.logout:hover {
                    background: #feeff0;
                }
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                @media (max-width: 1024px) {
                    .dashboard-layout {
                        grid-template-columns: 1fr !important;
                    }
                    .sidebar {
                        border-right: none !important;
                        border-bottom: 1px solid #dbe9f6 !important;
                    }
                    .content {
                        padding: 1.5rem !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default Reports;
