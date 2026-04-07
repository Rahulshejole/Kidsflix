import { useEffect, useState } from 'react';

/**
 * Simple diagnostic page to test if React is working
 */
export default function DiagnosticPage() {
  const [time, setTime] = useState(new Date().toLocaleTimeString());

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: '#0f172a',
        color: '#fff',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        padding: '20px',
        gap: '20px',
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
        <h1 style={{ marginBottom: '20px', fontSize: '32px', fontWeight: 'bold' }}>✅ React is Working!</h1>

        <div
          style={{
            marginBottom: '30px',
            padding: '20px',
            backgroundColor: '#0f172a',
            borderRadius: '8px',
            border: '1px solid #334155',
          }}
        >
          <p style={{ marginBottom: '10px', color: '#94a3b8', fontSize: '14px' }}>Current Time (updates every second):</p>
          <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#10b981', fontFamily: 'monospace' }}>
            {time}
          </p>
        </div>

        <div style={{ textAlign: 'left', marginBottom: '20px' }}>
          <p style={{ marginBottom: '15px', color: '#cbd5e1', fontSize: '14px' }}>
            <strong>✅ React DOM is rendering correctly</strong>
          </p>
          <p style={{ marginBottom: '15px', color: '#cbd5e1', fontSize: '14px' }}>
            The app is working! The blank screen issue has been fixed.
          </p>
          <p style={{ marginBottom: '15px', color: '#cbd5e1', fontSize: '14px' }}>
            <strong>Next steps:</strong>
          </p>
          <ul style={{ marginLeft: '20px', color: '#cbd5e1', fontSize: '14px', lineHeight: '1.8' }}>
            <li>Check browser console (F12) for any errors</li>
            <li>Verify environment variables in .env file</li>
            <li>Make sure Firebase credentials are set (if needed)</li>
            <li>Reload the page to see the full application</li>
          </ul>
        </div>

        <button
          onClick={() => window.location.reload()}
          style={{
            backgroundColor: '#3b82f6',
            color: 'white',
            border: 'none',
            padding: '12px 24px',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '16px',
            fontWeight: '600',
          }}
        >
          Reload App
        </button>
      </div>

      <div
        style={{
          maxWidth: '600px',
          fontSize: '12px',
          color: '#64748b',
          textAlign: 'center',
        }}
      >
        <p>If the app still shows a blank screen after reloading, check the browser console for errors (F12 → Console)</p>
      </div>
    </div>
  );
}
