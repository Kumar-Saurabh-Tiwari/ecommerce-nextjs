'use client';

import Link from 'next/link';
import React from 'react';

interface OrderSuccessDialogProps {
  open: boolean;
  orderId?: string;
  onClose: () => void;
}

export default function OrderSuccessDialog({
  open,
  orderId,
  onClose,
}: OrderSuccessDialogProps) {
  if (!open) return null;

  return (
    <div className="checkout-success-overlay" role="dialog" aria-modal="true">
      <div className="checkout-success-modal">
        <div className="checkout-success-check">
          <svg viewBox="0 0 52 52" aria-hidden="true">
            <circle className="checkout-success-circle" cx="26" cy="26" r="25" />
            <path
              className="checkout-success-tick"
              fill="none"
              d="M14 27l7 7 16-16"
            />
          </svg>
        </div>
        <h3>Order Placed Successfully!</h3>
        <p>
          Thank you for your purchase. Your order has been received
          {orderId ? ` (Order #${orderId})` : ''} and is being processed.
        </p>
        <div className="checkout-success-actions">
          <Link href="/shop" className="rts-btn btn-primary" onClick={onClose}>
            Continue Shopping
          </Link>
          <Link href="/" className="rts-btn btn-border" onClick={onClose}>
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
