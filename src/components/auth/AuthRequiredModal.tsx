'use client';

import Link from 'next/link';
import React from 'react';

interface AuthRequiredModalProps {
  open: boolean;
  redirectPath?: string;
  onClose?: () => void;
}

export default function AuthRequiredModal({
  open,
  redirectPath = '/checkout',
  onClose,
}: AuthRequiredModalProps) {
  if (!open) return null;

  const loginHref = `/login?redirect=${encodeURIComponent(redirectPath)}`;
  const registerHref = `/register?redirect=${encodeURIComponent(redirectPath)}`;

  return (
    <div className="checkout-auth-overlay" role="dialog" aria-modal="true">
      <div className="checkout-auth-modal">
        {onClose && (
          <button
            type="button"
            className="checkout-auth-close"
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        )}
        <div className="checkout-auth-icon">
          <i className="fa-regular fa-user-lock" />
        </div>
        <h3>Login Required</h3>
        <p>
          Please log in or create an account before checkout. You&apos;ll be
          returned here after signing in.
        </p>
        <div className="checkout-auth-actions">
          <Link href={loginHref} className="rts-btn btn-primary">
            Log In
          </Link>
          <Link href={registerHref} className="rts-btn btn-border">
            Sign Up
          </Link>
        </div>
      </div>
    </div>
  );
}
