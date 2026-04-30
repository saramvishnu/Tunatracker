import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    Users,
    LogOut,
    Bell,
    ClipboardList,
    UserPlus,
    FileCheck,
    FolderPlus,
    AlertCircle,
    Loader2,
    CheckCircle2,
    Clock,
    Inbox
} from 'lucide-react';
import api from '../../services/api';

interface Notification {
    id: string;
    type: 'hod_added' | 'batch_created' | 'proposal_submitted' | 'info';
    title: string;
    description: string;
    time: string;
    read: boolean;
    icon: React.ElementType;
    color: string;
    bg: string;
}

const Notifications: React.FC = () => {
    const navigate = useNavigate();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'unread'>('all');

    useEffect(() => {
        generateNotifications();
    }, []);

    const generateNotifications = async () => {
        try {
            const res = await api.get('/admin/stats');
            const stats = res.data;
            const notifs: Notification[] = [];

            // Generate notifications from recent HODs
            stats.recentHODs.forEach((hod: { _id: string; name: string; email: string; createdAt: string }, i: number) => {
                notifs.push({
                    id: `hod-${hod._id}`,
                    type: 'hod_added',
                    title: 'New HOD Added',
                    description: `${hod.name} (${hod.email}) has been added as a Head of Department`,
                    time: hod.createdAt,
                    read: i > 1,
                    icon: UserPlus,
                    color: '#4f46e5',
                    bg: 'rgba(79, 70, 229, 0.08)'
                });
            });

            // Generate notifications from recent batches
            stats.recentBatches.forEach((batch: { _id: string; batchName: string; createdAt: string; createdByHod?: { name: string } }, i: number) => {
                notifs.push({
                    id: `batch-${batch._id}`,
                    type: 'batch_created',
                    title: 'New Batch Created',
                    description: `Batch "${batch.batchName}" was created${batch.createdByHod ? ` by ${batch.createdByHod.name}` : ''}`,
                    time: batch.createdAt,
                    read: i > 0,
                    icon: FolderPlus,
                    color: '#f59e0b',
                    bg: 'rgba(245, 158, 11, 0.08)'
                });
            });

            // Generate notifications from recent proposals
            stats.recentProposals.forEach((prop: { _id: string; title: string; status: string; batchId?: { batchName?: string }; createdAt: string }, i: number) => {
                notifs.push({
                    id: `prop-${prop._id}`,
                    type: 'proposal_submitted',
                    title: `Proposal ${prop.status === 'pending' ? 'Submitted' : prop.status === 'accepted' ? 'Accepted' : 'Rejected'}`,
                    description: `"${prop.title}" for batch ${prop.batchId?.batchName || 'Unknown'} is ${prop.status}`,
                    time: prop.createdAt,
                    read: i > 1,
                    icon: FileCheck,
                    color: prop.status === 'accepted' ? '#10b981' : prop.status === 'rejected' ? '#ef4444' : '#f59e0b',
                    bg: prop.status === 'accepted' ? 'rgba(16, 185, 129, 0.08)' : prop.status === 'rejected' ? 'rgba(239, 68, 68, 0.08)' : 'rgba(245, 158, 11, 0.08)'
                });
            });

            // Sort by time (newest first)
            notifs.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());

            // If there are no notifications at all, add a welcome notification
            if (notifs.length === 0) {
                notifs.push({
                    id: 'welcome',
                    type: 'info',
                    title: 'Welcome to TunaTracker',
                    description: 'You will receive notifications here when HODs are added, batches are created, and proposals are submitted.',
                    time: new Date().toISOString(),
                    read: false,
                    icon: Bell,
                    color: '#1f8bf0',
                    bg: 'rgba(31, 139, 240, 0.08)'
                });
            }

            setNotifications(notifs);
        } catch {
            // Even on error, show a placeholder
            setNotifications([{
                id: 'error',
                type: 'info',
                title: 'Could not load notifications',
                description: 'There was an issue loading your notifications. Please try again later.',
                time: new Date().toISOString(),
                read: false,
                icon: AlertCircle,
                color: '#ef4444',
                bg: 'rgba(239, 68, 68, 0.08)'
            }]);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('userInfo');
        navigate('/login');
    };

    const markAsRead = (id: string) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    };

    const markAllAsRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    };



    const timeAgo = (dateStr: string) => {
        const diff = Date.now() - new Date(dateStr).getTime();
        const minutes = Math.floor(diff / 60000);
        if (minutes < 1) return 'Just now';
        if (minutes < 60) return `${minutes}m ago`;
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours}h ago`;
        const days = Math.floor(hours / 24);
        if (days < 7) return `${days}d ago`;
        return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    const unreadCount = notifications.filter(n => !n.read).length;
    const displayedNotifications = filter === 'unread' ? notifications.filter(n => !n.read) : notifications;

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
                    <a onClick={() => navigate('/admin/reports')} className="nav-item" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.875rem 1rem', borderRadius: '0.8rem', color: '#4b5f7a', textDecoration: 'none', fontWeight: 500, transition: 'all 0.2s', cursor: 'pointer' }}>
                        <ClipboardList size={20} /> Reports
                    </a>
                    <a
                        className="nav-item active"
                        style={{
                            display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.9rem 1rem', borderRadius: '0.8rem',
                            background: 'linear-gradient(135deg, rgba(31, 139, 240, 0.12) 0%, rgba(79, 70, 229, 0.12) 100%)',
                            color: '#1b4f93', textDecoration: 'none', fontWeight: 600, border: '1px solid #d7e8ff', transition: 'all 0.2s', cursor: 'pointer'
                        }}
                    >
                        <Bell size={20} /> Notifications
                        {unreadCount > 0 && (
                            <span style={{
                                marginLeft: 'auto',
                                background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                                color: 'white',
                                fontSize: '0.7rem',
                                fontWeight: 700,
                                padding: '0.15rem 0.5rem',
                                borderRadius: '9999px',
                                minWidth: '20px',
                                textAlign: 'center'
                            }}>
                                {unreadCount}
                            </span>
                        )}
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
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.4rem' }}>
                            <Bell size={28} color="#1f8bf0" />
                            <h1 style={{ color: '#0f172a', fontSize: '1.8rem', fontWeight: 700, margin: 0 }}>Notifications</h1>
                            {unreadCount > 0 && (
                                <span style={{
                                    background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                                    color: 'white',
                                    fontSize: '0.8rem',
                                    fontWeight: 700,
                                    padding: '0.25rem 0.7rem',
                                    borderRadius: '9999px'
                                }}>
                                    {unreadCount} new
                                </span>
                            )}
                        </div>
                        <p style={{ color: '#526581', fontSize: '1rem', margin: 0 }}>Stay updated with the latest activities</p>
                    </div>
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                        {/* Filter Tabs */}
                        <div style={{ display: 'flex', background: '#f1f5f9', borderRadius: '0.6rem', padding: '0.25rem' }}>
                            <button
                                onClick={() => setFilter('all')}
                                style={{
                                    padding: '0.5rem 1rem',
                                    borderRadius: '0.5rem',
                                    border: 'none',
                                    cursor: 'pointer',
                                    fontSize: '0.85rem',
                                    fontWeight: 600,
                                    background: filter === 'all' ? '#ffffff' : 'transparent',
                                    color: filter === 'all' ? '#0f172a' : '#64748b',
                                    boxShadow: filter === 'all' ? '0 2px 6px rgba(0,0,0,0.08)' : 'none',
                                    transition: 'all 0.2s'
                                }}
                            >
                                All
                            </button>
                            <button
                                onClick={() => setFilter('unread')}
                                style={{
                                    padding: '0.5rem 1rem',
                                    borderRadius: '0.5rem',
                                    border: 'none',
                                    cursor: 'pointer',
                                    fontSize: '0.85rem',
                                    fontWeight: 600,
                                    background: filter === 'unread' ? '#ffffff' : 'transparent',
                                    color: filter === 'unread' ? '#0f172a' : '#64748b',
                                    boxShadow: filter === 'unread' ? '0 2px 6px rgba(0,0,0,0.08)' : 'none',
                                    transition: 'all 0.2s'
                                }}
                            >
                                Unread
                            </button>
                        </div>
                        {unreadCount > 0 && (
                            <button
                                onClick={markAllAsRead}
                                style={{
                                    padding: '0.5rem 1rem',
                                    borderRadius: '0.6rem',
                                    border: '1px solid #e3edf8',
                                    background: '#ffffff',
                                    color: '#1f8bf0',
                                    cursor: 'pointer',
                                    fontWeight: 600,
                                    fontSize: '0.85rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.4rem',
                                    transition: 'all 0.2s'
                                }}
                            >
                                <CheckCircle2 size={14} /> Mark all read
                            </button>
                        )}
                    </div>
                </header>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '6rem 2rem' }}>
                        <Loader2 size={48} color="#1f8bf0" style={{ animation: 'spin 1s linear infinite', marginBottom: '1.25rem' }} />
                        <p style={{ color: '#64748b', fontSize: '1.05rem', margin: 0 }}>Loading notifications...</p>
                    </div>
                ) : displayedNotifications.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '5rem 2rem', background: '#ffffff', borderRadius: '1.15rem', border: '1px solid #e3edf8', boxShadow: '0 8px 20px rgba(15, 56, 109, 0.07)' }}>
                        <Inbox size={56} color="#cbd5e1" style={{ marginBottom: '1rem' }} />
                        <p style={{ color: '#475569', fontSize: '1.1rem', fontWeight: 600, margin: '0 0 0.5rem 0' }}>
                            {filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}
                        </p>
                        <p style={{ color: '#94a3b8', fontSize: '0.95rem', margin: 0 }}>
                            {filter === 'unread' ? 'All caught up! Switch to "All" to see previous notifications.' : 'Notifications will appear here when there is activity.'}
                        </p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {displayedNotifications.map((notif) => {
                            const Icon = notif.icon;
                            return (
                                <div
                                    key={notif.id}
                                    onClick={() => markAsRead(notif.id)}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'flex-start',
                                        gap: '1rem',
                                        padding: '1.25rem 1.5rem',
                                        borderRadius: '1rem',
                                        background: notif.read ? '#ffffff' : '#fafcff',
                                        border: `1px solid ${notif.read ? '#e3edf8' : '#d4e4f7'}`,
                                        boxShadow: notif.read ? '0 2px 8px rgba(15, 56, 109, 0.04)' : '0 4px 16px rgba(15, 56, 109, 0.08)',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s',
                                        position: 'relative'
                                    }}
                                    onMouseEnter={(e) => { e.currentTarget.style.boxShadow = '0 6px 20px rgba(15, 56, 109, 0.1)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                                    onMouseLeave={(e) => { e.currentTarget.style.boxShadow = notif.read ? '0 2px 8px rgba(15, 56, 109, 0.04)' : '0 4px 16px rgba(15, 56, 109, 0.08)'; e.currentTarget.style.transform = 'translateY(0)'; }}
                                >
                                    {/* Unread indicator */}
                                    {!notif.read && (
                                        <div style={{
                                            position: 'absolute',
                                            top: '1.4rem',
                                            left: '0.5rem',
                                            width: '8px',
                                            height: '8px',
                                            borderRadius: '50%',
                                            background: 'linear-gradient(135deg, #1f8bf0, #4f46e5)'
                                        }} />
                                    )}
                                    <div style={{
                                        padding: '0.6rem',
                                        borderRadius: '0.75rem',
                                        background: notif.bg,
                                        color: notif.color,
                                        flexShrink: 0
                                    }}>
                                        <Icon size={20} />
                                    </div>
                                        <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                                                    <h4 style={{ margin: 0, color: '#0f172a', fontSize: '0.95rem', fontWeight: notif.read ? 500 : 700 }}>{notif.title}</h4>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#94a3b8', fontSize: '0.8rem', flexShrink: 0, marginRight: '1rem' }}>
                                                        <Clock size={12} />
                                                        {timeAgo(notif.time)}
                                                    </div>
                                                </div>
                                                <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem', lineHeight: 1.5 }}>{notif.description}</p>
                                            </div>
                                        </div>
                                </div>
                            );
                        })}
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

export default Notifications;
