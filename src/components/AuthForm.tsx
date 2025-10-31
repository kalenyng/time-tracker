import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import type { AuthError, User } from '@supabase/supabase-js';
import '../styles/auth.css';

interface AuthFormProps {
  onAuthChange?: (user: User | null) => void;
}

export default function AuthForm({ onAuthChange }: AuthFormProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // Check current session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      onAuthChange?.(session?.user ?? null);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      onAuthChange?.(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, [onAuthChange]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin
          }
        });
        
        if (error) throw error;
        
        setMessage({
          text: 'Account created successfully! Redirecting...',
          type: 'success'
        });
        setEmail('');
        setPassword('');
        setTimeout(() => {
          window.location.href = '/';
        }, 1000);
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        
        if (error) throw error;
        
        setMessage({
          text: 'Successfully signed in! Redirecting...',
          type: 'success'
        });
        
        setTimeout(() => {
          window.location.href = '/';
        }, 1000);
      }
    } catch (error) {
      const authError = error as AuthError;
      let errorMessage = authError.message || 'An error occurred';
      
      if (errorMessage.includes('Invalid login credentials')) {
        errorMessage = '❌ Invalid email or password. Please try again.';
      } else if (errorMessage.includes('User already registered')) {
        errorMessage = '⚠️ This email is already registered. Try logging in instead.';
      } else if (errorMessage.includes('Signup requires a valid password')) {
        errorMessage = '⚠️ Password must be at least 6 characters long.';
      }
      
      setMessage({
        text: errorMessage,
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  if (user) {
    if (window.location.pathname === '/login') {
      window.location.href = '/';
    }
    return null;
  }

  return (
    <div className="auth-form-container">
      <div className="auth-form-card">
        <h2 className="auth-form-title">{isSignUp ? 'Create Account' : 'Welcome Back'}</h2>
        <p className="auth-form-subtitle">
          {isSignUp ? 'Start tracking your time' : 'Sign in to your account'}
        </p>
        
        {message && (
          <div className={`auth-message ${message.type === 'success' ? 'auth-message-success' : 'auth-message-error'}`}>
            <div className="auth-message-icon">
              {message.type === 'success' ? (
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                  <path d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              )}
            </div>
            <div className="auth-message-content">
              {message.text}
            </div>
            <button
              className="auth-message-close"
              onClick={() => setMessage(null)}
              aria-label="Close"
            >
              ×
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-field">
            <label htmlFor="email" className="form-field-label">
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" style={{ display: 'inline', marginRight: '0.5rem', verticalAlign: 'middle' }}>
                <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Email Address
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              disabled={loading}
            />
          </div>
          
          <div className="form-field">
            <label htmlFor="password" className="form-field-label">
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" style={{ display: 'inline', marginRight: '0.5rem', verticalAlign: 'middle' }}>
                <path d="M12 15v2m-6 0v-2m0 0V9a4 4 0 118 0v6m-8 0h8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Password
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
              disabled={loading}
            />
            <div className="form-field-hint">
              Minimum 6 characters
            </div>
          </div>
          
          <button 
            type="submit" 
            className="btn btn-primary btn-lg btn-submit auth-submit-btn"
            disabled={loading}
          >
            {loading ? (
              <span className="auth-loading">
                <svg className="auth-spinner" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <circle cx="12" cy="12" r="10" strokeWidth="3" strokeLinecap="round" strokeDasharray="32" strokeDashoffset="8"/>
                </svg>
                {isSignUp ? 'Creating account...' : 'Signing in...'}
              </span>
            ) : (
              isSignUp ? 'Create Account' : 'Sign In'
            )}
          </button>
        </form>

        <div className="auth-divider">
          <span>or</span>
        </div>

        <button
          className="auth-toggle-btn"
          onClick={() => {
            setIsSignUp(!isSignUp);
            setMessage(null);
          }}
          disabled={loading}
        >
          {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
        </button>
      </div>
    </div>
  );
}
