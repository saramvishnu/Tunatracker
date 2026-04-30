import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../services/api';
import { Award, Loader2, AlertCircle, CheckCircle, ChevronDown } from 'lucide-react';

interface Student { _id: string; name: string; email: string; }
interface Batch { _id: string; batchName: string; students: Student[]; }
interface MarkEntry {
    _id?: string;
    studentId: string | { _id: string; name: string; email: string };
    review: string;
    marks: number;
    remarks: string;
}

const REVIEWS = [
    { key: 'review1', label: 'Review 1' },
    { key: 'review2', label: 'Review 2' },
    { key: 'review3', label: 'Review 3' },
];

const AssignMarks: React.FC = () => {
    const [batches, setBatches] = useState<Batch[]>([]);
    const [selectedBatchId, setSelectedBatchId] = useState('');
    const [selectedReview, setSelectedReview] = useState('review1');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState({ type: '', text: '' });

    // marks form: { [studentId]: { marks: number, remarks: string } }
    const [marksForm, setMarksForm] = useState<Record<string, { marks: number; remarks: string }>>({});

    // existing marks for display
    const [existingMarks, setExistingMarks] = useState<MarkEntry[]>([]);
    const [loadingMarks, setLoadingMarks] = useState(false);

    useEffect(() => {
        const fetchBatches = async () => {
            try {
                const res = await api.get('/hod/batches/my');
                setBatches(res.data);
            } catch {
                setError('Failed to load batches.');
            } finally {
                setLoading(false);
            }
        };
        fetchBatches();
    }, []);

    const selectedBatch = batches.find(b => b._id === selectedBatchId);

    // fetch existing marks when batch changes
    useEffect(() => {
        if (!selectedBatchId) {
            setExistingMarks([]);
            return;
        }
        const fetchMarks = async () => {
            setLoadingMarks(true);
            try {
                const res = await api.get(`/hod/marks/${selectedBatchId}`);
                setExistingMarks(res.data);
            } catch {
                setExistingMarks([]);
            } finally {
                setLoadingMarks(false);
            }
        };
        fetchMarks();
    }, [selectedBatchId]);

    // pre-fill form when batch or review changes
    useEffect(() => {
        if (!selectedBatch) { setMarksForm({}); return; }

        const form: Record<string, { marks: number; remarks: string }> = {};
        selectedBatch.students.forEach(s => {
            const existing = existingMarks.find(m => {
                const sid = typeof m.studentId === 'string' ? m.studentId : m.studentId._id;
                return sid === s._id && m.review === selectedReview;
            });
            form[s._id] = {
                marks: existing ? existing.marks : 0,
                remarks: existing ? existing.remarks : ''
            };
        });
        setMarksForm(form);
    }, [selectedBatchId, selectedReview, existingMarks, selectedBatch]);

    const handleMarksChange = (studentId: string, value: number) => {
        setMarksForm(prev => ({
            ...prev,
            [studentId]: { ...prev[studentId], marks: Math.min(100, Math.max(0, value)) }
        }));
    };

    const handleRemarksChange = (studentId: string, value: string) => {
        setMarksForm(prev => ({
            ...prev,
            [studentId]: { ...prev[studentId], remarks: value }
        }));
    };

    const handleSubmit = async () => {
        if (!selectedBatchId || !selectedBatch) return;
        setSaving(true);
        setMessage({ type: '', text: '' });

        const marksArray = Object.entries(marksForm).map(([studentId, data]) => ({
            studentId,
            review: selectedReview,
            marks: data.marks,
            remarks: data.remarks
        }));

        try {
            await api.post('/hod/marks', { batchId: selectedBatchId, marks: marksArray });
            setMessage({ type: 'success', text: `${REVIEWS.find(r => r.key === selectedReview)?.label} marks saved successfully!` });
            // refresh existing marks
            const res = await api.get(`/hod/marks/${selectedBatchId}`);
            setExistingMarks(res.data);
        } catch (err: unknown) {
            const axiosErr = err as { response?: { data?: { message?: string } } };
            setMessage({ type: 'error', text: axiosErr.response?.data?.message || 'Failed to save marks.' });
        } finally {
            setSaving(false);
        }
    };

    // group existing marks by student for the summary table
    const getMarksSummary = () => {
        if (!selectedBatch) return [];
        return selectedBatch.students.map(s => {
            const studentMarks: Record<string, { marks: number; remarks: string }> = {};
            REVIEWS.forEach(r => {
                const entry = existingMarks.find(m => {
                    const sid = typeof m.studentId === 'string' ? m.studentId : m.studentId._id;
                    return sid === s._id && m.review === r.key;
                });
                studentMarks[r.key] = entry ? { marks: entry.marks, remarks: entry.remarks } : { marks: -1, remarks: '' };
            });
            return { student: s, marks: studentMarks };
        });
    };

    return (
        <DashboardLayout role="hod">
            <div style={{ maxWidth: '900px', margin: '0 auto' }}>
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                    <div style={{ padding: '0.75rem', background: 'linear-gradient(135deg, #fef3c7, #fde68a)', borderRadius: '0.75rem', color: '#d97706' }}>
                        <Award size={24} />
                    </div>
                    <div>
                        <h2 style={{ fontSize: '1.5rem', color: '#0f172a', fontWeight: 700, margin: 0 }}>Assign Review Marks</h2>
                        <p style={{ color: '#64748b', fontSize: '0.95rem', margin: '0.25rem 0 0 0' }}>Assign marks to students for each review stage</p>
                    </div>
                </div>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '4rem' }}>
                        <Loader2 size={36} color="var(--primary)" style={{ animation: 'spin 1s linear infinite' }} />
                        <p style={{ color: '#64748b', marginTop: '1rem' }}>Loading batches...</p>
                    </div>
                ) : error ? (
                    <div style={{ textAlign: 'center', padding: '2rem', color: '#dc2626', background: '#fef2f2', borderRadius: '0.75rem', border: '1px solid #fecaca' }}>
                        <AlertCircle size={24} style={{ marginBottom: '0.5rem' }} />
                        <p>{error}</p>
                    </div>
                ) : (
                    <>
                        {/* Batch + Review Selectors */}
                        <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600, color: '#0f172a' }}>Select Batch</label>
                                    <div style={{ position: 'relative' }}>
                                        <select
                                            value={selectedBatchId}
                                            onChange={e => setSelectedBatchId(e.target.value)}
                                            style={{
                                                width: '100%', padding: '0.75rem 1rem', borderRadius: '0.75rem',
                                                border: '1px solid #e2e8f0', outline: 'none', fontSize: '0.9rem',
                                                appearance: 'none', background: 'white', cursor: 'pointer'
                                            }}
                                        >
                                            <option value="">-- Choose a batch --</option>
                                            {batches.map(b => (
                                                <option key={b._id} value={b._id}>{b.batchName} ({b.students.length} students)</option>
                                            ))}
                                        </select>
                                        <ChevronDown size={16} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', pointerEvents: 'none' }} />
                                    </div>
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600, color: '#0f172a' }}>Review Stage</label>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        {REVIEWS.map(r => (
                                            <button
                                                key={r.key}
                                                onClick={() => setSelectedReview(r.key)}
                                                style={{
                                                    flex: 1, padding: '0.7rem 0.5rem', borderRadius: '0.65rem',
                                                    border: selectedReview === r.key ? '2px solid #6366f1' : '1px solid #e2e8f0',
                                                    background: selectedReview === r.key ? 'rgba(99, 102, 241, 0.08)' : 'white',
                                                    color: selectedReview === r.key ? '#6366f1' : '#64748b',
                                                    fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer',
                                                    transition: 'all 0.2s'
                                                }}
                                            >
                                                {r.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Message */}
                        {message.text && (
                            <div style={{
                                marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem',
                                padding: '1rem', borderRadius: '0.75rem',
                                background: message.type === 'success' ? '#f0fdf4' : '#fef2f2',
                                color: message.type === 'success' ? '#16a34a' : '#dc2626',
                                border: `1px solid ${message.type === 'success' ? '#bbf7d0' : '#fecaca'}`
                            }}>
                                {message.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                                <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{message.text}</span>
                            </div>
                        )}

                        {/* Marks Entry Form */}
                        {selectedBatch && selectedBatch.students.length > 0 && (
                            <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                                <h3 style={{ margin: '0 0 1.25rem 0', fontSize: '1.05rem', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <Award size={18} color="#d97706" />
                                    {REVIEWS.find(r => r.key === selectedReview)?.label} — {selectedBatch.batchName}
                                </h3>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                    {/* Table Header */}
                                    <div style={{
                                        display: 'grid', gridTemplateColumns: '2fr 1fr 2fr', gap: '0.75rem',
                                        padding: '0.75rem 1rem', background: '#f8fafc', borderRadius: '0.5rem',
                                        fontSize: '0.8rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.03em'
                                    }}>
                                        <span>Student</span>
                                        <span>Marks (0-100)</span>
                                        <span>Remarks</span>
                                    </div>

                                    {selectedBatch.students.map(student => (
                                        <div key={student._id} style={{
                                            display: 'grid', gridTemplateColumns: '2fr 1fr 2fr', gap: '0.75rem',
                                            padding: '0.75rem 1rem', background: '#fff', borderRadius: '0.75rem',
                                            border: '1px solid #f1f5f9', alignItems: 'center'
                                        }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                                                <div style={{
                                                    width: '34px', height: '34px', borderRadius: '50%',
                                                    background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                    color: 'white', fontWeight: 700, fontSize: '0.85rem', flexShrink: 0
                                                }}>
                                                    {student.name.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <p style={{ margin: 0, fontWeight: 600, fontSize: '0.9rem', color: '#0f172a' }}>{student.name}</p>
                                                    <p style={{ margin: 0, fontSize: '0.75rem', color: '#94a3b8' }}>{student.email}</p>
                                                </div>
                                            </div>
                                            <input
                                                type="number"
                                                min={0}
                                                max={100}
                                                value={marksForm[student._id]?.marks ?? 0}
                                                onChange={e => handleMarksChange(student._id, parseInt(e.target.value) || 0)}
                                                style={{
                                                    width: '100%', padding: '0.6rem 0.75rem', borderRadius: '0.6rem',
                                                    border: '1px solid #e2e8f0', outline: 'none', fontSize: '0.9rem',
                                                    textAlign: 'center', fontWeight: 600
                                                }}
                                            />
                                            <input
                                                type="text"
                                                value={marksForm[student._id]?.remarks ?? ''}
                                                onChange={e => handleRemarksChange(student._id, e.target.value)}
                                                placeholder="Optional remarks"
                                                style={{
                                                    width: '100%', padding: '0.6rem 0.75rem', borderRadius: '0.6rem',
                                                    border: '1px solid #e2e8f0', outline: 'none', fontSize: '0.85rem'
                                                }}
                                            />
                                        </div>
                                    ))}
                                </div>

                                <button
                                    onClick={handleSubmit}
                                    disabled={saving}
                                    style={{
                                        marginTop: '1.25rem', width: '100%', padding: '0.875rem',
                                        borderRadius: '0.75rem', border: 'none', fontWeight: 600,
                                        fontSize: '0.95rem', cursor: saving ? 'not-allowed' : 'pointer',
                                        background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
                                        color: 'white', transition: 'opacity 0.2s',
                                        opacity: saving ? 0.7 : 1
                                    }}
                                >
                                    {saving ? 'Saving...' : `Save ${REVIEWS.find(r => r.key === selectedReview)?.label} Marks`}
                                </button>
                            </div>
                        )}

                        {selectedBatch && selectedBatch.students.length === 0 && (
                            <div className="card" style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
                                <p style={{ fontWeight: 600 }}>No students in this batch.</p>
                            </div>
                        )}

                        {/* Marks Summary Table */}
                        {selectedBatch && existingMarks.length > 0 && !loadingMarks && (
                            <div className="card" style={{ padding: '1.5rem' }}>
                                <h3 style={{ margin: '0 0 1.25rem 0', fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>
                                    Marks Summary — {selectedBatch.batchName}
                                </h3>
                                <div style={{ overflowX: 'auto' }}>
                                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                                        <thead>
                                            <tr style={{ background: '#f8fafc' }}>
                                                <th style={{ padding: '0.75rem 1rem', textAlign: 'left', fontWeight: 700, color: '#475569', borderBottom: '2px solid #e2e8f0' }}>Student</th>
                                                {REVIEWS.map(r => (
                                                    <th key={r.key} style={{ padding: '0.75rem 1rem', textAlign: 'center', fontWeight: 700, color: '#475569', borderBottom: '2px solid #e2e8f0' }}>{r.label}</th>
                                                ))}
                                                <th style={{ padding: '0.75rem 1rem', textAlign: 'center', fontWeight: 700, color: '#475569', borderBottom: '2px solid #e2e8f0' }}>Total</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {getMarksSummary().map(({ student, marks }) => {
                                                const total = REVIEWS.reduce((sum, r) => {
                                                    const m = marks[r.key];
                                                    return sum + (m && m.marks >= 0 ? m.marks : 0);
                                                }, 0);
                                                const count = REVIEWS.filter(r => marks[r.key] && marks[r.key].marks >= 0).length;
                                                return (
                                                    <tr key={student._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                                        <td style={{ padding: '0.75rem 1rem', fontWeight: 600, color: '#0f172a' }}>{student.name}</td>
                                                        {REVIEWS.map(r => {
                                                            const m = marks[r.key];
                                                            const val = m && m.marks >= 0 ? m.marks : null;
                                                            return (
                                                                <td key={r.key} style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>
                                                                    {val !== null ? (
                                                                        <span style={{
                                                                            display: 'inline-block', padding: '0.25rem 0.65rem',
                                                                            borderRadius: '0.5rem', fontWeight: 700,
                                                                            fontSize: '0.85rem',
                                                                            background: val >= 80 ? '#f0fdf4' : val >= 50 ? '#fffbeb' : '#fef2f2',
                                                                            color: val >= 80 ? '#16a34a' : val >= 50 ? '#d97706' : '#dc2626'
                                                                        }}>
                                                                            {val}
                                                                        </span>
                                                                    ) : (
                                                                        <span style={{ color: '#cbd5e1', fontStyle: 'italic', fontSize: '0.8rem' }}>—</span>
                                                                    )}
                                                                </td>
                                                            );
                                                        })}
                                                        <td style={{ padding: '0.75rem 1rem', textAlign: 'center', fontWeight: 700, color: '#6366f1' }}>
                                                            {count > 0 ? total : '—'}
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {loadingMarks && selectedBatchId && (
                            <div style={{ textAlign: 'center', padding: '2rem' }}>
                                <Loader2 size={24} color="var(--primary)" style={{ animation: 'spin 1s linear infinite' }} />
                            </div>
                        )}
                    </>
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

export default AssignMarks;
