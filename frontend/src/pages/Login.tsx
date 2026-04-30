import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LogIn, Shield, Users, GraduationCap, Eye, EyeOff } from 'lucide-react';
import api from '../services/api';
import '../styles/global.css';

const Login: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('student');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const { data } = await api.post('/auth/login', { email, password, role });
            localStorage.setItem('userInfo', JSON.stringify(data));

            if (data.role === 'admin') navigate('/admin');
            else if (data.role === 'hod') navigate('/hod');
            else navigate('/student');
        } catch (err: unknown) {
            const axiosErr = err as { response?: { data?: { message?: string } } };
            setError(axiosErr.response?.data?.message || 'Login failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-wrapper" style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '100vh',
            padding: '1.5rem',
            background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
            position: 'relative',
            overflow: 'hidden'
        }}>
            <div style={{ position: 'absolute', top: '-10%', left: '-5%', width: '40vw', height: '40vw', background: 'radial-gradient(circle, rgba(99, 102, 241, 0.05) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', bottom: '-10%', right: '-5%', width: '35vw', height: '35vw', background: 'radial-gradient(circle, rgba(99, 102, 241, 0.03) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />

            <div className="login-card" style={{
                background: 'white',
                padding: '2.5rem',
                width: '100%',
                maxWidth: '420px',
                borderRadius: '1.25rem',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.05), 0 10px 10px -5px rgba(0, 0, 0, 0.02)',
                border: '1px solid #f1f5f9',
                zIndex: 1
            }}>
                <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                    <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '0.75rem',
                        background: 'rgba(99, 102, 241, 0.04)',
                        borderRadius: '1rem',
                        marginBottom: '1rem'
                    }}>
                        <img src="/logo.png" alt="Tuna Tracker Logo" style={{ width: '48px', height: 'auto' }} />
                    </div>
                    <h1 style={{ marginBottom: '0.5rem', color: '#0f172a', fontSize: '1.75rem', fontWeight: 700 }}>Tunatracker</h1>
                    <p style={{ color: '#64748b', fontSize: '0.95rem' }}>Enter your credentials to access your account</p>
                </div>

                {error && (
                    <div style={{
                        background: '#fef2f2',
                        color: '#dc2626',
                        padding: '1rem',
                        borderRadius: '0.75rem',
                        marginBottom: '1.5rem',
                        fontSize: '0.875rem',
                        border: '1px solid #fee2e2',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                    }}>
                        <Shield size={16} />
                        {error}
                    </div>
                )}

                <form onSubmit={handleLogin}>
                    <div style={{ marginBottom: '1.75rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.75rem', fontSize: '0.875rem', fontWeight: 600, color: '#475569' }}>Continue as</label>
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(3, 1fr)',
                            gap: '0.5rem',
                            background: '#f8fafc',
                            padding: '0.25rem',
                            borderRadius: '0.75rem',
                            border: '1px solid #f1f5f9'
                        }}>
                            <button
                                type="button"
                                onClick={() => setRole('admin')}
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    padding: '0.625rem 0.25rem',
                                    borderRadius: '0.5rem',
                                    border: 'none',
                                    background: role === 'admin' ? '#fff' : 'transparent',
                                    color: role === 'admin' ? 'var(--primary)' : '#64748b',
                                    boxShadow: role === 'admin' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s',
                                    fontSize: '0.75rem',
                                    fontWeight: role === 'admin' ? 600 : 500,
                                    gap: '0.25rem'
                                }}
                            >
                                <Shield size={16} /> Admin
                            </button>
                            <button
                                type="button"
                                onClick={() => setRole('hod')}
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    padding: '0.625rem 0.25rem',
                                    borderRadius: '0.5rem',
                                    border: 'none',
                                    background: role === 'hod' ? '#fff' : 'transparent',
                                    color: role === 'hod' ? 'var(--primary)' : '#64748b',
                                    boxShadow: role === 'hod' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s',
                                    fontSize: '0.75rem',
                                    fontWeight: role === 'hod' ? 600 : 500,
                                    gap: '0.25rem'
                                }}
                            >
                                <Users size={16} /> HOD
                            </button>
                            <button
                                type="button"
                                onClick={() => setRole('student')}
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    padding: '0.625rem 0.25rem',
                                    borderRadius: '0.5rem',
                                    border: 'none',
                                    background: role === 'student' ? '#fff' : 'transparent',
                                    color: role === 'student' ? 'var(--primary)' : '#64748b',
                                    boxShadow: role === 'student' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s',
                                    fontSize: '0.75rem',
                                    fontWeight: role === 'student' ? 600 : 500,
                                    gap: '0.25rem'
                                }}
                            >
                                <GraduationCap size={16} /> Student
                            </button>
                        </div>
                    </div>

                    <div style={{ marginBottom: '1.25rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600, color: '#475569' }}>Email Address</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            style={{
                                width: '100%',
                                padding: '0.875rem 1rem',
                                borderRadius: '0.75rem',
                                background: '#fff',
                                border: '1px solid #e2e8f0',
                                color: '#0f172a',
                                outline: 'none',
                                transition: 'border-color 0.2s, box-shadow 0.2s',
                                fontSize: '0.95rem'
                            }}
                            onFocus={(e) => {
                                e.currentTarget.style.borderColor = 'var(--primary)';
                                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(99, 102, 241, 0.1)';
                            }}
                            onBlur={(e) => {
                                e.currentTarget.style.borderColor = '#e2e8f0';
                                e.currentTarget.style.boxShadow = 'none';
                            }}
                            placeholder="name@gmail.com"
                        />
                    </div>

                    <div style={{ marginBottom: '2rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <label style={{ fontSize: '0.875rem', fontWeight: 600, color: '#475569' }}>Password</label>
                            <Link to="/forgot-password" style={{ fontSize: '0.75rem', color: 'var(--primary)', textDecoration: 'none', fontWeight: 500 }}>Forgot password?</Link>
                        </div>
                        <div style={{ position: 'relative' }}>
                            <input
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                style={{
                                    width: '100%',
                                    padding: '0.875rem 3rem 0.875rem 1rem',
                                    borderRadius: '0.75rem',
                                    background: '#fff',
                                    border: '1px solid #e2e8f0',
                                    color: '#0f172a',
                                    outline: 'none',
                                    transition: 'border-color 0.2s, box-shadow 0.2s',
                                    fontSize: '0.95rem'
                                }}
                                onFocus={(e) => {
                                    e.currentTarget.style.borderColor = 'var(--primary)';
                                    e.currentTarget.style.boxShadow = '0 0 0 3px rgba(99, 102, 241, 0.1)';
                                }}
                                onBlur={(e) => {
                                    e.currentTarget.style.borderColor = '#e2e8f0';
                                    e.currentTarget.style.boxShadow = 'none';
                                }}
                                placeholder="••••••••"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                style={{
                                    position: 'absolute',
                                    right: '1rem',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    background: 'transparent',
                                    border: 'none',
                                    color: '#64748b',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    padding: '0.25rem'
                                }}
                            >
                                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{
                            width: '100%',
                            padding: '1rem',
                            fontSize: '1rem',
                            fontWeight: 600,
                            borderRadius: '0.75rem',
                            background: 'linear-gradient(to right, #6366f1, #4f46e5)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.75rem',
                            border: 'none',
                            color: 'white',
                            boxShadow: '0 4px 6px -1px rgba(79, 70, 229, 0.2)',
                            transition: 'all 0.2s'
                        }}
                        disabled={loading}
                    >
                        {loading ? (
                            <div className="spinner" style={{ width: '1.25rem', height: '1.25rem', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                        ) : (
                            <>
                                <span>Sign In </span>
                                <LogIn size={18} />
                            </>
                        )}
                    </button>

                    <style>{`
                        @keyframes spin { to { transform: rotate(360deg); } }
                        .btn-primary:active { transform: scale(0.98); }
                    `}</style>
                </form>

                <div style={{ marginTop: '2rem', textAlign: 'center' }}>
                    <p style={{ fontSize: '0.875rem', color: '#64748b' }}>
                        Don't have an account? <a href="#" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}>Contact Administrator</a>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
