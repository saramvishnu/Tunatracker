import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../services/api';
import { ClipboardList, CheckCircle, AlertCircle } from 'lucide-react';

interface Guide {
    _id: string;
    name: string;
    email: string;
}

const CreateBatch: React.FC = () => {
    const [batchName, setBatchName] = useState('');
    const [selectedGuideId, setSelectedGuideId] = useState('');
    const [guides, setGuides] = useState<Guide[]>([]);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchGuides = async () => {
            try {
                const res = await api.get('/hod/guides');
                setGuides(res.data);
            } catch (err) {
                console.error('Failed to fetch guides', err);
            }
        };
        fetchGuides();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            await api.post('/hod/batches', {
                batchName,
                guideId: selectedGuideId || undefined
            });
            setMessage({ type: 'success', text: 'Batch created successfully!' });
            setBatchName('');
            setSelectedGuideId('');
        } catch (err: unknown) {
            const axiosErr = err as { response?: { data?: { message?: string } } };
            setMessage({ type: 'error', text: axiosErr.response?.data?.message || 'Failed to create batch.' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <DashboardLayout role="hod">
            <div className="card" style={{ maxWidth: '600px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                    <div style={{ padding: '0.75rem', background: 'var(--primary-light)', borderRadius: '0.75rem', color: 'var(--primary)' }}>
                        <ClipboardList size={24} />
                    </div>
                    <div>
                        <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', fontWeight: 700 }}>Create New Batch</h2>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Set up a new student group for tracking</p>
                    </div>
                </div>

                {message.text && (
                    <div className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-error'}`}>
                        {message.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                        {message.text}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label className="form-label">Batch Name</label>
                        <input
                            type="text"
                            required
                            className="form-input"
                            value={batchName}
                            onChange={(e) => setBatchName(e.target.value)}
                            placeholder="e.g. 2024-CS-C"
                        />
                    </div>

                    <div style={{ marginBottom: '2rem' }}>
                        <label className="form-label">Assign Guide</label>
                        <select
                            className="form-input"
                            value={selectedGuideId}
                            onChange={(e) => setSelectedGuideId(e.target.value)}
                        >
                            <option value="">Select a Guide</option>
                            {guides.map((guide) => (
                                <option key={guide._id} value={guide._id}>
                                    {guide.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                        {loading ? 'Creating...' : 'Create Batch'}
                    </button>
                </form>
            </div>
        </DashboardLayout>
    );
};

export default CreateBatch;
