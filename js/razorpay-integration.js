// ===== RAZORPAY INTEGRATION =====

// Configuration
const RAZORPAY_CONFIG = {
    key: 'rzp_test_SHcKfnhyNGaKbD', // Replace with your actual key
    companyName: 'Global Data Entry Agency',
    image: 'https://yourdomain.com/logo.png',
    themeColor: '#0e6b4e'
};

class RazorpayPayment {
    constructor() {
        this.loadRazorpayScript();
    }
    
    // Load Razorpay script dynamically
    loadRazorpayScript() {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.onload = resolve;
            script.onerror = reject;
            document.body.appendChild(script);
        });
    }
    
    // Initialize payment
    async initiatePayment(amount, planName, customerDetails) {
        try {
            await this.loadRazorpayScript();
            
            const options = {
                key: RAZORPAY_CONFIG.key,
                amount: amount * 100, // Convert to smallest currency unit (paise for INR, cents for USD)
                currency: 'USD',
                name: RAZORPAY_CONFIG.companyName,
                description: planName,
                image: RAZORPAY_CONFIG.image,
                handler: this.paymentSuccessHandler,
                prefill: {
                    name: customerDetails.name || '',
                    email: customerDetails.email || '',
                    contact: customerDetails.phone || ''
                },
                notes: {
                    address: 'Corporate Office',
                    plan: planName,
                    customerType: customerDetails.type || 'new'
                },
                theme: {
                    color: RAZORPAY_CONFIG.themeColor
                },
                modal: {
                    ondismiss: function() {
                        console.log('Payment modal closed');
                    }
                }
            };
            
            const razorpay = new Razorpay(options);
            razorpay.open();
            
        } catch (error) {
            console.error('Failed to load Razorpay:', error);
            alert('Payment system unavailable. Please try again later.');
        }
    }
    
    // Payment success handler
    paymentSuccessHandler(response) {
        console.log('Payment successful:', response);
        
        // Store payment info
        const paymentData = {
            paymentId: response.razorpay_payment_id,
            orderId: response.razorpay_order_id,
            signature: response.razorpay_signature,
            timestamp: new Date().toISOString()
        };
        
        // Save to localStorage (CRM-ready)
        let payments = JSON.parse(localStorage.getItem('payments')) || [];
        payments.push(paymentData);
        localStorage.setItem('payments', JSON.stringify(payments));
        
        // Trigger webhook
        triggerPaymentWebhook(paymentData);
        
        // Show success message
        showPaymentSuccess(paymentData);
    }
    
    // Create order via backend (placeholder)
    async createOrder(amount, currency = 'USD') {
        // In production, this should call your backend
        // which then calls Razorpay API
        console.log(`Creating order for ${amount} ${currency}`);
        
        // Mock response
        return {
            id: 'order_' + Math.random().toString(36).substr(2, 9),
            amount: amount * 100,
            currency: currency
        };
    }
}

// Webhook trigger for CRM
function triggerPaymentWebhook(paymentData) {
    console.log('Payment webhook triggered:', paymentData);
    
    // Placeholder for actual webhook
    // fetch('https://your-crm.com/webhook/payment', {
    //     method: 'POST',
    //     headers: {
    //         'Content-Type': 'application/json',
    //     },
    //     body: JSON.stringify({
    //         event: 'payment.success',
    //         data: paymentData
    //     })
    // });
}

// Show payment success message
function showPaymentSuccess(paymentData) {
    const container = document.getElementById('paymentStatus');
    if (container) {
        container.innerHTML = `
            <div class="payment-success">
                <i class="fas fa-check-circle"></i>
                <h3>Payment Successful!</h3>
                <p>Payment ID: ${paymentData.paymentId}</p>
                <p>We've sent a confirmation to your email.</p>
                <button onclick="window.invoiceGen.generatePDF('${paymentData.paymentId}')" 
                        class="btn btn-primary">
                    Download Invoice
                </button>
            </div>
        `;
    }
    
    // Auto-redirect to thank you page
    setTimeout(() => {
        window.location.href = 'thank-you.html?payment_id=' + paymentData.paymentId;
    }, 3000);
}

// Initialize payment on button click
document.addEventListener('DOMContentLoaded', () => {
    const payment = new RazorpayPayment();
    
    // Attach to all payment buttons
    document.querySelectorAll('.razorpay-pay-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            e.preventDefault();
            
            const amount = btn.getAttribute('data-amount');
            const plan = btn.getAttribute('data-plan');
            
            // Get customer details from form or prompt
            const customerDetails = {
                name: document.getElementById('customerName')?.value || 'Test Customer',
                email: document.getElementById('customerEmail')?.value || 'test@example.com',
                phone: document.getElementById('customerPhone')?.value || '9999999999',
                type: 'web'
            };
            
            await payment.initiatePayment(amount, plan, customerDetails);
        });
    });
});