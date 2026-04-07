import React, { ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '100vh',
            backgroundColor: '#0f172a',
            color: '#fff',
            fontFamily: 'system-ui, -apple-system, sans-serif',
            padding: '20px',
          }}
        >
          <div
            style={{
              maxWidth: '600px',
              textAlign: 'center',
              backgroundColor: '#1e293b',
              padding: '40px',
              borderRadius: '12px',
              border: '1px solid #475569',
            }}
          >
            <h1 style={{ marginBottom: '20px', color: '#ef4444' }}>Oops! Something went wrong</h1>
            <p style={{ marginBottom: '20px', color: '#cbd5e1', lineHeight: '1.6' }}>
              {this.state.error?.message || 'An unknown error occurred'}
            </p>
            <details style={{ textAlign: 'left', marginBottom: '20px' }}>
              <summary style={{ cursor: 'pointer', color: '#64748b', marginBottom: '10px' }}>
                Error details
              </summary>
              <pre
                style={{
                  backgroundColor: '#0f172a',
                  padding: '15px',
                  borderRadius: '8px',
                  overflow: 'auto',
                  color: '#94a3b8',
                  fontSize: '12px',
                }}
              >
                {this.state.error?.stack}
              </pre>
            </details>
            <button
              onClick={() => window.location.reload()}
              style={{
                backgroundColor: '#3b82f6',
                color: 'white',
                border: 'none',
                padding: '10px 20px',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '16px',
              }}
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
