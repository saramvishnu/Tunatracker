import React, { useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../services/api';
import { Send, CheckCircle, AlertCircle } from 'lucide-react';

const SubmitProposal: React.FC = () => {
    const [formData, setFormData] = useState({ title: '', description: '' });
    const [message, setMessage] = useState({ type: '', text: '' });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            await api.post('/student/proposals', formData);
            setMessage({ type: 'success', text: 'Proposal submitted successfully for review!' });
            setFormData({ title: '', description: '' });
        } catch (err: unknown) {
            const axiosErr = err as { response?: { data?: { message?: string } } };
            setMessage({ type: 'error', text: axiosErr.response?.data?.message || 'Failed to submit proposal.' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <DashboardLayout role="student">
            <div className="card" style={{ maxWidth: '800px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                    <div style={{ padding: '0.75rem', background: 'var(--primary-light)', borderRadius: '0.75rem', color: 'var(--primary)' }}>
                        <Send size={24} />
                    </div>
                    <div>
                        <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', fontWeight: 700 }}>Submit Project Proposal</h2>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Propose your project topic for HOD approval</p>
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
                        <label className="form-label">Project Title</label>
                        <input
                            type="text"
                            required
                            className="form-input"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            placeholder="Enter a descriptive title"
                        />
                    </div>

                    <div style={{ marginBottom: '2rem' }}>
                        <label className="form-label">Description & Objectives</label>
                        <textarea
                            required
                            className="form-input"
                            rows={6}
                            style={{ resize: 'vertical' }}
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            placeholder="Explain what the project is about and its core goals..."
                        ></textarea>
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%', gap: '0.75rem' }} disabled={loading}>
                        <Send size={18} /> {loading ? 'Submitting...' : 'Submit Proposal'}
                    </button>
                </form>
            </div>
        </DashboardLayout>
    );
};

export default SubmitProposal;
