import React, { useState } from 'react';
import {
  Container,
  Paper,
  Box,
  Typography,
  Stepper,
  Step,
  StepLabel,
  Button,
  Grid,
  TextField,
  RadioGroup,
  FormControlLabel,
  Radio,
  Divider,
  Alert,
  CircularProgress,
  Chip
} from '@mui/material';
import { CheckCircle, ArrowLeft, ShieldCheck, Truck, CreditCard, QrCode } from 'lucide-react';
import { CartItem, User, Order } from '../types';

interface CheckoutPageProps {
  cartItems: CartItem[];
  currentUser: User;
  onClearCart: () => void;
  onOrderSuccess: (order: Order) => void;
  onBackToShop: () => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({
  cartItems,
  currentUser,
  onClearCart,
  onOrderSuccess,
  onBackToShop
}) => {
  const [activeStep, setActiveStep] = useState(0);

  // Address State
  const [street, setStreet] = useState('42 MG Road, Indiranagar');
  const [city, setCity] = useState('Bengaluru');
  const [state, setState] = useState('Karnataka');
  const [zipCode, setZipCode] = useState('560038');
  const [customerName, setCustomerName] = useState(currentUser.username || 'Rahul Sharma');
  const [customerEmail, setCustomerEmail] = useState(currentUser.email || 'rahul@example.com');
  const [customerMobile, setCustomerMobile] = useState('+91 98765 43210');

  // Payment Method
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const subtotal = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const tax = Math.round(subtotal * 0.05);
  const shipping = subtotal > 1500 || subtotal === 0 ? 0 : 99;
  const total = subtotal + tax + shipping;

  const steps = ['Shipping Address', 'Payment Method', 'Order Review', 'Confirmation'];

  const handleNextStep = () => {
    setActiveStep(prev => prev + 1);
  };

  const handleBackStep = () => {
    setActiveStep(prev => prev - 1);
  };

  const handlePlaceOrder = async () => {
    setSubmitting(true);
    try {
      const orderPayload = {
        customerName,
        customerEmail,
        customerMobile,
        items: cartItems.map(item => ({
          productId: item.product._id,
          name: item.product.name,
          price: item.product.price,
          quantity: item.quantity,
          size: item.selectedSize,
          color: item.selectedColor,
          imageUrl: item.product.imageUrl
        })),
        totalAmount: total,
        shippingAddress: { street, city, state, zipCode },
        paymentMethod
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      });

      const newOrder = await res.json();
      if (!res.ok) throw new Error(newOrder.error || 'Failed to place order');

      setConfirmedOrder(newOrder);
      onClearCart();
      onOrderSuccess(newOrder);
      setActiveStep(3); // Go to Confirmation Step
    } catch (err: any) {
      alert(err.message || 'Error processing order');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container maxWidth="lg" className="py-8">
      <Button
        startIcon={<ArrowLeft size={18} />}
        onClick={onBackToShop}
        className="mb-4 font-bold text-slate-600 hover:text-blue-600"
      >
        Back to Shopping Catalog
      </Button>

      <Paper className="p-6 md:p-10 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-lg space-y-8">
        <Typography variant="h4" className="font-extrabold text-slate-900 dark:text-white">
          Secure Order Checkout
        </Typography>

        <Stepper activeStep={activeStep} alternativeLabel>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel className="font-bold">{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {/* STEP 0: Shipping Address */}
        {activeStep === 0 && (
          <Box className="space-y-6 max-w-2xl mx-auto">
            <Typography variant="h6" className="font-bold border-b pb-2">
              1. Delivery & Contact Details
            </Typography>

            <Box className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Box>
                <TextField
                  label="Full Name"
                  fullWidth
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </Box>
              <Box>
                <TextField
                  label="Email Address"
                  type="email"
                  fullWidth
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                />
              </Box>
              <Box className="sm:col-span-2">
                <TextField
                  label="Mobile Number for OTP & Tracking"
                  fullWidth
                  required
                  value={customerMobile}
                  onChange={(e) => setCustomerMobile(e.target.value)}
                />
              </Box>
              <Box className="sm:col-span-2">
                <TextField
                  label="Street Address / Flat No / Landmark"
                  fullWidth
                  required
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                />
              </Box>
              <Box>
                <TextField
                  label="City"
                  fullWidth
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </Box>
              <Box>
                <TextField
                  label="State"
                  fullWidth
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                />
              </Box>
              <Box className="sm:col-span-2">
                <TextField
                  label="Pincode / Zip"
                  fullWidth
                  required
                  value={zipCode}
                  onChange={(e) => setZipCode(e.target.value)}
                />
              </Box>
            </Box>

            <Box className="flex justify-end pt-4">
              <Button
                variant="contained"
                onClick={handleNextStep}
                className="font-bold py-3 px-8 text-base shadow-md"
              >
                Continue to Payment
              </Button>
            </Box>
          </Box>
        )}

        {/* STEP 1: Payment Method */}
        {activeStep === 1 && (
          <Box className="space-y-6 max-w-2xl mx-auto">
            <Typography variant="h6" className="font-bold border-b pb-2">
              2. Select Payment Option
            </Typography>

            <RadioGroup value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
              <Paper className={`p-4 mb-3 border cursor-pointer rounded-2xl ${paymentMethod === 'UPI' ? 'border-2 border-blue-600 bg-blue-50/50 dark:bg-slate-800' : 'border-slate-200 dark:border-slate-700'}`}>
                <FormControlLabel
                  value="UPI"
                  control={<Radio />}
                  label={
                    <Box className="flex items-center gap-2">
                      <QrCode className="text-emerald-600" size={20} />
                      <Typography className="font-bold text-sm">UPI Instant Pay / GPay / PhonePe / Paytm</Typography>
                    </Box>
                  }
                />
              </Paper>

              <Paper className={`p-4 mb-3 border cursor-pointer rounded-2xl ${paymentMethod === 'Card' ? 'border-2 border-blue-600 bg-blue-50/50 dark:bg-slate-800' : 'border-slate-200 dark:border-slate-700'}`}>
                <FormControlLabel
                  value="Card"
                  control={<Radio />}
                  label={
                    <Box className="flex items-center gap-2">
                      <CreditCard className="text-indigo-600" size={20} />
                      <Typography className="font-bold text-sm">Credit / Debit Card (Visa, Mastercard, RuPay)</Typography>
                    </Box>
                  }
                />
              </Paper>

              <Paper className={`p-4 border cursor-pointer rounded-2xl ${paymentMethod === 'COD' ? 'border-2 border-blue-600 bg-blue-50/50 dark:bg-slate-800' : 'border-slate-200 dark:border-slate-700'}`}>
                <FormControlLabel
                  value="COD"
                  control={<Radio />}
                  label={
                    <Box className="flex items-center gap-2">
                      <Truck className="text-amber-600" size={20} />
                      <Typography className="font-bold text-sm">Cash on Delivery (COD)</Typography>
                    </Box>
                  }
                />
              </Paper>
            </RadioGroup>

            <Box className="flex justify-between pt-4">
              <Button onClick={handleBackStep} color="inherit" className="font-bold">Back</Button>
              <Button variant="contained" onClick={handleNextStep} className="font-bold py-3 px-8">
                Review Order Summary
              </Button>
            </Box>
          </Box>
        )}

        {/* STEP 2: Order Review */}
        {activeStep === 2 && (
          <Box className="space-y-6 max-w-2xl mx-auto">
            <Typography variant="h6" className="font-bold border-b pb-2">
              3. Review Order & Final Checkout
            </Typography>

            <Paper className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border space-y-2 text-xs">
              <Typography variant="subtitle2" className="font-bold text-slate-800 dark:text-slate-200">
                Shipping Address:
              </Typography>
              <Typography className="text-slate-600 dark:text-slate-400">
                {customerName} • {customerMobile}<br />
                {street}, {city}, {state} - {zipCode}
              </Typography>
            </Paper>

            <Paper className="p-4 rounded-2xl border space-y-3">
              <Typography variant="subtitle2" className="font-bold">
                Order Items ({cartItems.length}):
              </Typography>
              {cartItems.map((item, idx) => (
                <Box key={idx} className="flex justify-between items-center text-xs border-b pb-2">
                  <span>{item.product.name} (x{item.quantity}) • Size: {item.selectedSize}</span>
                  <strong className="text-blue-600">₹{(item.product.price * item.quantity).toLocaleString('en-IN')}</strong>
                </Box>
              ))}

              <Box className="pt-2 text-xs space-y-1">
                <Box className="flex justify-between"><span>Subtotal</span><span>₹{subtotal.toLocaleString('en-IN')}</span></Box>
                <Box className="flex justify-between"><span>GST Tax (5%)</span><span>₹{tax.toLocaleString('en-IN')}</span></Box>
                <Box className="flex justify-between"><span>Shipping</span><span>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span></Box>
                <Divider className="my-1" />
                <Box className="flex justify-between text-base font-extrabold text-slate-900 dark:text-white pt-1">
                  <span>Total Pay</span>
                  <span className="text-blue-600">₹{total.toLocaleString('en-IN')}</span>
                </Box>
              </Box>
            </Paper>

            <Box className="flex justify-between pt-4">
              <Button onClick={handleBackStep} color="inherit" className="font-bold">Back</Button>
              <Button
                variant="contained"
                color="success"
                disabled={submitting}
                onClick={handlePlaceOrder}
                className="font-bold py-3 px-8 text-base shadow-lg"
              >
                {submitting ? <CircularProgress size={24} color="inherit" /> : `Pay & Place Order (₹${total.toLocaleString('en-IN')})`}
              </Button>
            </Box>
          </Box>
        )}

        {/* STEP 3: Order Confirmation */}
        {activeStep === 3 && confirmedOrder && (
          <Box className="text-center py-8 space-y-4 max-w-md mx-auto">
            <CheckCircle size={64} className="mx-auto text-emerald-500 animate-bounce" />
            <Typography variant="h5" className="font-extrabold text-slate-900 dark:text-white">
              Order Placed Successfully!
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Order Reference ID: <strong className="text-blue-600 font-mono text-base">{confirmedOrder.orderId}</strong>
            </Typography>

            <Alert severity="success" className="text-left rounded-2xl text-xs">
              Confirmation notification sent to {confirmedOrder.customerEmail} & mobile SMS tracking active.
            </Alert>

            <Button
              variant="contained"
              onClick={onBackToShop}
              className="font-bold py-3 px-8 rounded-xl"
            >
              Return to Catalog
            </Button>
          </Box>
        )}
      </Paper>
    </Container>
  );
};
