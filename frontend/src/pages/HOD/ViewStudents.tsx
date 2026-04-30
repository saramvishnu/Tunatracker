import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../services/api';
import { Users, Loader2, AlertCircle, Bookmark } from 'lucide-react';

interface Student { _id: string; name: string; email: string; batchId?: { batchName?: string }; }

const ViewStudents: React.FC = () => {
    const [students, setStudents] = useState<Student[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchStudents = async () => {
            try {
                const res = await api.get('/hod/students/all');
                setStudents(res.data);
            } catch {
                setError('Failed to fetch students. Please try again later.');
            } finally {
                setLoading(false);
            }
        };
        fetchStudents();
    }, []);

    return (
        <DashboardLayout role="hod">
            <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                    <div style={{ padding: '0.75rem', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '0.75rem', color: '#10b981' }}>
                        <Users size={24} />
                    </div>
                    <div>
                        <h2 style={{ fontSize: '1.5rem', color: '#0f172a', fontWeight: 700, margin: 0 }}>All Students</h2>
                        <p style={{ color: '#64748b', fontSize: '0.95rem', margin: '0.25rem 0 0 0' }}>View all students across your department's batches</p>
                    </div>
                </div>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
                        <Loader2 size={36} color="var(--primary)" style={{ animation: 'spin 1s linear infinite', marginBottom: '1rem' }} />
                        <p style={{ color: '#64748b' }}>Loading students...</p>
                    </div>
                ) : error ? (
                    <div className="alert alert-error">
                        <AlertCircle size={20} />
                        {error}
                    </div>
                ) : students.length === 0 ? (
                    <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
                        <Users size={48} color="#cbd5e1" style={{ marginBottom: '1rem' }} />
                        <h3 style={{ color: '#0f172a', marginBottom: '0.5rem' }}>No Students Found</h3>
                        <p style={{ color: '#64748b' }}>No students have been assigned to your batches yet.</p>
                    </div>
                ) : (
                    <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            {students.map((student, i) => (
                                <div key={student._id} style={{ 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    justifyContent: 'space-between',
                                    padding: '1.25rem 1.5rem', 
                                    background: 'white',
                                    borderBottom: i < students.length - 1 ? '1px solid #e2e8f0' : 'none'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        <div style={{ 
                                            width: '40px', height: '40px', 
                                            borderRadius: '50%', background: 'linear-gradient(135deg, #10b981, #059669)',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            color: 'white', fontWeight: 700, fontSize: '1.1rem'
                                        }}>
                                            {student.name ? student.name.charAt(0).toUpperCase() : '?'}
                                        </div>
                                        <div>
                                            <span style={{ display: 'block', color: '#0f172a', fontWeight: 600, fontSize: '1.05rem' }}>{student.name}</span>
                                            <span style={{ display: 'block', color: '#64748b', fontSize: '0.85rem' }}>{student.email}</span>
                                        </div>
                                    </div>
                                    {student.batchId ? (
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#f8fafc', padding: '0.5rem 0.75rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0' }}>
                                            <Bookmark size={14} color="#6366f1" />
                                            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#475569' }}>
                                                {student.batchId.batchName || 'Unknown Batch'}
                                            </span>
                                        </div>
                                    ) : (
                                        <span style={{ fontSize: '0.85rem', color: '#94a3b8', fontStyle: 'italic' }}>Unassigned</span>
                                    )}
                                </div>
                            ))}
                        </div>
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

export default ViewStudents;
