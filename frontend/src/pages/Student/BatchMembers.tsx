import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../services/api';
import { Users, Mail } from 'lucide-react';

interface Member { _id: string; name: string; email: string; }
interface Guide { _id: string; name: string; email: string; }

const BatchMembers: React.FC = () => {
    const [members, setMembers] = useState<Member[]>([]);
    const [guide, setGuide] = useState<Guide | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMembers = async () => {
            try {
                const { data } = await api.get('/student/batch-members');
                setMembers(data.members || []);
                setGuide(data.guide || null);
            } catch {
                console.error('Failed to fetch batch members');
                setMembers([]);
            } finally {
                setLoading(false);
            }
        };
        fetchMembers();
    }, []);

    return (
        <DashboardLayout role="student">
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                <div style={{ padding: '0.75rem', background: 'var(--primary-light)', borderRadius: '0.75rem', color: 'var(--primary)' }}>
                    <Users size={24} />
                </div>
                <div>
                    <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', fontWeight: 700 }}>Batch Members & Guide</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Collaborate with your team members and your assigned guide</p>
                </div>
            </div>

            {guide && (
                <div style={{ marginBottom: '2rem' }}>
                    <h3 style={{ fontSize: '1rem', color: 'var(--text-main)', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        Project Guide
                    </h3>
                    <div className="card" style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '1rem', 
                        padding: '1.25rem',
                        border: '2px solid rgba(99, 102, 241, 0.2)',
                        background: 'linear-gradient(to right, #ffffff, #f5f7ff)'
                    }}>
                        <div style={{
                            width: '56px', height: '56px', 
                            background: '#0ea5e9',
                            color: 'white',
                            borderRadius: '50%', display: 'flex', alignItems: 'center',
                            justifyContent: 'center', fontWeight: 'bold', fontSize: '1.5rem',
                            boxShadow: '0 4px 6px -1px rgba(14, 165, 233, 0.2)'
                        }}>
                            {guide.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <div style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '1.1rem' }}>{guide.name}</div>
                            <div style={{ fontSize: '0.9rem', color: 'var(--primary)', fontWeight: 600 }}>Faculty Guide</div>
                            <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.2rem' }}>
                                <Mail size={14} /> {guide.email}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <h3 style={{ fontSize: '1rem', color: 'var(--text-main)', fontWeight: 600, marginBottom: '1rem' }}>Team Members</h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
                {members.map((member) => (
                    <div key={member._id} className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.25rem' }}>
                        <div style={{
                            width: '48px', height: '48px', 
                            background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
                            color: 'white',
                            borderRadius: '50%', display: 'flex', alignItems: 'center',
                            justifyContent: 'center', fontWeight: 'bold', fontSize: '1.25rem',
                            boxShadow: '0 4px 6px -1px rgba(79, 70, 229, 0.2)'
                        }}>
                            {member.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{member.name}</div>
                            <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.2rem' }}>
                                <Mail size={14} /> {member.email}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            {members.length === 0 && !loading && (
                <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)', background: 'var(--bg-card)', borderRadius: '1rem', border: '1px solid var(--border-color)' }}>
                    No batch members found yet.
                </div>
            )}
        </DashboardLayout>
    );
};

export default BatchMembers;
