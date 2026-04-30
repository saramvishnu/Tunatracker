import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../services/api';
import { 
    CheckSquare, CheckCircle, AlertCircle, 
    Layers, Tag, FileText, BarChart3, Send, Users, Flame
} from 'lucide-react';

interface ProgressUpdate {
    workType: string;
    tag: string;
    description: string;
    progress: number;
    date: string;
}

const UpdateProgress: React.FC = () => {
    const [formData, setFormData] = useState({
        workType: 'Frontend',
        tag: '',
        description: '',
        progress: 0
    });
    const [message, setMessage] = useState({ type: '', text: '' });
    const [loading, setLoading] = useState(false);
    const [history, setHistory] = useState<ProgressUpdate[]>([]);
    const [batchId, setBatchId] = useState('');
    const [batchName, setBatchName] = useState('');
    const [streakCount, setStreakCount] = useState(0);

    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                const { data: dashData } = await api.get('/student/dashboard');
                if (dashData.batchId) {
                    setBatchId(dashData.batchId);
                    setBatchName(dashData.batchName || '');
                    
                    const [historyRes, streakRes] = await Promise.all([
                        api.get(`/progress/${dashData.batchId}`),
                        api.get('/progress/streak/my')
                    ]);
                    
                    setHistory(historyRes.data);
                    setStreakCount(streakRes.data?.streakCount || 0);
                }
            } catch (err) {
                console.error('Failed to fetch initial data', err);
            }
        };
        fetchInitialData();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            const { data: result } = await api.post('/progress', formData);
            setMessage({ type: 'success', text: 'Progress updated successfully!' });

            setFormData({
                workType: 'Frontend',
                tag: '',
                description: '',
                progress: 0
            });
            
            // Refresh history and streak
            if (batchId) {
                const [historyRes, streakRes] = await Promise.all([
                    api.get(`/progress/${batchId}`),
                    api.get('/progress/streak/my')
                ]);
                setHistory(historyRes.data);
                setStreakCount(streakRes.data?.streakCount || 0);
            }
        } catch (err) {
            setMessage({ type: 'error', text: 'Failed to save progress update.' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <DashboardLayout role="student">
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                <div style={{ padding: '0.75rem', background: '#f0fdf4', borderRadius: '0.75rem', color: '#059669' }}>
                    <CheckSquare size={24} />
                </div>
                <div>
                    <h2 style={{ fontSize: '1.25rem', color: '#0f172a', fontWeight: 700 }}>Update Progress</h2>
                    <p style={{ color: '#64748b', fontSize: '0.875rem' }}>Log your development activities</p>
                </div>
            </div>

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
                )}
            </div>

            {message.text && (
                <div style={{
                    padding: '1rem',
                    borderRadius: '0.75rem',
                    marginBottom: '2rem',
                    background: message.type === 'success' ? '#f0fdf4' : '#fef2f2',
                    color: message.type === 'success' ? '#166534' : '#991b1b',
                    border: `1px solid ${message.type === 'success' ? '#bbf7d0' : '#fecaca'}`,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    fontSize: '0.875rem',
                    fontWeight: 500
                }}>
                    {message.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                    {message.text}
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '2rem' }}>
                {/* Form Side */}
                <div className="card">
                    <form onSubmit={handleSubmit}>
                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 600, color: '#475569', fontSize: '0.9rem' }}>
                                <Layers size={16} /> Work Type
                            </label>
                            <select 
                                className="form-input" 
                                value={formData.workType}
                                onChange={(e) => setFormData({...formData, workType: e.target.value})}
                                required
                            >
                                <option value="Frontend">Frontend</option>
                                <option value="Backend">Backend</option>
                                <option value="Database">Database</option>
                                <option value="Testing">Testing</option>
                            </select>
                        </div>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 600, color: '#475569', fontSize: '0.9rem' }}>
                                <Tag size={16} /> Subtype / Tag
                            </label>
                            <input 
                                type="text"
                                className="form-input"
                                placeholder="e.g., API Integration, UI Redesign"
                                value={formData.tag}
                                onChange={(e) => setFormData({...formData, tag: e.target.value})}
                                required
                            />
                        </div>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 600, color: '#475569', fontSize: '0.9rem' }}>
                                <FileText size={16} /> Description
                            </label>
                            <textarea 
                                className="form-input"
                                rows={4}
                                placeholder="What did you work on?"
                                value={formData.description}
                                onChange={(e) => setFormData({...formData, description: e.target.value})}
                                required
                            />
                        </div>

                        <div style={{ marginBottom: '2rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, color: '#475569', fontSize: '0.9rem' }}>
                                    <BarChart3 size={16} /> Progress %
                                </label>
                                <span style={{ fontWeight: 700, color: '#6366f1' }}>{formData.progress}%</span>
                            </div>
                            <input 
                                type="range"
                                min="0"
                                max="100"
                                className="form-range"
                                style={{ width: '100%', height: '6px', accentColor: '#6366f1' }}
                                value={formData.progress}
                                onChange={(e) => setFormData({...formData, progress: parseInt(e.target.value)})}
                            />
                        </div>

                        <button 
                            type="submit" 
                            className="btn btn-primary" 
                            style={{ width: '100%', padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                            disabled={loading}
                        >
                            <Send size={18} />
                            {loading ? 'Updating...' : 'Post Update'}
                        </button>
                    </form>
                </div>

                {/* History Side */}
                <div>
                    <h3 style={{ fontSize: '1.1rem', color: '#0f172a', fontWeight: 700, marginBottom: '1.25rem' }}>Recent Updates</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {history.length > 0 ? (
                            history.slice(0, 5).map((item, idx) => (
                                <div key={idx} className="card" style={{ padding: '1rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                            <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', fontWeight: 800, padding: '2px 8px', borderRadius: '4px', background: '#eef2ff', color: '#6366f1' }}>
                                                {item.workType}
                                            </span>
                                            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b' }}>{item.tag}</span>
                                        </div>
                                        <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{new Date(item.date).toLocaleDateString()}</span>
                                    </div>
                                    <p style={{ fontSize: '0.875rem', color: '#475569', margin: '0.5rem 0' }}>{item.description}</p>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <div style={{ flex: 1, height: '4px', background: '#f1f5f9', borderRadius: '2px', overflow: 'hidden' }}>
                                            <div style={{ width: `${item.progress}%`, height: '100%', background: '#6366f1' }}></div>
                                        </div>
                                        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#6366f1' }}>{item.progress}%</span>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
                                <FileText size={48} style={{ margin: '0 auto 1rem', opacity: 0.2 }} />
                                <p>No progress updates yet</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default UpdateProgress;
