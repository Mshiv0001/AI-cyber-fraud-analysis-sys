import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthCard from '../components/AuthCard';

/**
 * Full-page /login & /signup overlay that blurs the underlying FraudGuard
 * landing page behind a centered Liquid Glass AuthCard.
 */
export default function LoginPage({
  initialMode = 'login',
  theme = 'light',
  onLogin,
}) {
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        navigate('/');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigate]);

  const handleSuccess = (user) => {
    sessionStorage.setItem('fg_auth', '1');
    sessionStorage.setItem('fg_user', JSON.stringify(user));
    onLogin?.(user);
    navigate('/', { replace: true });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/25 dark:bg-black/55 backdrop-blur-md overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) navigate('/');
      }}
    >
      <AuthCard
        initialMode={initialMode}
        theme={theme}
        onSuccess={handleSuccess}
        onClose={() => navigate('/')}
      />
    </div>
  );
}
