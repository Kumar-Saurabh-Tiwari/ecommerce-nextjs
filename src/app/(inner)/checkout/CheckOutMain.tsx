'use client';

import React, { useEffect, useState } from 'react';
import { useCart } from '@/components/header/CartContext';
import { useAuth } from '@/context/AuthContext';
import AuthRequiredModal from '@/components/auth/AuthRequiredModal';
import OrderSuccessDialog from '@/components/checkout/OrderSuccessDialog';
import { createOrder } from '@/lib/api';
import { toast } from 'react-toastify';

const DEFAULT_SHIPPING_COST = 50;

type BillingField =
  | 'email'
  | 'firstName'
  | 'lastName'
  | 'company'
  | 'country'
  | 'street'
  | 'city'
  | 'state'
  | 'zip'
  | 'phone'
  | 'orderNotes';

interface BillingInfo {
  email: string;
  firstName: string;
  lastName: string;
  company: string;
  country: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
  orderNotes: string;
}

const REQUIRED_FIELDS: BillingField[] = [
  'email',
  'firstName',
  'lastName',
  'country',
  'street',
  'city',
  'state',
  'zip',
  'phone',
];

const FIELD_LABELS: Record<BillingField, string> = {
  email: 'Email Address',
  firstName: 'First Name',
  lastName: 'Last Name',
  company: 'Company Name',
  country: 'Country / Region',
  street: 'Street Address',
  city: 'Town / City',
  state: 'State',
  zip: 'Zip Code',
  phone: 'Phone',
  orderNotes: 'Order Notes',
};

export default function CheckOutMain() {
  const { cartItems, clearCart } = useCart();
  const { user, isAuthenticated, isAuthLoaded } = useAuth();

  const activeCartItems = cartItems.filter((item) => item.active);

  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [billingInfo, setBillingInfo] = useState<BillingInfo>({
    email: '',
    firstName: '',
    lastName: '',
    company: '',
    country: '',
    street: '',
    city: '',
    state: '',
    zip: '',
    phone: '',
    orderNotes: '',
  });

  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<BillingField | 'terms' | 'payment', string>>
  >({});
  const [couponMessage, setCouponMessage] = useState('');
  const [showCoupon, setShowCoupon] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [orderId, setOrderId] = useState<string | undefined>();
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  useEffect(() => {
    if (isAuthLoaded && !isAuthenticated) {
      setShowAuthModal(true);
    }
  }, [isAuthLoaded, isAuthenticated]);

  useEffect(() => {
    if (user?.email) {
      setBillingInfo((prev) => ({
        ...prev,
        email: prev.email || user.email,
        firstName: prev.firstName || user.name.split(' ')[0] || '',
        lastName:
          prev.lastName || user.name.split(' ').slice(1).join(' ') || '',
      }));
    }
  }, [user]);

  const handleCouponApply = () => {
    if (coupon === '12345') {
      setDiscount(0.25);
      setCouponMessage('Coupon applied -25% Discount');
    } else {
      setDiscount(0);
      setCouponMessage('Coupon code is incorrect');
    }
  };

  const subtotal = activeCartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const discountAmount = subtotal * discount;
  const shippingCost = discount > 0 ? 0 : DEFAULT_SHIPPING_COST;
  const total = subtotal - discountAmount + shippingCost;

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { id, value } = e.target;
    setBillingInfo({ ...billingInfo, [id]: value });
    if (fieldErrors[id as BillingField]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[id as BillingField];
        return next;
      });
    }
  };

  const validateForm = () => {
    const errors: Partial<Record<BillingField | 'terms' | 'payment', string>> =
      {};

    REQUIRED_FIELDS.forEach((field) => {
      const value = billingInfo[field].trim();
      if (!value) {
        errors[field] = 'This field is required';
      }
    });

    if (
      billingInfo.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(billingInfo.email.trim())
    ) {
      errors.email = 'Please enter a valid email address';
    }

    if (billingInfo.phone.trim() && !/^\d{10,15}$/.test(billingInfo.phone.replace(/\D/g, ''))) {
      errors.phone = 'Please enter a valid phone number';
    }

    if (!paymentMethod) {
      errors.payment = 'Please select a payment method';
    }

    if (!termsAccepted) {
      errors.terms = 'You must agree to the terms and conditions';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePlaceOrder = async (e: React.MouseEvent) => {
    e.preventDefault();

    if (!isAuthenticated) {
      setShowAuthModal(true);
      return;
    }

    if (activeCartItems.length === 0) {
      setFieldErrors({ payment: 'Your cart is empty. Add products before checkout.' });
      return;
    }

    if (!validateForm()) {
      const firstErrorField = document.querySelector('.field-error');
      firstErrorField?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    setIsPlacingOrder(true);

    const address = [
      billingInfo.street,
      billingInfo.city,
      billingInfo.state,
      billingInfo.zip,
      billingInfo.country,
    ]
      .filter(Boolean)
      .join(', ');

    const order = await createOrder({
      customerName: `${billingInfo.firstName} ${billingInfo.lastName}`.trim(),
      email: billingInfo.email,
      phone: billingInfo.phone,
      address,
      items: activeCartItems.map((item) => ({
        productId: item.id,
        title: item.title,
        price: item.price,
        quantity: item.quantity,
        image: item.image,
      })),
      total,
    });

    setIsPlacingOrder(false);

    if (!order) {
      toast.error('Could not place order. Please try again.');
      return;
    }

    setOrderId(order.id?.toString());
    clearCart();
    setShowSuccessDialog(true);
    setBillingInfo({
      email: user?.email ?? '',
      firstName: user?.name.split(' ')[0] ?? '',
      lastName: user?.name.split(' ').slice(1).join(' ') ?? '',
      company: '',
      country: '',
      street: '',
      city: '',
      state: '',
      zip: '',
      phone: '',
      orderNotes: '',
    });
    setTermsAccepted(false);
    setPaymentMethod('');
  };

  const renderField = (id: BillingField, label: string, required = false) => (
    <div className="single-input" key={id}>
      <label htmlFor={id}>
        {label}
        {required ? '*' : ''}
      </label>
      <input
        id={id}
        value={billingInfo[id]}
        onChange={handleInputChange}
        className={fieldErrors[id] ? 'input-error' : ''}
      />
      {fieldErrors[id] && (
        <span className="field-error">{fieldErrors[id]}</span>
      )}
    </div>
  );

  return (
    <>
      <AuthRequiredModal
        open={showAuthModal && !isAuthenticated}
        redirectPath="/checkout"
      />

      <OrderSuccessDialog
        open={showSuccessDialog}
        orderId={orderId}
        onClose={() => setShowSuccessDialog(false)}
      />

      <div className={`checkout-area rts-section-gap ${!isAuthenticated ? 'checkout-blurred' : ''}`}>
        <div className="container">
          <div className="row">
            <div className="col-lg-8 pr--40 order-2 order-xl-1">
              <div className="coupon-input-area-1">
                <div className="coupon-area">
                  <div
                    className="coupon-ask cupon-wrapper-1"
                    onClick={() => setShowCoupon((prev) => !prev)}
                  >
                    <button type="button" className="coupon-click">
                      Have a coupon? Click here to enter your code
                    </button>
                  </div>
                  <div className={`coupon-input-area cupon1 ${showCoupon ? 'show' : ''}`}>
                    <div className="inner">
                      <p>If you have a coupon code, please apply it below.</p>
                      <div className="form-area">
                        <input
                          type="text"
                          placeholder="Enter Coupon Code..."
                          value={coupon}
                          onChange={(e) => {
                            setCoupon(e.target.value);
                            setCouponMessage('');
                          }}
                        />
                        <button
                          type="button"
                          className="btn-primary rts-btn"
                          onClick={handleCouponApply}
                        >
                          Apply Coupon
                        </button>
                      </div>
                      {couponMessage && (
                        <p
                          style={{
                            color: coupon === '12345' ? 'green' : 'red',
                            marginTop: '8px',
                          }}
                        >
                          {couponMessage}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="rts-billing-details-area">
                <h3 className="title">Billing Details</h3>
                {isAuthenticated && user && (
                  <p className="checkout-welcome">
                    Welcome back, <strong>{user.name}</strong>
                  </p>
                )}
                <form onSubmit={(e) => e.preventDefault()} noValidate>
                  {renderField('email', FIELD_LABELS.email, true)}
                  {renderField('firstName', FIELD_LABELS.firstName, true)}
                  {renderField('lastName', FIELD_LABELS.lastName, true)}
                  {renderField('company', FIELD_LABELS.company, false)}
                  {renderField('country', FIELD_LABELS.country, true)}
                  {renderField('street', FIELD_LABELS.street, true)}
                  {renderField('city', FIELD_LABELS.city, true)}
                  {renderField('state', FIELD_LABELS.state, true)}
                  {renderField('zip', FIELD_LABELS.zip, true)}
                  {renderField('phone', FIELD_LABELS.phone, true)}
                  <div className="single-input">
                    <label htmlFor="orderNotes">{FIELD_LABELS.orderNotes}</label>
                    <textarea
                      id="orderNotes"
                      value={billingInfo.orderNotes}
                      onChange={handleInputChange}
                    />
                  </div>
                </form>
              </div>
            </div>

            <div className="col-lg-4 order-1 order-xl-2">
              <h3 className="title-checkout">Your Order</h3>
              <div className="right-card-sidebar-checkout">
                <div className="top-wrapper">
                  <div className="product">Products</div>
                  <div className="price">Price</div>
                </div>

                {activeCartItems.length === 0 ? (
                  <p>Your cart is empty.</p>
                ) : (
                  activeCartItems.map((item) => (
                    <div className="single-shop-list" key={item.id}>
                      <div className="left-area">
                        <img src={item.image} alt={item.title} />
                        <span className="title">
                          {item.title} × {item.quantity}
                        </span>
                      </div>
                      <span className="price">
                        ₹{(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))
                )}

                <div className="single-shop-list">
                  <div className="left-area">
                    <span>Subtotal</span>
                  </div>
                  <span className="price">₹{subtotal.toFixed(2)}</span>
                </div>

                {discount > 0 && (
                  <div className="single-shop-list">
                    <div className="left-area">
                      <span>Discount (25%)</span>
                    </div>
                    <span className="price">-₹{discountAmount.toFixed(2)}</span>
                  </div>
                )}

                <div className="single-shop-list">
                  <div className="left-area">
                    <span>Shipping</span>
                  </div>
                  <span className="price">₹{shippingCost.toFixed(2)}</span>
                </div>

                <div className="single-shop-list">
                  <div className="left-area">
                    <span style={{ fontWeight: 600, color: '#2C3C28' }}>
                      Total Price:
                    </span>
                  </div>
                  <span className="price" style={{ color: '#629D23' }}>
                    ₹{total.toFixed(2)}
                  </span>
                </div>

                <div className="cottom-cart-right-area">
                  <ul>
                    {[
                      { id: 'bank', label: 'Direct Bank Transfer' },
                      { id: 'check', label: 'Check Payments' },
                      { id: 'cod', label: 'Cash On Delivery' },
                      { id: 'paypal', label: 'Paypal' },
                    ].map(({ id, label }) => (
                      <li key={id}>
                        <input
                          type="radio"
                          id={id}
                          name="payment"
                          checked={paymentMethod === id}
                          onChange={() => {
                            setPaymentMethod(id);
                            if (fieldErrors.payment) {
                              setFieldErrors((prev) => {
                                const next = { ...prev };
                                delete next.payment;
                                return next;
                              });
                            }
                          }}
                        />
                        <label htmlFor={id}>{label}</label>
                      </li>
                    ))}
                  </ul>
                  {fieldErrors.payment && (
                    <span className="field-error">{fieldErrors.payment}</span>
                  )}

                  <div className="single-category mb--30">
                    <input
                      id="terms"
                      type="checkbox"
                      checked={termsAccepted}
                      onChange={(e) => {
                        setTermsAccepted(e.target.checked);
                        if (fieldErrors.terms) {
                          setFieldErrors((prev) => {
                            const next = { ...prev };
                            delete next.terms;
                            return next;
                          });
                        }
                      }}
                    />
                    <label htmlFor="terms">
                      {' '}
                      I have read and agree to terms and conditions *
                    </label>
                  </div>
                  {fieldErrors.terms && (
                    <span className="field-error">{fieldErrors.terms}</span>
                  )}

                  <button
                    type="button"
                    className="rts-btn btn-primary w-100"
                    onClick={handlePlaceOrder}
                    disabled={isPlacingOrder}
                  >
                    {isPlacingOrder ? 'Placing Order...' : 'Place Order'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
