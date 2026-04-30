import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../services/api';
import { UserPlus, CheckCircle, AlertCircle } from 'lucide-react';

interface Batch { _id: string; batchName: string; }
interface Guide { _id: string; name: string; }

const CreateStudent: React.FC = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        batchId: '',
        guideId: ''
    });
    const [batches, setBatches] = useState<Batch[]>([]);
    const [guides, setGuides] = useState<Guide[]>([]);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                const [batchRes, guideRes] = await Promise.all([
                    api.get('/hod/batches/my'),
                    api.get('/hod/guides')
                ]);
                setBatches(batchRes.data);
                setGuides(guideRes.data);
            } catch {
                console.error('Failed to fetch initial data');
            }
        };
        fetchInitialData();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            await api.post('/hod/students', formData);
            setMessage({ type: 'success', text: 'Student created successfully!' });
            setFormData({ name: '', email: '', password: '', batchId: '', guideId: '' });
        } catch (err: unknown) {
            const axiosErr = err as { response?: { data?: { message?: string } } };
            setMessage({ type: 'error', text: axiosErr.response?.data?.message || 'Failed to create student.' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <DashboardLayout role="hod">
            <div className="card" style={{ maxWidth: '600px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                    <div style={{ padding: '0.75rem', background: 'var(--primary-light)', borderRadius: '0.75rem', color: 'var(--primary)' }}>
                        <UserPlus size={24} />
                    </div>
                    <div>
                        <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', fontWeight: 700 }}>Create Student</h2>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Register a new student and assign to a batch</p>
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
                        <label className="form-label">Name</label>
                        <input
                            type="text"
                            required
                            className="form-input"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            placeholder="Student Name"
                        />
                    </div>

                    <div style={{ marginBottom: '1.25rem' }}>
                        <label className="form-label">Email</label>
                        <input
                            type="email"
                            required
                            className="form-input"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            placeholder="student@example.com"
                        />
                    </div>

                    <div style={{ marginBottom: '1.25rem' }}>
                        <label className="form-label">Password</label>
                        <input
                            type="password"
                            required
                            className="form-input"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            placeholder="••••••••"
                        />
                    </div>

                    <div style={{ marginBottom: '1.25rem' }}>
                        <label className="form-label">Assign Batch</label>
                        <select
                            required
                            className="form-input"
                            value={formData.batchId}
                            onChange={(e) => setFormData({ ...formData, batchId: e.target.value })}
                        >
                            <option value="" disabled>Select a batch</option>
                            {batches.map(b => (
                                <option key={b._id} value={b._id}>{b.batchName}</option>
                            ))}
                        </select>
                    </div>

                    <div style={{ marginBottom: '2rem' }}>
                        <label className="form-label">Assign Guide (To Batch)</label>
                        <select
                            className="form-input"
                            value={formData.guideId}
                            onChange={(e) => setFormData({ ...formData, guideId: e.target.value })}
                        >
                            <option value="">Select a guide</option>
                            {guides.map(g => (
                                <option key={g._id} value={g._id}>{g.name}</option>
                            ))}
                        </select>
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                        {loading ? 'Registering...' : 'Register Student'}
                    </button>
                </form>
            </div>
        </DashboardLayout>
    );
};

export default CreateStudent;
