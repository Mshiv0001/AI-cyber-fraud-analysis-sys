import React from 'react';
import NativeDialog from './NativeDialog';
import AuthCard from './AuthCard';

export default function LoginModal({ isOpen, onClose, onLoginSuccess, theme = 'light' }) {
  const handleSuccess = (user) => {
    sessionStorage.setItem('fg_auth', '1');
    sessionStorage.setItem('fg_user', JSON.stringify(user));
    onLoginSuccess?.(user);
    onClose?.();
  };

  return (
    <NativeDialog
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel="Sign in to FraudGuard"
      className="w-full max-w-[440px]"
    >
      <AuthCard
        initialMode="login"
        theme={theme}
        onSuccess={handleSuccess}
        onClose={onClose}
      />
    </NativeDialog>
  );
}
