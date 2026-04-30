import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../services/api';
import { TrendingUp, Search, Tag as TagIcon, Layout, Info, BarChart3 as BarChartIcon } from 'lucide-react';
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend
} from 'recharts';

interface Batch {
    _id: string;
    batchName: string;
}

interface AnalyticsData {
    workTypeDistribution: { name: string, value: number }[];
    batchProgress: number;
    topTags: { name: string, count: number }[];
    totalUpdates: number;
}

const MonitorTasks: React.FC = () => {
    const [batches, setBatches] = useState<Batch[]>([]);
    const [selectedBatchId, setSelectedBatchId] = useState('');
    const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchBatches = async () => {
            try {
                const { data } = await api.get('/hod/batches/my');
                setBatches(data);
                if (data.length > 0) {
                    setSelectedBatchId(data[0]._id);
                }
            } catch (err) {
                console.error('Failed to fetch batches');
            }
        };
        fetchBatches();
    }, []);

    useEffect(() => {
        if (!selectedBatchId) return;

        const fetchAnalytics = async () => {
            setLoading(true);
            setError('');
            try {
                const { data } = await api.get(`/progress/analytics/${selectedBatchId}`);
                setAnalytics(data);
            } catch (err) {
                setError('Failed to load analytics data');
            } finally {
                setLoading(false);
            }
        };

        fetchAnalytics();
    }, [selectedBatchId]);

    const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444'];

    return (
        <DashboardLayout role="hod">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ padding: '0.75rem', background: '#f0fdf4', borderRadius: '0.75rem', color: '#059669' }}>
                        <TrendingUp size={24} />
                    </div>
                    <div>
                        <h2 style={{ fontSize: '1.25rem', color: '#0f172a', fontWeight: 700 }}>View Progress</h2>
                        <p style={{ color: '#64748b', fontSize: '0.875rem' }}>Track batch development metrics</p>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <Layout size={20} color="#64748b" />
                    <select 
                        className="form-input"
                        style={{ minWidth: '200px' }}
                        value={selectedBatchId}
                        onChange={(e) => setSelectedBatchId(e.target.value)}
                    >
                        {batches.map(batch => (
                            <option key={batch._id} value={batch._id}>{batch.batchName}</option>
                        ))}
                    </select>
                </div>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '4rem' }}>
                    <p style={{ color: '#64748b' }}>Calculating analytics...</p>
                </div>
            ) : error ? (
                <div style={{ padding: '1rem', background: '#fef2f2', color: '#991b1b', borderRadius: '0.75rem', border: '1px solid #fecaca' }}>
                    {error}
                </div>
            ) : analytics ? (
                <>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginBottom: '2rem' }}>
                        {/* Summary Metrics */}
                        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1.5rem' }}>
                            <div style={{ padding: '1rem', background: '#eef2ff', borderRadius: '1rem', color: '#6366f1' }}>
                                <BarChartIcon size={32} />
                            </div>
                            <div>
                                <span style={{ fontSize: '0.875rem', color: '#64748b', fontWeight: 600 }}>Batch Progress</span>
                                <h3 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#1e293b', margin: 0 }}>{analytics.batchProgress}%</h3>
                            </div>
                        </div>

                        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1.5rem' }}>
                            <div style={{ padding: '1rem', background: '#f0fdf4', borderRadius: '1rem', color: '#10b981' }}>
                                <Info size={32} />
                            </div>
                            <div>
                                <span style={{ fontSize: '0.875rem', color: '#64748b', fontWeight: 600 }}>Total Updates</span>
                                <h3 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#1e293b', margin: 0 }}>{analytics.totalUpdates}</h3>
                            </div>
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem', marginBottom: '2rem' }}>
                        {/* Pie Chart: Work Type Distribution */}
                        <div className="card">
                            <h3 style={{ color: '#1e293b', fontWeight: 700, fontSize: '1rem', marginBottom: '1.5rem' }}>Work Type Distribution</h3>
                            <div style={{ width: '100%', height: 300 }}>
                                {analytics.workTypeDistribution.length > 0 ? (
                                    <ResponsiveContainer>
                                        <PieChart>
                                            <Pie
                                                data={analytics.workTypeDistribution}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={60}
                                                outerRadius={100}
                                                paddingAngle={5}
                                                dataKey="value"
                                                stroke="none"
                                            >
                                                {analytics.workTypeDistribution.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <RechartsTooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
                                            <Legend verticalAlign="bottom" height={36} iconType="circle" />
                                        </PieChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8' }}>
                                        No distribution data yet
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Top Tags Summary */}
                        <div className="card">
                            <h3 style={{ color: '#1e293b', fontWeight: 700, fontSize: '1rem', marginBottom: '1.5rem' }}>Top Focus Tags</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                {analytics.topTags.length > 0 ? (
                                    analytics.topTags.map((tag, idx) => (
                                        <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                            <div style={{ padding: '0.5rem', background: '#f8fafc', borderRadius: '0.5rem' }}>
                                                <TagIcon size={18} color="#6366f1" />
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                                                    <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#334155' }}>{tag.name}</span>
                                                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#6366f1' }}>{tag.count} updates</span>
                                                </div>
                                                <div style={{ width: '100%', height: '6px', background: '#f1f5f9', borderRadius: '3px', overflow: 'hidden' }}>
                                                    <div style={{ 
                                                        width: `${analytics.totalUpdates > 0 ? Math.min(100, (tag.count / analytics.totalUpdates) * 100) : 0}%`, 
                                                        height: '100%', 
                                                        background: 'linear-gradient(to right, #6366f1, #818cf8)' 
                                                    }}></div>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
                                        No tags used yet
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Batch Progress Bar Chart */}
                    <div className="card">
                        <h3 style={{ color: '#1e293b', fontWeight: 700, fontSize: '1rem', marginBottom: '1.5rem' }}>Progress Comparison</h3>
                        <div style={{ width: '100%', height: 300 }}>
                            <ResponsiveContainer>
                                <BarChart data={[{ name: 'Overall Batch Progress', progress: analytics.batchProgress }]} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} />
                                    <YAxis axisLine={false} tickLine={false} domain={[0, 100]} />
                                    <RechartsTooltip cursor={{ fill: 'rgba(0,0,0,0.05)' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
                                    <Bar dataKey="progress" fill="#6366f1" radius={[8, 8, 0, 0]} maxBarSize={120} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </>
            ) : (
                <div className="card" style={{ textAlign: 'center', padding: '4rem' }}>
                    <p style={{ color: '#64748b' }}>Select a batch to view progress analytics</p>
                </div>
            )}
        </DashboardLayout>
    );
};

export default MonitorTasks;
