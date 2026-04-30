import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../services/api';
import { PlusCircle, CheckCircle, AlertCircle } from 'lucide-react';

interface Member { _id: string; name: string; }

const CreateTask: React.FC = () => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        assignedStudentId: '',
        category: 'Frontend'
    });
    const [members, setMembers] = useState<Member[]>([]);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchMembers = async () => {
            try {
                const { data } = await api.get('/student/batch-members');
                setMembers(data.members || []);
            } catch {
                setMembers([{ _id: '1', name: 'John Doe' }, { _id: '2', name: 'Alice Smith' }]);
            }
        };
        fetchMembers();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            await api.post('/student/tasks', formData);
            setMessage({ type: 'success', text: 'Task created and assigned successfully!' });
            setFormData({ title: '', description: '', assignedStudentId: '', category: 'Frontend' });
        } catch (err: unknown) {
            const axiosErr = err as { response?: { data?: { message?: string } } };
            setMessage({ type: 'error', text: axiosErr.response?.data?.message || 'Failed to create task. Is your proposal accepted?' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <DashboardLayout role="student">
            <div className="card" style={{ maxWidth: '600px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                    <div style={{ padding: '0.75rem', background: 'var(--primary-light)', borderRadius: '0.75rem', color: 'var(--primary)' }}>
                        <PlusCircle size={24} />
                    </div>
                    <div>
                        <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', fontWeight: 700 }}>Create Task</h2>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Add a new task to your project</p>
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
                        <label className="form-label">Task Title</label>
                        <input
                            type="text"
                            required
                            className="form-input"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            placeholder="e.g. Design Login UI"
                        />
                    </div>

                    <div style={{ marginBottom: '1.25rem' }}>
                        <label className="form-label">Category</label>
                        <select
                            required
                            className="form-input"
                            value={formData.category}
                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        >
                            <option value="Frontend">Frontend</option>
                            <option value="Backend">Backend</option>
                            <option value="Database">Database</option>
                            <option value="UI/UX">UI/UX</option>
                            <option value="Testing">Testing</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>

                    <div style={{ marginBottom: '1.25rem' }}>
                        <label className="form-label">Description</label>
                        <textarea
                            required
                            className="form-input"
                            rows={3}
                            style={{ resize: 'vertical' }}
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            placeholder="What needs to be done?"
                        ></textarea>
                    </div>

                    <div style={{ marginBottom: '2rem' }}>
                        <label className="form-label">Assign To</label>
                        <select
                            required
                            className="form-input"
                            value={formData.assignedStudentId}
                            onChange={(e) => setFormData({ ...formData, assignedStudentId: e.target.value })}
                        >
                            <option value="" disabled>Select batch member</option>
                            {members.map(m => (
                                <option key={m._id} value={m._id}>{m.name}</option>
                            ))}
                        </select>
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                        {loading ? 'Creating...' : 'Create Task'}
                    </button>
                </form>
            </div>
        </DashboardLayout>
    );
};

export default CreateTask;
