import React from 'react';

const AlertMessage = ({ variant = 'danger', message }) => {
  if (!message) return null;
  
  const alertStyles = {
    danger: {
      background: 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)',
      border: '1px solid #fca5a5',
      color: '#dc2626'
    },
    success: {
      background: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)',
      border: '1px solid #6ee7b7',
      color: '#059669'
    },
    warning: {
      background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
      border: '1px solid #fcd34d',
      color: '#d97706'
    }
  };

  return (
    <div 
      className={`alert alert-${variant} border-0 rounded-3 mb-3 fw-semibold`}
      style={alertStyles[variant]}
      role="alert"
    >
      <i className={`bi me-2 ${
        variant === 'danger' ? 'bi-exclamation-triangle-fill' :
        variant === 'success' ? 'bi-check-circle-fill' :
        'bi-info-circle-fill'
      }`}></i>
      {message}
    </div>
  );
};

export default AlertMessage;
