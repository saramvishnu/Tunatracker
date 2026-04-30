import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    Users,
    LogOut,
    Bell,
    ClipboardList,
    UserPlus,
    Trash2,
    Mail,
    Calendar,
    Search,
    AlertCircle,
    CheckCircle2,
    Loader2
} from 'lucide-react';
import api from '../../services/api';

interface HOD {
    _id: string;
    name: string;
    email: string;
    role: string;
    createdAt: string;
}

const ManageHODs: React.FC = () => {
    const navigate = useNavigate();
    const [hods, setHods] = useState<HOD[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [deleteLoading, setDeleteLoading] = useState<string | null>(null);
    const [message, setMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        fetchHODs();
    }, []);

    const fetchHODs = async () => {
        setLoading(true);
        try {
            const res = await api.get('/admin/hods');
            setHods(res.data);
        } catch (err: unknown) {
            const axiosErr = err as { response?: { data?: { message?: string } } };
            setMessage({ type: 'error', text: axiosErr.response?.data?.message || 'Failed to fetch HODs' });
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string, name: string) => {
        if (!window.confirm(`Are you sure you want to remove HOD "${name}"? This action cannot be undone.`)) return;
        setDeleteLoading(id);
        try {
            await api.delete(`/admin/hods/${id}`);
            setHods(prev => prev.filter(h => h._id !== id));
            setMessage({ type: 'success', text: `HOD "${name}" has been removed successfully.` });
        } catch (err: unknown) {
            const axiosErr = err as { response?: { data?: { message?: string } } };
            setMessage({ type: 'error', text: axiosErr.response?.data?.message || 'Failed to delete HOD' });
        } finally {
            setDeleteLoading(null);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('userInfo');
        navigate('/login');
    };

    const filteredHODs = hods.filter(h =>
        h.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        h.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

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
            <aside
                className="sidebar"
                style={{
                    background: 'rgba(255, 255, 255, 0.88)',
                    borderRight: '1px solid #dbe9f6',
                    padding: '2rem 1.25rem',
                    display: 'flex',
                    flexDirection: 'column',
                    backdropFilter: 'blur(4px)'
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2.25rem', padding: '0 0.5rem' }}>
                    <div
                        style={{
                            background: 'linear-gradient(135deg, #1f8bf0 0%, #4f46e5 100%)',
                            color: 'white',
                            padding: '0.55rem',
                            borderRadius: '0.75rem',
                            boxShadow: '0 8px 18px rgba(79, 70, 229, 0.2)'
                        }}
                    >
                        <LayoutDashboard size={24} />
                    </div>
                    <h2 style={{ color: '#0f172a', fontSize: '1.15rem', fontWeight: 700, margin: 0 }}>Tuna Admin Panel</h2>
                </div>

                <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <a
                        onClick={() => navigate('/admin')}
                        className="nav-item"
                        style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.875rem 1rem', borderRadius: '0.8rem', color: '#4b5f7a', textDecoration: 'none', fontWeight: 500, transition: 'all 0.2s', cursor: 'pointer' }}
                    >
                        <LayoutDashboard size={20} /> Overview
                    </a>
                    <a
                        className="nav-item active"
                        style={{
                            display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.9rem 1rem', borderRadius: '0.8rem',
                            background: 'linear-gradient(135deg, rgba(31, 139, 240, 0.12) 0%, rgba(79, 70, 229, 0.12) 100%)',
                            color: '#1b4f93', textDecoration: 'none', fontWeight: 600, border: '1px solid #d7e8ff', transition: 'all 0.2s', cursor: 'pointer'
                        }}
                    >
                        <Users size={20} /> Manage HODs
                    </a>
                    <a onClick={() => navigate('/admin/reports')} className="nav-item" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.875rem 1rem', borderRadius: '0.8rem', color: '#4b5f7a', textDecoration: 'none', fontWeight: 500, transition: 'all 0.2s', cursor: 'pointer' }}>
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
                <header style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                    <div>
                        <h1 style={{ color: '#0f172a', fontSize: '1.8rem', fontWeight: 700, marginBottom: '0.4rem' }}>Manage HODs</h1>
                        <p style={{ color: '#526581', fontSize: '1rem', margin: 0 }}>
                            View, search, and manage all Head of Department accounts
                        </p>
                    </div>
                    <button
                        onClick={() => navigate('/admin/create-hod')}
                        className="btn btn-primary"
                        style={{
                            padding: '0.75rem 1.5rem',
                            borderRadius: '0.75rem',
                            fontWeight: 600,
                            background: 'linear-gradient(135deg, #1f8bf0 0%, #4f46e5 100%)',
                            border: 'none',
                            color: 'white',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            boxShadow: '0 10px 20px rgba(31, 139, 240, 0.18)',
                            fontSize: '0.95rem'
                        }}
                    >
                        <UserPlus size={18} /> Add New HOD
                    </button>
                </header>

                {/* Message Banner */}
                {message.text && (
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                            padding: '1rem 1.25rem',
                            borderRadius: '0.85rem',
                            marginBottom: '1.25rem',
                            background: message.type === 'success' ? 'rgba(16, 185, 129, 0.08)' : 'rgba(239, 68, 68, 0.08)',
                            color: message.type === 'success' ? '#059669' : '#dc2626',
                            border: `1px solid ${message.type === 'success' ? '#a7f3d0' : '#fecaca'}`,
                            fontSize: '0.95rem',
                            fontWeight: 500,
                            animation: 'fadeIn 0.3s ease'
                        }}
                    >
                        {message.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
                        {message.text}
                    </div>
                )}

                {/* Search Bar */}
                <div
                    style={{
                        background: '#ffffff',
                        borderRadius: '1rem',
                        border: '1px solid #e3edf8',
                        boxShadow: '0 4px 12px rgba(15, 56, 109, 0.04)',
                        padding: '1rem 1.25rem',
                        marginBottom: '1.25rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem'
                    }}
                >
                    <Search size={20} color="#94a3b8" />
                    <input
                        type="text"
                        placeholder="Search HODs by name or email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{
                            flex: 1,
                            border: 'none',
                            outline: 'none',
                            fontSize: '0.95rem',
                            color: '#0f172a',
                            background: 'transparent'
                        }}
                    />
                    {searchTerm && (
                        <span style={{ color: '#64748b', fontSize: '0.85rem' }}>
                            {filteredHODs.length} result{filteredHODs.length !== 1 ? 's' : ''}
                        </span>
                    )}
                </div>

                {/* HODs Table/List */}
                <div
                    style={{
                        background: '#ffffff',
                        borderRadius: '1.15rem',
                        border: '1px solid #e3edf8',
                        boxShadow: '0 8px 20px rgba(15, 56, 109, 0.07)',
                        overflow: 'hidden'
                    }}
                >
                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
                            <Loader2 size={40} color="#1f8bf0" style={{ animation: 'spin 1s linear infinite', marginBottom: '1rem' }} />
                            <p style={{ color: '#64748b', margin: 0, fontSize: '1rem' }}>Loading HODs...</p>
                        </div>
                    ) : filteredHODs.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
                            <Users size={48} color="#cbd5e1" style={{ marginBottom: '1rem' }} />
                            <p style={{ color: '#64748b', margin: 0, fontSize: '1.05rem', fontWeight: 500 }}>
                                {searchTerm ? 'No HODs match your search' : 'No HODs created yet'}
                            </p>
                            <p style={{ color: '#94a3b8', margin: '0.5rem 0 0', fontSize: '0.9rem' }}>
                                {searchTerm ? 'Try adjusting your search terms' : 'Click "Add New HOD" to create the first one'}
                            </p>
                        </div>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ background: 'linear-gradient(135deg, #f8faff 0%, #f1f5ff 100%)', borderBottom: '1px solid #e3edf8' }}>
                                    <th style={{ padding: '1rem 1.25rem', textAlign: 'left', color: '#475569', fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Name</th>
                                    <th style={{ padding: '1rem 1.25rem', textAlign: 'left', color: '#475569', fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Email</th>
                                    <th style={{ padding: '1rem 1.25rem', textAlign: 'left', color: '#475569', fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Joined</th>
                                    <th style={{ padding: '1rem 1.25rem', textAlign: 'center', color: '#475569', fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredHODs.map((hod, index) => (
                                    <tr
                                        key={hod._id}
                                        style={{
                                            borderBottom: index < filteredHODs.length - 1 ? '1px solid #f1f5f9' : 'none',
                                            transition: 'background 0.2s'
                                        }}
                                        onMouseEnter={(e) => (e.currentTarget.style.background = '#f8faff')}
                                        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                                    >
                                        <td style={{ padding: '1rem 1.25rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                <div
                                                    style={{
                                                        width: '40px',
                                                        height: '40px',
                                                        borderRadius: '0.75rem',
                                                        background: `linear-gradient(135deg, ${['#1f8bf0', '#4f46e5', '#8b5cf6', '#0ea5e9', '#06b6d4'][index % 5]}22, ${['#1f8bf0', '#4f46e5', '#8b5cf6', '#0ea5e9', '#06b6d4'][index % 5]}11)`,
                                                        color: ['#1f8bf0', '#4f46e5', '#8b5cf6', '#0ea5e9', '#06b6d4'][index % 5],
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        fontWeight: 700,
                                                        fontSize: '1rem'
                                                    }}
                                                >
                                                    {hod.name.charAt(0).toUpperCase()}
                                                </div>
                                                <span style={{ fontWeight: 600, color: '#0f172a', fontSize: '0.95rem' }}>{hod.name}</span>
                                            </div>
                                        </td>
                                        <td style={{ padding: '1rem 1.25rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#526581', fontSize: '0.9rem' }}>
                                                <Mail size={14} color="#94a3b8" />
                                                {hod.email}
                                            </div>
                                        </td>
                                        <td style={{ padding: '1rem 1.25rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748b', fontSize: '0.9rem' }}>
                                                <Calendar size={14} color="#94a3b8" />
                                                {new Date(hod.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                                            </div>
                                        </td>
                                        <td style={{ padding: '1rem 1.25rem', textAlign: 'center' }}>
                                            <button
                                                onClick={() => handleDelete(hod._id, hod.name)}
                                                disabled={deleteLoading === hod._id}
                                                style={{
                                                    padding: '0.5rem 1rem',
                                                    borderRadius: '0.6rem',
                                                    border: '1px solid #fecaca',
                                                    background: deleteLoading === hod._id ? '#fef2f2' : 'rgba(239, 68, 68, 0.06)',
                                                    color: '#dc2626',
                                                    cursor: deleteLoading === hod._id ? 'not-allowed' : 'pointer',
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '0.4rem',
                                                    fontWeight: 500,
                                                    fontSize: '0.85rem',
                                                    transition: 'all 0.2s'
                                                }}
                                            >
                                                {deleteLoading === hod._id ? (
                                                    <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />
                                                ) : (
                                                    <Trash2 size={14} />
                                                )}
                                                {deleteLoading === hod._id ? 'Removing...' : 'Remove'}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Summary Footer */}
                {!loading && hods.length > 0 && (
                    <div style={{ marginTop: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#64748b', fontSize: '0.9rem' }}>
                        <span>Total: <strong style={{ color: '#0f172a' }}>{hods.length}</strong> HOD{hods.length !== 1 ? 's' : ''} registered</span>
                    </div>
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
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(-8px); }
                    to { opacity: 1; transform: translateY(0); }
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

export default ManageHODs;
