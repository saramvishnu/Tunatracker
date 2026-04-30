import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../services/api';
import { Send, CheckCircle, AlertCircle } from 'lucide-react';

interface Batch { _id: string; batchName: string; }
interface Student { _id: string; name: string; email: string; }

const SendNotification: React.FC = () => {
    const [formData, setFormData] = useState({
        title: '',
        message: '',
        targetType: 'all',
        targetId: ''
    });
    const [batches, setBatches] = useState<Batch[]>([]);
    const [students, setStudents] = useState<Student[]>([]);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchBatchesAndStudents = async () => {
            try {
                const resBatches = await api.get('/hod/batches/my');
                setBatches(resBatches.data);
                
                // Fetch students for the specific student dropdown
                const resStudents = await api.get('/hod/students/all');
                setStudents(resStudents.data);
            } catch {
                console.error('Failed to fetch data');
            }
        };
        fetchBatchesAndStudents();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            await api.post('/notifications/send', formData);
            setMessage({ type: 'success', text: 'Notification sent successfully!' });
            setFormData({ title: '', message: '', targetType: 'all', targetId: '' });
        } catch (err: unknown) {
            const axiosErr = err as { response?: { data?: { message?: string } } };
            setMessage({ type: 'error', text: axiosErr.response?.data?.message || 'Failed to send notification.' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <DashboardLayout role="hod">
            <div className="card" style={{ maxWidth: '600px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                    <div style={{ padding: '0.75rem', background: 'var(--primary-light)', borderRadius: '0.75rem', color: 'var(--primary)' }}>
                        <Send size={24} />
                    </div>
                    <div>
                        <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', fontWeight: 700 }}>Send Notification</h2>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Broadcast messages to students</p>
                    </div>
                </div>

                {message.text && (
                    <div className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-error'}`}>
                        {message.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                        {message.text}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '1.25rem' }}>
                        <label className="form-label">Title</label>
                        <input
                            type="text"
                            required
                            className="form-input"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            placeholder="Notification Title"
                        />
                    </div>

                    <div style={{ marginBottom: '1.25rem' }}>
                        <label className="form-label">Message</label>
                        <textarea
                            required
                            className="form-input"
                            rows={4}
                            value={formData.message}
                            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                            placeholder="Type your message here..."
                        />
                    </div>

                    <div style={{ marginBottom: '1.25rem' }}>
                        <label className="form-label">Target Audience</label>
                        <select
                            className="form-input"
                            value={formData.targetType}
                            onChange={(e) => setFormData({ ...formData, targetType: e.target.value, targetId: '' })}
                        >
                            <option value="all">All Students</option>
                            <option value="batch">Specific Batch</option>
                            <option value="student">Specific Student</option>
                        </select>
                    </div>

                    {formData.targetType === 'batch' && (
                        <div style={{ marginBottom: '1.25rem' }}>
                            <label className="form-label">Select Batch</label>
                            <select
                                required
                                className="form-input"
                                value={formData.targetId}
                                onChange={(e) => setFormData({ ...formData, targetId: e.target.value })}
                            >
                                <option value="" disabled>Select a batch</option>
                                {batches.map(b => (
                                    <option key={b._id} value={b._id}>{b.batchName}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    {formData.targetType === 'student' && (
                        <div style={{ marginBottom: '1.25rem' }}>
                            <label className="form-label">Select Student</label>
                            <select
                                required
                                className="form-input"
                                value={formData.targetId}
                                onChange={(e) => setFormData({ ...formData, targetId: e.target.value })}
                            >
                                <option value="" disabled>Select a student</option>
                                {students.map(s => (
                                    <option key={s._id} value={s._id}>{s.name} ({s.email})</option>
                                ))}
                            </select>
                        </div>
                    )}

                    <button type="submit" className="btn btn-primary" style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }} disabled={loading}>
                        {loading ? 'Sending...' : <><Send size={18} /> Send Notification</>}
                    </button>
                </form>
            </div>
        </DashboardLayout>
    );
};

export default SendNotification;
