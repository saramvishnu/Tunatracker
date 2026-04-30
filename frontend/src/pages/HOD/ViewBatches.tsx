import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../services/api';
import { FolderOpen, Users, ChevronDown, ChevronUp, Loader2, AlertCircle, UserCheck } from 'lucide-react';

interface Student { _id: string; name: string; email: string; }
interface Guide { _id: string; name: string; email: string; }
interface Batch { _id: string; batchName: string; createdAt: string; students: Student[]; guide?: Guide; }

const ViewBatches: React.FC = () => {
    const [batches, setBatches] = useState<Batch[]>([]);
    const [guides, setGuides] = useState<Guide[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [expandedBatchId, setExpandedBatchId] = useState<string | null>(null);
    const [updatingGuide, setUpdatingGuide] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [batchesRes, guidesRes] = await Promise.all([
                    api.get('/hod/batches/my'),
                    api.get('/hod/guides')
                ]);
                setBatches(batchesRes.data);
                setGuides(guidesRes.data);
            } catch {
                setError('Failed to fetch data. Please try again later.');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const toggleBatch = (id: string) => {
        if (expandedBatchId === id) {
            setExpandedBatchId(null);
        } else {
            setExpandedBatchId(id);
        }
    };

    const handleAssignGuide = async (batchId: string, guideId: string) => {
        if (!guideId) return;
        setUpdatingGuide(batchId);
        try {
            const res = await api.put('/hod/assign-guide', { batchId, guideId });
            setBatches(batches.map(b => b._id === batchId ? { ...b, guide: res.data.guide } : b));
            // Re-fetch to be sure because populate might be different
            const updatedBatches = await api.get('/hod/batches/my');
            setBatches(updatedBatches.data);
        } catch (err) {
            console.error('Failed to assign guide', err);
            alert('Failed to assign guide');
        } finally {
            setUpdatingGuide(null);
        }
    };

    return (
        <DashboardLayout role="hod">
            <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                    <div style={{ padding: '0.75rem', background: 'var(--primary-light)', borderRadius: '0.75rem', color: 'var(--primary)' }}>
                        <FolderOpen size={24} />
                    </div>
                    <div>
                        <h2 style={{ fontSize: '1.5rem', color: '#0f172a', fontWeight: 700, margin: 0 }}>All Batches</h2>
                        <p style={{ color: '#64748b', fontSize: '0.95rem', margin: '0.25rem 0 0 0' }}>Manage your batches and view their student lists</p>
                    </div>
                </div>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
                        <Loader2 size={36} color="var(--primary)" style={{ animation: 'spin 1s linear infinite', marginBottom: '1rem' }} />
                        <p style={{ color: '#64748b' }}>Loading batches...</p>
                    </div>
                ) : error ? (
                    <div className="alert alert-error">
                        <AlertCircle size={20} />
                        {error}
                    </div>
                ) : batches.length === 0 ? (
                    <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
                        <FolderOpen size={48} color="#cbd5e1" style={{ marginBottom: '1rem' }} />
                        <h3 style={{ color: '#0f172a', marginBottom: '0.5rem' }}>No Batches Found</h3>
                        <p style={{ color: '#64748b' }}>You haven't created any batches yet.</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {batches.map(batch => {
                            const isExpanded = expandedBatchId === batch._id;
                            const students = batch.students || [];
                            
                            return (
                                <div key={batch._id} className="card" style={{ padding: 0, overflow: 'hidden', border: isExpanded ? '1px solid var(--primary)' : '1px solid #e2e8f0' }}>
                                    <div 
                                        onClick={() => toggleBatch(batch._id)}
                                        style={{ 
                                            display: 'flex', 
                                            justifyContent: 'space-between', 
                                            alignItems: 'center', 
                                            padding: '1.25rem 1.5rem', 
                                            cursor: 'pointer',
                                            background: isExpanded ? '#f8fafc' : 'white',
                                            transition: 'background 0.2s'
                                        }}
                                    >
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                            <div style={{ background: '#e0e7ff', padding: '0.5rem', borderRadius: '0.5rem', color: 'var(--primary)' }}>
                                                <FolderOpen size={20} />
                                            </div>
                                            <div>
                                                <h3 style={{ margin: 0, color: '#0f172a', fontSize: '1.1rem', fontWeight: 600 }}>{batch.batchName}</h3>
                                                <p style={{ margin: 0, color: '#64748b', fontSize: '0.85rem' }}>
                                                    Created {new Date(batch.createdAt).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#64748b', fontSize: '0.9rem', fontWeight: 500 }}>
                                                <UserCheck size={16} /> {batch.guide ? batch.guide.name : 'No Guide'}
                                            </span>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#64748b', fontSize: '0.9rem', fontWeight: 500 }}>
                                                <Users size={16} /> {students.length} Students
                                            </span>
                                            {isExpanded ? <ChevronUp size={20} color="#64748b" /> : <ChevronDown size={20} color="#64748b" />}
                                        </div>
                                    </div>
                                    
                                    {isExpanded && (
                                        <div style={{ padding: '0 1.5rem 1.5rem 1.5rem', borderTop: '1px solid #e2e8f0', background: '#f8fafc' }}>
                                            <div style={{ marginTop: '1.5rem' }}>
                                                <h4 style={{ fontSize: '0.9rem', color: 'var(--text-main)', marginBottom: '0.75rem', fontWeight: 600 }}>Assigned Guide</h4>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'white', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0', marginBottom: '1.5rem' }}>
                                                    <div style={{ background: 'var(--primary-light)', padding: '0.5rem', borderRadius: '0.5rem', color: 'var(--primary)' }}>
                                                        <UserCheck size={20} />
                                                    </div>
                                                    <div style={{ flex: 1 }}>
                                                        {batch.guide ? (
                                                            <>
                                                                <span style={{ display: 'block', fontWeight: 600, fontSize: '0.95rem' }}>{batch.guide.name}</span>
                                                                <span style={{ display: 'block', color: '#64748b', fontSize: '0.85rem' }}>{batch.guide.email}</span>
                                                            </>
                                                        ) : (
                                                            <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>No guide assigned yet.</span>
                                                        )}
                                                    </div>
                                                    <select 
                                                        className="form-input" 
                                                        style={{ width: 'auto', minWidth: '200px' }}
                                                        value={batch.guide?._id || ''}
                                                        onChange={(e) => handleAssignGuide(batch._id, e.target.value)}
                                                        disabled={updatingGuide === batch._id}
                                                    >
                                                        <option value="">{batch.guide ? 'Change Guide' : 'Assign Guide'}</option>
                                                        {guides.map(g => (
                                                            <option key={g._id} value={g._id}>{g.name}</option>
                                                        ))}
                                                    </select>
                                                </div>

                                                <h4 style={{ fontSize: '0.9rem', color: 'var(--text-main)', marginBottom: '0.75rem', fontWeight: 600 }}>Student List</h4>
                                                {students.length === 0 ? (
                                                    <p style={{ margin: 0, color: '#94a3b8', fontStyle: 'italic', textAlign: 'center', padding: '1rem 0' }}>
                                                        No students are currently assigned to this batch.
                                                    </p>
                                                ) : (
                                                    <div style={{ display: 'grid', gap: '0.75rem' }}>
                                                        {students.map((student: Student) => (
                                                            <div key={student._id} style={{ 
                                                                display: 'flex', 
                                                                alignItems: 'center', 
                                                                justifyContent: 'space-between',
                                                                padding: '0.75rem 1rem', 
                                                                background: 'white', 
                                                                borderRadius: '0.5rem',
                                                                border: '1px solid #e2e8f0'
                                                            }}>
                                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                                    <div style={{ 
                                                                        width: '32px', height: '32px', 
                                                                        borderRadius: '50%', background: 'linear-gradient(135deg, #10b981, #059669)',
                                                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                                        color: 'white', fontWeight: 700, fontSize: '0.85rem'
                                                                    }}>
                                                                        {student.name.charAt(0).toUpperCase()}
                                                                    </div>
                                                                    <div>
                                                                        <span style={{ display: 'block', color: '#0f172a', fontWeight: 600, fontSize: '0.95rem' }}>{student.name}</span>
                                                                        <span style={{ display: 'block', color: '#64748b', fontSize: '0.8rem' }}>{student.email}</span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
            <style>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </DashboardLayout>
    );
};

export default ViewBatches;
