import React from 'react';

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  loading?: boolean;
};

export function Button({ loading, children, disabled, ...props }: ButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      style={{
        padding: '10px 14px',
        borderRadius: 10,
        border: '1px solid #d1d5db',
        background: disabled || loading ? '#f3f4f6' : '#111827',
        color: disabled || loading ? '#6b7280' : 'white',
        cursor: disabled || loading ? 'not-allowed' : 'pointer',
        fontWeight: 600,
      }}
    >
      {loading ? 'Загрузка...' : children}
    </button>
  );
}

export function Card(props: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      {...props}
      style={{
        border: '1px solid #e5e7eb',
        borderRadius: 14,
        padding: 16,
        boxShadow: '0 1px 2px rgba(0,0,0,.04)',
        ...(props.style || {}),
      }}
    />
  );
}
