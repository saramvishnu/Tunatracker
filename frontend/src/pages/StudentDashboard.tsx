import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import api from '../services/api';
import { AlertCircle, Bell, Users, Flame, UserCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Notification { _id: string; title: string; message: string; isRead: boolean; createdAt: string; }
interface Task { _id: string; title: string; category?: string; status: string; progressPercentage: number; }
interface DashboardData {
    proposal: { title: string; description: string; status: string } | null;
    totalProgress: number;
    myPendingTasks: Task[];
    batchId?: string | null;
    batchName?: string | null;
    guide?: { name: string; email: string } | null;
}

const StudentDashboard: React.FC = () => {
    const [data, setData] = useState<DashboardData | null>(null);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);
    const [updatingTask, setUpdatingTask] = useState<Task | null>(null);
    const [newProgress, setNewProgress] = useState(0);
    const [progressStatus, setProgressStatus] = useState('pending');
    const [updateComment, setUpdateComment] = useState('');
    const [isUpdating, setIsUpdating] = useState(false);
    const [streakCount, setStreakCount] = useState(0);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [dashRes, notifRes, streakRes] = await Promise.all([
                    api.get('/student/dashboard').catch(() => ({ data: null })),
                    api.get('/notifications/my').catch(() => ({ data: [] })),
                    api.get('/progress/streak/my').catch(() => ({ data: { streakCount: 0 } }))
                ]);
                
                if (dashRes.data) {
                    setData(dashRes.data);
                } else {
                    setData({
                        proposal: null,
                        totalProgress: 0,
                        myPendingTasks: [],
                        batchId: null,
                        batchName: null
                    });
                }
                
                setNotifications(notifRes.data || []);
                setStreakCount(streakRes.data?.streakCount || 0);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
        

    }, [data?.batchId]);

    const handleReadNotification = async (id: string, isRead: boolean) => {
        if (isRead) return;
        try {
            await api.put(`/notifications/read/${id}`);
            setNotifications(notifications.map(n => n._id === id ? { ...n, isRead: true } : n));
        } catch {
            console.error('Failed to mark notification as read');
        }
    };



    const handleUpdateProgress = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!updatingTask) return;
        setIsUpdating(true);
        try {
            await api.patch('/student/tasks/progress', {
                taskId: updatingTask._id,
                progressPercentage: newProgress,
                status: progressStatus,
                lastProgressUpdate: updateComment
            });
            
            // Refresh dashboard data
            const dashRes = await api.get('/student/dashboard');
            setData(dashRes.data);
            setUpdatingTask(null);
            setUpdateComment('');
        } catch {
            alert('Failed to update progress');
        } finally {
            setIsUpdating(false);
        }
    };

    if (loading) {
        return (
            <DashboardLayout role="student">
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Loading dashboard...</div>
            </DashboardLayout>
        );
    }

    const { proposal, totalProgress, myPendingTasks, batchName, guide } = data || {};

    return (
        <DashboardLayout role="student">

            {streakCount > 0 && (
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.85rem 1.25rem',
                    marginBottom: '1.5rem',
                    background: 'linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%)',
                    borderRadius: '0.75rem',
                    border: '1px solid #fed7aa',
                    boxShadow: '0 1px 3px rgba(234, 88, 12, 0.08)'
                }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #fb923c, #ea580c)',
                        flexShrink: 0
                    }}>
                        <Flame size={18} color="#fff" />
                    </div>
                    <div>
                        <span style={{ fontWeight: 700, color: '#9a3412', fontSize: '0.95rem' }}>
                            You've updated for {streakCount} day{streakCount !== 1 ? 's' : ''} in a row 🔥
                        </span>
                        <span style={{ display: 'block', fontSize: '0.75rem', color: '#c2410c', marginTop: '2px' }}>
                            Keep the momentum going!
                        </span>
                    </div>
                </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                {batchName && (
                    <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                        <div style={{ 
                            display: 'inline-flex', 
                            alignItems: 'center', 
                            gap: '0.5rem', 
                            padding: '0.4rem 0.8rem', 
                            background: 'var(--primary-light)', 
                            color: 'var(--primary)', 
                            borderRadius: '2rem',
                            fontSize: '0.85rem',
                            fontWeight: 600,
                            border: '1px solid rgba(99, 102, 241, 0.1)'
                        }}>
                            <Users size={14} />
                            <span>Batch: {batchName}</span>
                        </div>
                        {guide && (
                            <div style={{ 
                                display: 'inline-flex', 
                                alignItems: 'center', 
                                gap: '0.5rem', 
                                padding: '0.4rem 0.8rem', 
                                background: '#f0f9ff', 
                                color: '#0369a1', 
                                borderRadius: '2rem',
                                fontSize: '0.85rem',
                                fontWeight: 600,
                                border: '1px solid rgba(14, 165, 233, 0.1)'
                            }}>
                                <UserCheck size={14} />
                                <span>Guide: {guide.name}</span>
                            </div>
                        )}
                    </div>
                )}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 3fr) minmax(0, 1fr)', gap: '1.5rem' }}>
                <div className="card">
                    <h2 style={{ marginBottom: '1.25rem', color: '#0f172a', fontSize: '1.15rem', fontWeight: 700 }}>Project Status</h2>
                    
                    {!proposal ? (
                        <div style={{
                            padding: '2rem',
                            background: '#f8fafc',
                            borderRadius: '0.75rem',
                            border: '1px dashed #cbd5e1',
                            textAlign: 'center',
                            color: '#64748b'
                        }}>
                            <AlertCircle size={32} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
                            <p>No project proposal submitted yet.</p>
                            <Link to="/student/submit-proposal" style={{ color: 'var(--primary)', marginTop: '0.5rem', display: 'inline-block', fontWeight: 600 }}>Submit a Proposal</Link>
                        </div>
                    ) : (
                        <div style={{
                            padding: '1.5rem',
                            background: '#f8fafc',
                            borderRadius: '0.75rem',
                            border: `1px solid ${proposal.status === 'accepted' ? '#bbf7d0' : proposal.status === 'rejected' ? '#fecaca' : '#fef08a'}`
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem', gap: '1rem' }}>
                                <div>
                                    <span style={{ fontWeight: 700, color: '#0f172a', fontSize: '1.1rem', display: 'block', marginBottom: '0.25rem' }}>{proposal.title}</span>
                                    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', display: 'block', maxWidth: '600px' }}>
                                        {proposal.description.length > 100 ? proposal.description.substring(0, 100) + '...' : proposal.description}
                                    </span>
                                </div>
                                <span className={`badge ${proposal.status === 'accepted' ? 'badge-success' : proposal.status === 'rejected' ? 'badge-danger' : 'badge-warning'}`}>
                                    {proposal.status.toUpperCase()}
                                </span>
                            </div>
                            
                            {proposal.status === 'accepted' && (
                                <>
                                    <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '0.5rem', marginTop: '1.5rem', fontWeight: 600 }}>Overall Batch Progress</p>
                                    <div style={{ height: '10px', background: '#e2e8f0', borderRadius: '5px', overflow: 'hidden', marginBottom: '0.5rem' }}>
                                        <div style={{ 
                                            width: `${totalProgress}%`, 
                                            height: '100%', 
                                            background: 'linear-gradient(to right, #6366f1, #4f46e5)', 
                                            borderRadius: '5px',
                                            transition: 'width 0.5s ease'
                                        }}></div>
                                    </div>
                                    <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>{totalProgress}% Complete</span>
                                </>
                            )}
                            {proposal.status === 'rejected' && (
                                <p style={{ color: '#dc2626', fontSize: '0.875rem', marginTop: '1rem', fontWeight: 500 }}>
                                    Your project proposal was rejected. Please discuss with your HOD and submit a new proposal.
                                </p>
                            )}
                            {proposal.status === 'pending' && (
                                <p style={{ color: '#d97706', fontSize: '0.875rem', marginTop: '1rem', fontWeight: 500 }}>
                                    Your proposal is pending review by the HOD.
                                </p>
                            )}
                        </div>
                    )}
                </div>

                <div className="card">
                    <h3 style={{ fontSize: '1rem', marginBottom: '1.25rem', color: '#0f172a', fontWeight: 700 }}>My Work Progress</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {myPendingTasks && myPendingTasks.length > 0 ? (
                            myPendingTasks.map((task: Task) => (
                                <div key={task._id} style={{
                                    fontSize: '0.875rem',
                                    padding: '0.75rem',
                                    borderLeft: '3px solid #6366f1',
                                    background: '#f8fafc',
                                    borderRadius: '0 0.5rem 0.5rem 0',
                                    color: '#475569',
                                    fontWeight: 500,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '0.5rem'
                                }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                            <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>{task.category || 'Other'} Domain</span>
                                            <span>{task.title}</span>
                                        </div>
                                        <span style={{ fontSize: '0.7rem', color: 'var(--primary)', fontWeight: 700 }}>{task.progressPercentage}%</span>
                                    </div>
                                    <button 
                                        onClick={() => {
                                            setUpdatingTask(task);
                                            setNewProgress(task.progressPercentage);
                                            setProgressStatus(task.status);
                                        }}
                                        style={{
                                            fontSize: '0.75rem',
                                            padding: '0.25rem 0.5rem',
                                            background: '#fff',
                                            border: '1px solid #e2e8f0',
                                            borderRadius: '0.25rem',
                                            cursor: 'pointer',
                                            color: 'var(--primary)',
                                            fontWeight: 600,
                                            alignSelf: 'flex-start'
                                        }}
                                    >
                                        Update Progress
                                    </button>
                                </div>
                            ))
                        ) : (
                            <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-light)', fontSize: '0.875rem', background: '#f8fafc', borderRadius: '0.5rem' }}>
                                No pending tasks.
                            </div>
                        )}
                    </div>
                </div>

                <div className="card" style={{ gridColumn: '1 / -1' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                        <h3 style={{ fontSize: '1.15rem', color: '#0f172a', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Bell size={20} color="var(--primary)" /> Notifications
                        </h3>
                        {notifications.filter(n => !n.isRead).length > 0 && (
                            <span className="badge" style={{ background: '#fef3c7', color: '#d97706', border: '1px solid #fde68a' }}>
                                {notifications.filter(n => !n.isRead).length} Unread
                            </span>
                        )}
                    </div>
                    
                    {notifications.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {notifications.map(notif => (
                                <div 
                                    key={notif._id}
                                    onClick={() => handleReadNotification(notif._id, notif.isRead)}
                                    style={{
                                        padding: '1rem',
                                        borderRadius: '0.5rem',
                                        background: notif.isRead ? '#f8fafc' : '#eff6ff',
                                        border: `1px solid ${notif.isRead ? '#e2e8f0' : '#bfdbfe'}`,
                                        cursor: notif.isRead ? 'default' : 'pointer',
                                        transition: 'all 0.2s',
                                        position: 'relative'
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <div style={{ flex: 1 }}>
                                            {!notif.isRead && (
                                                <div style={{ position: 'absolute', top: '1.25rem', right: '1.5rem' }}>
                                                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#3b82f6', display: 'block' }}></span>
                                                </div>
                                            )}
                                            <h4 style={{ margin: '0 0 0.5rem 0', color: '#0f172a', fontSize: '1rem', fontWeight: notif.isRead ? 600 : 700 }}>
                                                {notif.title}
                                            </h4>
                                            <p style={{ margin: 0, color: '#475569', fontSize: '0.875rem' }}>
                                                {notif.message}
                                            </p>
                                            <small style={{ display: 'block', marginTop: '0.5rem', color: '#94a3b8', fontSize: '0.75rem' }}>
                                                {new Date(notif.createdAt).toLocaleString()}
                                            </small>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8', background: '#f8fafc', borderRadius: '0.5rem' }}>
                            No notifications yet.
                        </div>
                    )}
                </div>
            </div>

            {/* Update Progress Modal */}
            {updatingTask && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    backdropFilter: 'blur(4px)'
                }}>
                    <div className="card" style={{ width: '100%', maxWidth: '450px', margin: '1rem', padding: '2rem' }}>
                        <h2 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: 700 }}>Update Task Progress</h2>
                        <form onSubmit={handleUpdateProgress}>
                            <div style={{ marginBottom: '1.25rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.9rem' }}>Task: {updatingTask.title}</label>
                            </div>
                            
                            <div style={{ marginBottom: '1.25rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.9rem' }}>Progress Percentage ({newProgress}%)</label>
                                <input 
                                    type="range" 
                                    min="0" 
                                    max="100" 
                                    value={newProgress}
                                    onChange={(e) => setNewProgress(parseInt(e.target.value))}
                                    style={{ width: '100%', cursor: 'pointer' }}
                                />
                            </div>

                            <div style={{ marginBottom: '1.25rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.9rem' }}>Status</label>
                                <select 
                                    value={progressStatus}
                                    onChange={(e) => setProgressStatus(e.target.value)}
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0' }}
                                >
                                    <option value="pending">Pending</option>
                                    <option value="in-progress">In Progress</option>
                                    <option value="completed">Completed</option>
                                </select>
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.9rem' }}>What have you done?</label>
                                <textarea 
                                    value={updateComment}
                                    onChange={(e) => setUpdateComment(e.target.value)}
                                    required
                                    placeholder="Briefly describe your progress..."
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0', minHeight: '100px', resize: 'vertical' }}
                                />
                            </div>

                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button 
                                    type="button" 
                                    onClick={() => setUpdatingTask(null)}
                                    className="btn"
                                    style={{ flex: 1, padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0', background: 'white' }}
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit" 
                                    disabled={isUpdating}
                                    className="btn btn-primary"
                                    style={{ flex: 1, padding: '0.75rem', borderRadius: '0.5rem', background: 'var(--primary)', color: 'white', border: 'none', fontWeight: 600 }}
                                >
                                    {isUpdating ? 'Saving...' : 'Update Progress'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
};

export default StudentDashboard;
