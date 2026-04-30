import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../services/api';
import { FileText, Check, X, Eye, XCircle } from 'lucide-react';

interface Proposal {
    _id: string;
    title: string;
    description: string;
    status: string;
    batchId?: { batchName?: string };
}

const ViewProposals: React.FC = () => {
    const [proposals, setProposals] = useState<Proposal[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedProposal, setSelectedProposal] = useState<Proposal | null>(null);

    useEffect(() => {
        const fetchProposals = async () => {
            try {
                const { data } = await api.get('/hod/proposals');
                setProposals(data);
            } catch {
                console.error('Failed to fetch proposals');
                // Fallback for demo
                setProposals([
                    { _id: '1', title: 'Smart Irrigation System Using IoT', description: 'This project aims to optimize water usage in agriculture through an automated irrigation system based on soil moisture and weather forecasting. It utilizes various sensors to monitor the soil conditions in real-time and actuate water pumps only when necessary. The core objective is to reduce agricultural water waste by 30% while maintaining or improving crop yield.', status: 'pending', batchId: { batchName: '2024-CS-A' } },
                    { _id: '2', title: 'Task Tracker Collaboration Tool', description: 'A web-based application for teams to manage tasks, track progress, and communicate efficiently in a centralized dashboard. The application will support creating projects, assigning tasks, leaving comments, and generating progress reports.', status: 'accepted', batchId: { batchName: '2024-CS-B' } }
                ]);
            } finally {
                setLoading(false);
            }
        };
        fetchProposals();
    }, []);

    const handleStatusUpdate = async (id: string, status: 'accepted' | 'rejected') => {
        try {
            await api.patch(`/hod/proposals/${id}`, { status });
            setProposals(proposals.map(p => p._id === id ? { ...p, status } : p));
            if (selectedProposal && selectedProposal._id === id) {
                setSelectedProposal({ ...selectedProposal, status });
            }
        } catch {
            alert('Failed to update status');
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'accepted': return <span className="badge badge-success">ACCEPTED</span>;
            case 'rejected': return <span className="badge badge-danger">REJECTED</span>;
            default: return <span className="badge badge-warning">PENDING</span>;
        }
    };

    return (
        <DashboardLayout role="hod">
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                <div style={{ padding: '0.75rem', background: 'var(--primary-light)', borderRadius: '0.75rem', color: 'var(--primary)' }}>
                    <FileText size={24} />
                </div>
                <div>
                    <h2 style={{ fontSize: '1.25rem', color: '#0f172a', fontWeight: 700 }}>Project Proposals</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Review and approve student research topics</p>
                </div>
            </div>

            <div className="card" style={{ overflowX: 'auto', padding: 0 }}>
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Project Title</th>
                            <th>Batch</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {proposals.map((p) => (
                            <tr key={p._id} onClick={() => setSelectedProposal(p)} style={{ cursor: 'pointer' }} className="hover-row">
                                <td>
                                    <div style={{ fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.25rem' }}>{p.title}</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                        {p.description.length > 60 ? p.description.substring(0, 60) + '...' : p.description}
                                    </div>
                                </td>
                                <td>
                                    <span style={{ fontWeight: 500, color: 'var(--text-secondary)' }}>
                                        {p.batchId?.batchName}
                                    </span>
                                </td>
                                <td>
                                    {getStatusBadge(p.status)}
                                </td>
                                <td>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button 
                                            onClick={(e) => { e.stopPropagation(); setSelectedProposal(p); }}
                                            className="btn" 
                                            style={{ padding: '0.4rem 0.6rem', background: 'var(--border-light)', color: 'var(--text-secondary)' }}
                                            title="View Details"
                                        >
                                            <Eye size={16} /> <span style={{ fontSize: '0.75rem', marginLeft: '0.25rem' }}>View</span>
                                        </button>
                                        
                                        {p.status === 'pending' && (
                                            <>
                                                <button 
                                                    onClick={(e) => { e.stopPropagation(); handleStatusUpdate(p._id, 'accepted'); }} 
                                                    className="btn" 
                                                    style={{ padding: '0.4rem', color: '#059669', background: '#f0fdf4', border: '1px solid #bbf7d0' }}
                                                    title="Accept Proposal"
                                                >
                                                    <Check size={16} />
                                                </button>
                                                <button 
                                                    onClick={(e) => { e.stopPropagation(); handleStatusUpdate(p._id, 'rejected'); }} 
                                                    className="btn" 
                                                    style={{ padding: '0.4rem', color: '#dc2626', background: '#fef2f2', border: '1px solid #fecaca' }}
                                                    title="Reject Proposal"
                                                >
                                                    <X size={16} />
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {proposals.length === 0 && !loading && (
                            <tr>
                                <td colSpan={4} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                                    No project proposals found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Proposal Details Modal */}
            {selectedProposal && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(15, 23, 42, 0.4)',
                    backdropFilter: 'blur(4px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    padding: '1rem'
                }}>
                    <div className="card" style={{ 
                        width: '100%', 
                        maxWidth: '700px', 
                        maxHeight: '90vh', 
                        overflowY: 'auto',
                        position: 'relative' 
                    }}>
                        <button 
                            onClick={() => setSelectedProposal(null)}
                            style={{
                                position: 'absolute',
                                top: '1.5rem',
                                right: '1.5rem',
                                background: 'transparent',
                                border: 'none',
                                color: 'var(--text-muted)',
                                cursor: 'pointer'
                            }}
                        >
                            <XCircle size={24} />
                        </button>

                        <div style={{ marginBottom: '1.5rem', paddingRight: '2rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                                {getStatusBadge(selectedProposal.status)}
                                <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                                    Batch: <strong style={{ color: 'var(--text-main)' }}>{selectedProposal.batchId?.batchName}</strong>
                                </span>
                            </div>
                            <h2 style={{ fontSize: '1.5rem', color: '#0f172a', fontWeight: 700, lineHeight: 1.3 }}>
                                {selectedProposal.title}
                            </h2>
                        </div>

                        <div style={{ 
                            background: '#f8fafc', 
                            padding: '1.5rem', 
                            borderRadius: '0.75rem',
                            border: '1px solid #e2e8f0',
                            marginBottom: '2rem'
                        }}>
                            <h3 style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
                                Project Description & Objectives
                            </h3>
                            <p style={{ color: 'var(--text-main)', fontSize: '0.95rem', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                                {selectedProposal.description}
                            </p>
                        </div>

                        {selectedProposal.status === 'pending' && (
                            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
                                <button 
                                    onClick={() => handleStatusUpdate(selectedProposal._id, 'rejected')} 
                                    className="btn" 
                                    style={{ color: '#dc2626', background: '#fef2f2', border: '1px solid #fecaca', fontWeight: 600, padding: '0.75rem 1.5rem' }}
                                >
                                    Reject Proposal
                                </button>
                                <button 
                                    onClick={() => handleStatusUpdate(selectedProposal._id, 'accepted')} 
                                    className="btn btn-primary" 
                                    style={{ fontWeight: 600, padding: '0.75rem 1.5rem' }}
                                >
                                    Accept Proposal
                                </button>
                            </div>
                        )}
                        {selectedProposal.status !== 'pending' && (
                            <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
                                <button 
                                    onClick={() => setSelectedProposal(null)} 
                                    className="btn" 
                                    style={{ background: 'var(--border-light)', color: 'var(--text-secondary)', fontWeight: 600 }}
                                >
                                    Close Window
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
            <style>{`
                .hover-row:hover { background-color: #f8fafc; transition: background-color 0.2s ease; }
            `}</style>
        </DashboardLayout>
    );
};

export default ViewProposals;
