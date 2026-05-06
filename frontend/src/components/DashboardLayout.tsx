import React, { useState, useCallback } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard, Users, UserPlus, ClipboardList,
    FileText, Send, CheckSquare, LogOut, Shield, GraduationCap, Bell, Award
} from 'lucide-react';
import FloatingAIAssistant from './FloatingAIAssistant';
import '../styles/global.css';

interface LayoutProps {
    children: React.ReactNode;
    role: 'admin' | 'hod' | 'student';
}

const DashboardLayout: React.FC<LayoutProps> = ({ children, role }) => {
    const navigate = useNavigate();
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

    const handleLogout = () => {
        localStorage.removeItem('userInfo');
        navigate('/login');
    };

    const closeMobileSidebar = useCallback(() => setMobileSidebarOpen(false), []);

    const menuItems = {
        admin: [
            { icon: <LayoutDashboard size={20} />, label: 'Overview', path: '/admin' },
            { icon: <UserPlus size={20} />, label: 'Create HOD', path: '/admin/create-hod' },
        ],
        hod: [
            { icon: <LayoutDashboard size={20} />, label: 'Dashboard', path: '/hod' },
            { icon: <UserPlus size={20} />, label: 'Create Students', path: '/hod/create-student' },
            { icon: <ClipboardList size={20} />, label: 'Create Batches', path: '/hod/create-batch' },
            { icon: <FileText size={20} />, label: 'View Proposals', path: '/hod/view-proposals' },
            { icon: <ClipboardList size={20} />, label: 'View Progress', path: '/hod/monitor-tasks' },
            { icon: <Award size={20} />, label: 'Assign Marks', path: '/hod/assign-marks' },
            { icon: <Bell size={20} />, label: 'Send Notification', path: '/hod/send-notification' },
        ],
        student: [
            { icon: <LayoutDashboard size={20} />, label: 'Dashboard', path: '/student' },
            { icon: <Send size={20} />, label: 'Submit Proposal', path: '/student/submit-proposal' },
            { icon: <Users size={20} />, label: 'Batch Members', path: '/student/batch-members' },
            { icon: <FileText size={20} />, label: 'Create Task', path: '/student/create-task' },
            { icon: <CheckSquare size={20} />, label: 'Update Progress', path: '/student/update-progress' },
        ],
    };

    const roleLabels = {
        admin: 'Tuna Admin',
        hod: 'Tuna HOD',
        student: 'Tuna Student',
    };

    const currentMenu = menuItems[role];

    return (
        <div className="dashboard-layout">
            {/* ── Mobile Header ── */}
            <div className="mobile-header">
                <button className="mobile-header-hamburger" onClick={() => setMobileSidebarOpen(true)} aria-label="Open menu">
                    ☰
                </button>
                <span className="mobile-header-title">TunaTracker</span>
                <div className="mobile-header-avatar">
                    {userInfo.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
            </div>

            {/* ── Mobile Overlay ── */}
            <div
                className={`mobile-sidebar-overlay ${mobileSidebarOpen ? 'visible' : ''}`}
                onClick={closeMobileSidebar}
            />

            <aside className={`sidebar ${mobileSidebarOpen ? 'mobile-open' : ''}`}>
                {/* Mobile close button */}
                <button className="mobile-sidebar-close" onClick={closeMobileSidebar} aria-label="Close menu">
                    ✕
                </button>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2.5rem', padding: '0 0.5rem' }}>
                    <div style={{
                        background: 'linear-gradient(to right, #6366f1, #4f46e5)',
                        color: 'white',
                        padding: '0.5rem',
                        borderRadius: '0.75rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 4px 6px -1px rgba(79, 70, 229, 0.2)'
                    }}>
                        {role === 'admin' ? <Shield size={22} /> : role === 'hod' ? <Users size={22} /> : <GraduationCap size={22} />}
                    </div>
                    <h2 style={{ color: '#0f172a', fontSize: '1.15rem', fontWeight: 700, margin: 0 }}>{roleLabels[role]}</h2>
                </div>

                <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', flex: 1 }}>
                    {currentMenu.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.path === '/admin' || item.path === '/hod' || item.path === '/student'}
                            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                            onClick={closeMobileSidebar}
                        >
                            {item.icon} {item.label}
                        </NavLink>
                    ))}

                    <button
                        onClick={handleLogout}
                        className="nav-item logout"
                    >
                        <LogOut size={20} /> Logout
                    </button>
                </nav>
            </aside>

            <main className="content">
                <header style={{
                    marginBottom: '2rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                }}>
                    <div>
                        <h1 style={{ color: '#0f172a', fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                            {role === 'admin' ? 'Admin' : role === 'hod' ? 'HOD' : 'Student'} Portal
                        </h1>
                        <p style={{ color: '#64748b', fontSize: '0.95rem' }}>
                            Welcome back, <span style={{ color: '#6366f1', fontWeight: 600 }}>{userInfo.name || 'User'}</span>
                        </p>
                    </div>
                    <div style={{
                        padding: '0.5rem 1rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        background: '#ffffff',
                        borderRadius: '0.75rem',
                        border: '1px solid #e2e8f0',
                        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
                    }}>
                        <div style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '0.6rem',
                            background: 'linear-gradient(to right, #6366f1, #4f46e5)',
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 700,
                            fontSize: '0.95rem'
                        }}>
                            {userInfo.name?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                        <span style={{ fontSize: '0.875rem', color: '#475569', fontWeight: 500 }}>{userInfo.email}</span>
                    </div>
                </header>
                {children}
            </main>
            {role === 'student' && <FloatingAIAssistant />}
        </div>
    );
};

export default DashboardLayout;
