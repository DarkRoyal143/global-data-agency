// ===== INVOICE GENERATOR =====

class InvoiceGenerator {
    constructor() {
        this.invoiceCounter = this.getLastInvoiceNumber() || 1000;
    }
    
    // Generate unique invoice ID
    generateInvoiceId(clientName, service) {
        const date = new Date();
        const year = date.getFullYear().toString().substr(-2);
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const day = date.getDate().toString().padStart(2, '0');
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        
        // Format: INV-YYMMDD-XXXX
        const invoiceId = `INV-${year}${month}${day}-${random}`;
        
        // Store in local storage for demo
        this.saveInvoice(invoiceId, clientName, service);
        
        return invoiceId;
    }
    
    // Save invoice to localStorage (CRM-ready structure)
    saveInvoice(invoiceId, clientName, service, amount = 0) {
        const invoice = {
            id: invoiceId,
            clientName: clientName,
            service: service,
            amount: amount,
            date: new Date().toISOString(),
            status: 'pending',
            paymentMethod: 'razorpay'
        };
        
        // Get existing invoices
        let invoices = JSON.parse(localStorage.getItem('invoices')) || [];
        invoices.push(invoice);
        localStorage.setItem('invoices', JSON.stringify(invoices));
        
        // Trigger webhook placeholder
        this.triggerWebhook(invoice);
        
        return invoice;
    }
    
    // Webhook placeholder (for CRM integration)
    triggerWebhook(invoiceData) {
        console.log('Webhook triggered:', invoiceData);
        // Here you would send to your CRM endpoint
        // fetch('https://your-crm.com/webhook', {
        //     method: 'POST',
        //     body: JSON.stringify(invoiceData)
        // });
    }
    
    // Generate PDF invoice (placeholder)
    generatePDF(invoiceId) {
        console.log(`Generating PDF for invoice: ${invoiceId}`);
        // In production, use jsPDF or similar
        alert(`PDF invoice ${invoiceId} would be generated here`);
    }
    
    // Get last invoice number from localStorage
    getLastInvoiceNumber() {
        const invoices = JSON.parse(localStorage.getItem('invoices')) || [];
        if (invoices.length === 0) return 1000;
        
        // Extract number from last invoice ID
        const lastId = invoices[invoices.length - 1].id;
        const match = lastId.match(/-(\d+)$/);
        return match ? parseInt(match[1]) : 1000;
    }
    
    // Format currency
    formatCurrency(amount, currency = 'USD') {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency
        }).format(amount);
    }
    
    // Send email confirmation (placeholder)
    sendEmailConfirmation(email, invoiceId, amount) {
        console.log(`Sending email to ${email} for invoice ${invoiceId}`);
        // Integration with email service would go here
    }
}

// Initialize invoice generator
const invoiceGen = new InvoiceGenerator();

// Export for use in other files
window.invoiceGen = invoiceGen;

// Example usage on form submit
document.addEventListener('DOMContentLoaded', () => {
    const orderForm = document.getElementById('orderForm');
    if (orderForm) {
        orderForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const formData = new FormData(orderForm);
            const clientName = formData.get('name');
            const email = formData.get('email');
            const service = formData.get('service');
            const amount = formData.get('budget');
            
            // Generate invoice
            const invoiceId = invoiceGen.generateInvoiceId(clientName, service);
            
            // Show invoice ID on page
            const invoiceDisplay = document.getElementById('invoiceDisplay');
            if (invoiceDisplay) {
                invoiceDisplay.innerHTML = `
                    <div class="invoice-success">
                        <i class="fas fa-check-circle"></i>
                        <h3>Invoice Generated</h3>
                        <p>Invoice ID: <strong>${invoiceId}</strong></p>
                        <p>Amount: ${invoiceGen.formatCurrency(amount)}</p>
                        <button onclick="invoiceGen.generatePDF('${invoiceId}')" class="btn btn-primary">
                            Download PDF
                        </button>
                    </div>
                `;
            }
            
            // Send email confirmation
            invoiceGen.sendEmailConfirmation(email, invoiceId, amount);
        });
    }
});