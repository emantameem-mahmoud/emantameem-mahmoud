// Certificate Management System
class CertificateManager {
    constructor() {
        this.init();
        this.loadSavedCertificates();
    }

    init() {
        // Get form elements
        this.form = document.getElementById('parentForm');
        this.generateBtn = document.getElementById('generateBtn');
        this.printBtn = document.getElementById('printBtn');
        this.pdfBtn = document.getElementById('pdfBtn');

        // Get input fields
        this.parentNameInput = document.getElementById('parentName');
        this.studentNameInput = document.getElementById('studentName');
        this.studentGradeInput = document.getElementById('studentGrade');
        this.certificateDateInput = document.getElementById('certificateDate');
        this.certificateReasonInput = document.getElementById('certificateReason');
        this.issuerNameInput = document.getElementById('issuerName');
        this.issuerTitleInput = document.getElementById('issuerTitle');

        // Get preview elements
        this.previewParentName = document.getElementById('preview-parentName');
        this.previewStudentName = document.getElementById('preview-studentName');
        this.previewStudentGrade = document.getElementById('preview-studentGrade');
        this.previewReason = document.getElementById('preview-reason');
        this.previewDate = document.getElementById('preview-date');
        this.previewIssuerName = document.getElementById('preview-issuerName');
        this.previewIssuerTitle = document.getElementById('preview-issuerTitle');

        // Set default date to today
        const today = new Date().toISOString().split('T')[0];
        this.certificateDateInput.value = today;

        // Attach event listeners
        this.attachEventListeners();
    }

    attachEventListeners() {
        // Real-time preview update
        this.parentNameInput.addEventListener('input', () => this.updatePreview());
        this.studentNameInput.addEventListener('input', () => this.updatePreview());
        this.studentGradeInput.addEventListener('input', () => this.updatePreview());
        this.certificateDateInput.addEventListener('change', () => this.updatePreview());
        this.certificateReasonInput.addEventListener('input', () => this.updatePreview());
        this.issuerNameInput.addEventListener('input', () => this.updatePreview());
        this.issuerTitleInput.addEventListener('input', () => this.updatePreview());

        // Button actions
        this.generateBtn.addEventListener('click', () => this.generateCertificate());
        this.printBtn.addEventListener('click', () => this.printCertificate());
        this.pdfBtn.addEventListener('click', () => this.saveToPDF());

        // Form reset
        this.form.addEventListener('reset', () => {
            setTimeout(() => {
                const today = new Date().toISOString().split('T')[0];
                this.certificateDateInput.value = today;
                this.resetPreview();
            }, 10);
        });
    }

    updatePreview() {
        const parentName = this.parentNameInput.value || '_______________';
        const studentName = this.studentNameInput.value || '_______________';
        const studentGrade = this.studentGradeInput.value || '_______________';
        const certificateDate = this.certificateDateInput.value ? this.formatDate(this.certificateDateInput.value) : '_______________';
        const reason = this.certificateReasonInput.value || '_______________';
        const issuerName = this.issuerNameInput.value || '_______________';
        const issuerTitle = this.issuerTitleInput.value || '_______________';

        this.previewParentName.textContent = `السيد/ة: ${parentName}`;
        this.previewStudentName.textContent = `ولي أمر الطالب/ة: ${studentName}`;
        this.previewStudentGrade.textContent = `الصف: ${studentGrade}`;
        this.previewReason.textContent = reason;
        this.previewDate.textContent = `التاريخ: ${certificateDate}`;
        this.previewIssuerName.textContent = issuerName;
        this.previewIssuerTitle.textContent = issuerTitle;
    }

    resetPreview() {
        this.previewParentName.textContent = 'السيد/ة: _______________';
        this.previewStudentName.textContent = 'ولي أمر الطالب/ة: _______________';
        this.previewStudentGrade.textContent = 'الصف: _______________';
        this.previewReason.textContent = '_______________';
        this.previewDate.textContent = 'التاريخ: _______________';
        this.previewIssuerName.textContent = '_______________';
        this.previewIssuerTitle.textContent = '_______________';
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return date.toLocaleDateString('ar-SA', options);
    }

    generateCertificate() {
        if (!this.form.checkValidity()) {
            this.form.reportValidity();
            return;
        }

        this.updatePreview();

        // Save certificate to local storage
        const certificateData = this.getCertificateData();
        this.saveCertificate(certificateData);

        // Show success message
        this.showMessage('تم إنشاء الشهادة بنجاح!', 'success');

        // Scroll to preview
        document.querySelector('.preview-section').scrollIntoView({ behavior: 'smooth' });
    }

    getCertificateData() {
        return {
            id: Date.now(),
            parentName: this.parentNameInput.value,
            studentName: this.studentNameInput.value,
            studentGrade: this.studentGradeInput.value,
            certificateDate: this.certificateDateInput.value,
            reason: this.certificateReasonInput.value,
            issuerName: this.issuerNameInput.value,
            issuerTitle: this.issuerTitleInput.value,
            createdAt: new Date().toISOString()
        };
    }

    saveCertificate(data) {
        let certificates = this.getSavedCertificates();
        certificates.unshift(data);

        // Keep only last 20 certificates
        if (certificates.length > 20) {
            certificates = certificates.slice(0, 20);
        }

        localStorage.setItem('certificates', JSON.stringify(certificates));
        this.loadSavedCertificates();
    }

    getSavedCertificates() {
        const saved = localStorage.getItem('certificates');
        return saved ? JSON.parse(saved) : [];
    }

    loadSavedCertificates() {
        const certificates = this.getSavedCertificates();
        const savedList = document.getElementById('savedList');

        if (certificates.length === 0) {
            savedList.innerHTML = '<p class="empty-message">لا توجد شهادات محفوظة بعد. قم بإدخال البيانات وحفظها.</p>';
            return;
        }

        savedList.innerHTML = certificates.map(cert => `
            <div class="saved-item" data-id="${cert.id}">
                <h3>${cert.parentName}</h3>
                <p><strong>الطالب/ة:</strong> ${cert.studentName}</p>
                <p><strong>الصف:</strong> ${cert.studentGrade}</p>
                <p><strong>التاريخ:</strong> ${this.formatDate(cert.certificateDate)}</p>
                <div class="actions">
                    <button onclick="certificateManager.loadCertificate(${cert.id})" class="load-btn">تحميل</button>
                    <button onclick="certificateManager.printSavedCertificate(${cert.id})" class="print-btn">طباعة</button>
                    <button onclick="certificateManager.deleteCertificate(${cert.id})" class="delete-btn">حذف</button>
                </div>
            </div>
        `).join('');
    }

    loadCertificate(id) {
        const certificates = this.getSavedCertificates();
        const cert = certificates.find(c => c.id === id);

        if (cert) {
            this.parentNameInput.value = cert.parentName;
            this.studentNameInput.value = cert.studentName;
            this.studentGradeInput.value = cert.studentGrade;
            this.certificateDateInput.value = cert.certificateDate;
            this.certificateReasonInput.value = cert.reason;
            this.issuerNameInput.value = cert.issuerName;
            this.issuerTitleInput.value = cert.issuerTitle;

            this.updatePreview();
            window.scrollTo({ top: 0, behavior: 'smooth' });
            this.showMessage('تم تحميل الشهادة بنجاح!', 'success');
        }
    }

    deleteCertificate(id) {
        if (confirm('هل أنت متأكد من حذف هذه الشهادة؟')) {
            let certificates = this.getSavedCertificates();
            certificates = certificates.filter(c => c.id !== id);
            localStorage.setItem('certificates', JSON.stringify(certificates));
            this.loadSavedCertificates();
            this.showMessage('تم حذف الشهادة بنجاح!', 'success');
        }
    }

    printSavedCertificate(id) {
        this.loadCertificate(id);
        setTimeout(() => {
            this.printCertificate();
        }, 500);
    }

    printCertificate() {
        if (!this.form.checkValidity()) {
            this.form.reportValidity();
            return;
        }

        this.updatePreview();

        // Wait a bit for preview to update, then print
        setTimeout(() => {
            window.print();
        }, 300);
    }

    async saveToPDF() {
        if (!this.form.checkValidity()) {
            this.form.reportValidity();
            return;
        }

        this.updatePreview();

        try {
            // Show loading message
            this.showMessage('جاري إنشاء ملف PDF...', 'info');

            const element = document.querySelector('.certificate');
            const parentName = this.parentNameInput.value;

            const opt = {
                margin: 0,
                filename: `شهادة_${parentName}_${Date.now()}.pdf`,
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: {
                    scale: 2,
                    useCORS: true,
                    allowTaint: true,
                    scrollY: 0,
                    scrollX: 0
                },
                jsPDF: {
                    unit: 'mm',
                    format: 'a4',
                    orientation: 'portrait'
                }
            };

            // Generate PDF
            await html2pdf().set(opt).from(element).save();

            this.showMessage('تم حفظ ملف PDF بنجاح!', 'success');
        } catch (error) {
            console.error('Error generating PDF:', error);
            this.showMessage('حدث خطأ أثناء إنشاء ملف PDF. يرجى المحاولة مرة أخرى.', 'error');
        }
    }

    showMessage(message, type = 'info') {
        // Remove existing messages
        const existingMessages = document.querySelectorAll('.toast-message');
        existingMessages.forEach(msg => msg.remove());

        // Create message element
        const messageEl = document.createElement('div');
        messageEl.className = `toast-message toast-${type}`;
        messageEl.textContent = message;

        // Style the message
        messageEl.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 25px;
            border-radius: 8px;
            color: white;
            font-weight: bold;
            z-index: 10000;
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
            animation: slideIn 0.3s ease;
        `;

        // Set background color based on type
        const colors = {
            success: '#48bb78',
            error: '#f56565',
            info: '#4299e1'
        };
        messageEl.style.backgroundColor = colors[type] || colors.info;

        // Add animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from {
                    transform: translateX(400px);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(style);

        // Add to page
        document.body.appendChild(messageEl);

        // Remove after 3 seconds
        setTimeout(() => {
            messageEl.style.animation = 'slideIn 0.3s ease reverse';
            setTimeout(() => {
                messageEl.remove();
                style.remove();
            }, 300);
        }, 3000);
    }
}

// Initialize the certificate manager when the page loads
let certificateManager;
document.addEventListener('DOMContentLoaded', () => {
    certificateManager = new CertificateManager();
});
