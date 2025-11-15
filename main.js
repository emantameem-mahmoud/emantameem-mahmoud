// Task Management Application - Main JavaScript File
// Comprehensive functionality for form management, data visualization, and user interactions

// ============================================================================
// GLOBAL VARIABLES AND CONFIGURATION
// ============================================================================

let formsData = [];
let currentForm = null;
let currentView = 'grid';
let charts = {};

// Sample data for demonstration
const sampleForms = [
    {
        id: 'form_001',
        title: 'طلب إجازة إدارية',
        description: 'نموذج طلب إجازة للموظفين الإداريين',
        type: 'administrative',
        status: 'approved',
        createdAt: '2024-01-15',
        updatedAt: '2024-01-20',
        createdBy: 'أحمد محمد',
        fields: [
            { type: 'text', label: 'اسم الموظف', value: 'أحمد محمد', required: true },
            { type: 'select', label: 'نوع الإجازة', value: 'إجازة سنوية', options: ['إجازة سنوية', 'إجازة مرضية', 'إجازة عارضة'] },
            { type: 'date', label: 'تاريخ البداية', value: '2024-02-01', required: true },
            { type: 'date', label: 'تاريخ النهاية', value: '2024-02-10', required: true },
            { type: 'textarea', label: 'السبب', value: 'إجازة سنوية معتادة' }
        ],
        attachments: ['employee_id.pdf', 'vacation_request.pdf']
    },
    {
        id: 'form_002',
        title: 'طلب تدريب مهني',
        description: 'نموذج طلب المشاركة في دورة تدريبية',
        type: 'educational',
        status: 'pending',
        createdAt: '2024-01-18',
        updatedAt: '2024-01-18',
        createdBy: 'فاطمة علي',
        fields: [
            { type: 'text', label: 'اسم المتدرب', value: 'فاطمة علي', required: true },
            { type: 'text', label: 'القسم', value: 'قسم التطوير', required: true },
            { type: 'select', label: 'نوع التدريب', value: 'تدريب إداري', options: ['تدريب تقني', 'تدريب إداري', 'تدريب مهني'] },
            { type: 'text', label: 'اسم الدورة', value: 'إدارة المشاريع', required: true },
            { type: 'date', label: 'تاريخ الدورة', value: '2024-03-01', required: true }
        ],
        attachments: ['training_brochure.pdf']
    },
    {
        id: 'form_003',
        title: 'طلب شراء معدات',
        description: 'نموذج طلب شراء معدات مكتبية',
        type: 'administrative',
        status: 'draft',
        createdAt: '2024-01-20',
        updatedAt: '2024-01-20',
        createdBy: 'محمد حسن',
        fields: [
            { type: 'text', label: 'اسم القطعة', value: 'طابعة ليزر', required: true },
            { type: 'number', label: 'الكمية', value: '2', required: true },
            { type: 'text', label: 'المواصفات', value: 'طابعة ليزر ملونة' },
            { type: 'number', label: 'التكلفة التقديرية', value: '5000', required: true },
            { type: 'textarea', label: 'السبب', value: 'استبدال الطابعات القديمة' }
        ],
        attachments: []
    },
    {
        id: 'form_004',
        title: 'تقييم أداء الموظفين',
        description: 'نموذج تقييم الأداء السنوي',
        type: 'educational',
        status: 'approved',
        createdAt: '2024-01-10',
        updatedAt: '2024-01-25',
        createdBy: 'سارة أحمد',
        fields: [
            { type: 'text', label: 'اسم الموظف', value: 'سارة أحمد', required: true },
            { type: 'select', label: 'التقييم العام', value: 'ممتاز', options: ['ضعيف', 'متوسط', 'جيد', 'جيد جدا', 'ممتاز'] },
            { type: 'number', label: 'نقاط القوة', value: '85', required: true },
            { type: 'number', label: 'نقاط التحسين', value: '15', required: true },
            { type: 'textarea', label: 'ملاحظات', value: 'أداء ممتاز خلال العام' }
        ],
        attachments: ['performance_review.pdf']
    },
    {
        id: 'form_005',
        title: 'طلب نقل قسم',
        description: 'نموذج طلب النقل بين الأقسام',
        type: 'administrative',
        status: 'rejected',
        createdAt: '2024-01-22',
        updatedAt: '2024-01-23',
        createdBy: 'خالد يوسف',
        fields: [
            { type: 'text', label: 'اسم الموظف', value: 'خالد يوسف', required: true },
            { type: 'text', label: 'القسم الحالي', value: 'قسم المبيعات', required: true },
            { type: 'text', label: 'القسم المطلوب', value: 'قسم التسويق', required: true },
            { type: 'select', label: 'سبب النقل', value: 'تطوير مهني', options: ['تطوير مهني', 'ظروف شخصية', 'إعادة هيكلة'] },
            { type: 'textarea', label: 'التوضيح', value: 'الرغبة في تطوير المهارات التسويقية' }
        ],
        attachments: []
    }
];

// Initialize data from localStorage or use sample data
function initializeData() {
    const storedForms = localStorage.getItem('formsData');
    if (storedForms) {
        formsData = JSON.parse(storedForms);
    } else {
        formsData = sampleForms;
        saveToLocalStorage();
    }
}

// Save data to localStorage
function saveToLocalStorage() {
    localStorage.setItem('formsData', JSON.stringify(formsData));
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

function generateId() {
    return 'form_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-SA');
}

function getStatusColor(status) {
    const colors = {
        'draft': 'status-draft',
        'pending': 'status-pending',
        'approved': 'status-approved',
        'rejected': 'status-rejected'
    };
    return colors[status] || 'status-draft';
}

function getStatusText(status) {
    const texts = {
        'draft': 'مسودة',
        'pending': 'قيد المراجعة',
        'approved': 'معتمد',
        'rejected': 'مرفوض'
    };
    return texts[status] || 'غير محدد';
}

function showNotification(message, type = 'success') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `fixed top-20 right-4 z-50 p-4 rounded-lg shadow-lg transition-all duration-300 transform translate-x-full ${
        type === 'success' ? 'bg-green-500 text-white' : 
        type === 'error' ? 'bg-red-500 text-white' : 
        'bg-blue-500 text-white'
    }`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.classList.remove('translate-x-full');
    }, 100);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.classList.add('translate-x-full');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// ============================================================================
// DASHBOARD FUNCTIONS (INDEX.HTML)
// ============================================================================

function initializeDashboard() {
    if (!document.getElementById('typed-text')) return;
    
    // Initialize typed text animation
    const typed = new Typed('#typed-text', {
        strings: [
            'لوحة التحكم الذكية',
            'نظام إدارة المهام',
            'تحليلات شاملة',
            'تقارير دقيقة'
        ],
        typeSpeed: 80,
        backSpeed: 50,
        backDelay: 2000,
        loop: true,
        showCursor: true,
        cursorChar: '|'
    });
    
    // Initialize charts
    initializeDashboardCharts();
    
    // Update statistics
    updateDashboardStats();
    
    // Load recent activity
    loadRecentActivity();
    
    // Animate statistics cards
    animateStatsCards();
}

function initializeDashboardCharts() {
    // Submission Trends Chart
    const submissionChart = echarts.init(document.getElementById('submission-chart'));
    const submissionOption = {
        tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'cross' }
        },
        grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            containLabel: true
        },
        xAxis: {
            type: 'category',
            data: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو'],
            axisLabel: { color: '#6B7280' }
        },
        yAxis: {
            type: 'value',
            axisLabel: { color: '#6B7280' }
        },
        series: [{
            name: 'النماذج المقدمة',
            type: 'line',
            smooth: true,
            data: [45, 52, 38, 67, 73, 89],
            itemStyle: { color: '#3B82F6' },
            areaStyle: { color: 'rgba(59, 130, 246, 0.1)' }
        }]
    };
    submissionChart.setOption(submissionOption);
    charts.submission = submissionChart;
    
    // Department Performance Chart
    const departmentChart = echarts.init(document.getElementById('department-chart'));
    const departmentOption = {
        tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'shadow' }
        },
        grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            containLabel: true
        },
        xAxis: {
            type: 'category',
            data: ['الإدارة', 'التعليم', 'المالية', 'الموارد البشرية', 'التقنية'],
            axisLabel: { color: '#6B7280', rotate: 45 }
        },
        yAxis: {
            type: 'value',
            axisLabel: { color: '#6B7280' }
        },
        series: [{
            name: 'معدل الأداء',
            type: 'bar',
            data: [87, 92, 78, 85, 94],
            itemStyle: { 
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                    { offset: 0, color: '#10B981' },
                    { offset: 1, color: '#059669' }
                ])
            }
        }]
    };
    departmentChart.setOption(departmentOption);
    charts.department = departmentChart;
    
    // Status Distribution Chart
    const statusChart = echarts.init(document.getElementById('status-chart'));
    const statusOption = {
        tooltip: {
            trigger: 'item',
            formatter: '{a} <br/>{b}: {c} ({d}%)'
        },
        legend: {
            orient: 'horizontal',
            bottom: '0%',
            textStyle: { color: '#6B7280' }
        },
        series: [{
            name: 'حالات النماذج',
            type: 'pie',
            radius: ['40%', '70%'],
            center: ['50%', '45%'],
            data: [
                { value: 45, name: 'معتمد', itemStyle: { color: '#10B981' } },
                { value: 23, name: 'قيد المراجعة', itemStyle: { color: '#3B82F6' } },
                { value: 12, name: 'مسودة', itemStyle: { color: '#F59E0B' } },
                { value: 8, name: 'مرفوض', itemStyle: { color: '#EF4444' } }
            ],
            emphasis: {
                itemStyle: {
                    shadowBlur: 10,
                    shadowOffsetX: 0,
                    shadowColor: 'rgba(0, 0, 0, 0.5)'
                }
            }
        }]
    };
    statusChart.setOption(statusOption);
    charts.status = statusChart;
    
    // Make charts responsive
    window.addEventListener('resize', () => {
        Object.values(charts).forEach(chart => chart.resize());
    });
}

function updateDashboardStats() {
    const totalForms = formsData.length;
    const pendingForms = formsData.filter(form => form.status === 'pending').length;
    const approvedForms = formsData.filter(form => form.status === 'approved').length;
    const approvalRate = Math.round((approvedForms / totalForms) * 100);
    
    // Animate counter updates
    animateCounter('total-forms', totalForms);
    animateCounter('pending-forms', pendingForms);
    animateCounter('approval-rate', approvalRate, '%');
    
    // Update processing time (simulated)
    document.getElementById('processing-time').textContent = '2.3';
}

function animateCounter(elementId, targetValue, suffix = '') {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    let currentValue = 0;
    const increment = targetValue / 50;
    const timer = setInterval(() => {
        currentValue += increment;
        if (currentValue >= targetValue) {
            currentValue = targetValue;
            clearInterval(timer);
        }
        element.textContent = Math.floor(currentValue) + suffix;
    }, 30);
}

function loadRecentActivity() {
    const activityContainer = document.getElementById('recent-activity');
    if (!activityContainer) return;
    
    const recentForms = formsData
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
        .slice(0, 5);
    
    activityContainer.innerHTML = recentForms.map(form => `
        <div class="flex items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
            <div class="flex-shrink-0">
                <div class="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                    </svg>
                </div>
            </div>
            <div class="mr-4 flex-1">
                <p class="text-sm font-medium text-gray-900">${form.title}</p>
                <p class="text-sm text-gray-500">بواسطة ${form.createdBy} - ${getStatusText(form.status)}</p>
            </div>
            <div class="text-left text-sm text-gray-500">
                ${formatDate(form.updatedAt)}
            </div>
        </div>
    `).join('');
}

function animateStatsCards() {
    const cards = document.querySelectorAll('.stat-card');
    cards.forEach((card, index) => {
        anime({
            targets: card,
            translateY: [50, 0],
            opacity: [0, 1],
            duration: 800,
            delay: index * 200,
            easing: 'easeOutQuart'
        });
    });
}

// ============================================================================
// FORMS PAGE FUNCTIONS (FORMS.HTML)
// ============================================================================

function initializeFormsPage() {
    if (!document.getElementById('form-builder')) return;
    
    loadFormsList();
    setupFormBuilder();
    setupSearchAndFilters();
    setupFileUpload();
}

function loadFormsList() {
    const gridView = document.getElementById('grid-view');
    const tableBody = document.getElementById('forms-table-body');
    
    if (!gridView || !tableBody) return;
    
    // Grid view
    gridView.innerHTML = formsData.map(form => `
        <div class="form-card p-4 rounded-lg border cursor-pointer" onclick="editForm('${form.id}')">
            <div class="flex justify-between items-start mb-3">
                <h4 class="font-semibold text-gray-900 text-sm">${form.title}</h4>
                <span class="status-badge ${getStatusColor(form.status)}">${getStatusText(form.status)}</span>
            </div>
            <p class="text-sm text-gray-600 mb-3">${form.description}</p>
            <div class="flex justify-between items-center text-xs text-gray-500">
                <span>${form.type === 'educative' ? 'تربوي' : 'إداري'}</span>
                <span>${formatDate(form.createdAt)}</span>
            </div>
        </div>
    `).join('');
    
    // Table view
    tableBody.innerHTML = formsData.map(form => `
        <tr class="table-row cursor-pointer" onclick="editForm('${form.id}')">
            <td class="px-3 py-2">
                <div class="text-sm font-medium text-gray-900">${form.title}</div>
                <div class="text-sm text-gray-500">${form.createdBy}</div>
            </td>
            <td class="px-3 py-2">
                <span class="status-badge ${getStatusColor(form.status)}">${getStatusText(form.status)}</span>
            </td>
            <td class="px-3 py-2 text-sm text-gray-500">
                <button onclick="event.stopPropagation(); editForm('${form.id}')" class="text-blue-600 hover:text-blue-800 ml-2">تعديل</button>
                <button onclick="event.stopPropagation(); deleteForm('${form.id}')" class="text-red-600 hover:text-red-800">حذف</button>
            </td>
        </tr>
    `).join('');
}

function setupFormBuilder() {
    // Initialize with empty form or load existing form
    if (currentForm) {
        loadForm(currentForm);
    } else {
        createNewForm();
    }
}

function createNewForm() {
    currentForm = {
        id: generateId(),
        title: '',
        description: '',
        type: 'administrative',
        status: 'draft',
        createdAt: new Date().toISOString().split('T')[0],
        updatedAt: new Date().toISOString().split('T')[0],
        createdBy: 'المستخدم الحالي',
        fields: [],
        attachments: []
    };
    
    // Clear form builder
    document.getElementById('form-title').value = '';
    document.getElementById('form-description').value = '';
    document.getElementById('form-fields').innerHTML = '';
    
    showNotification('تم إنشاء نموذج جديد', 'success');
}

function addField(type) {
    const fieldsContainer = document.getElementById('form-fields');
    const fieldId = 'field_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    
    const fieldTemplates = {
        text: `
            <div class="field-item border rounded-lg p-4 bg-white" data-field-id="${fieldId}">
                <div class="flex justify-between items-center mb-2">
                    <label class="block text-sm font-medium text-gray-700">حقل نصي</label>
                    <button onclick="removeField('${fieldId}')" class="text-red-500 hover:text-red-700">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                        </svg>
                    </button>
                </div>
                <input type="text" placeholder="عنوان الحقل" class="editable-field w-full p-2 border rounded mb-2">
                <input type="text" placeholder="نص توضيحي" class="editable-field w-full p-2 border rounded">
            </div>
        `,
        email: `
            <div class="field-item border rounded-lg p-4 bg-white" data-field-id="${fieldId}">
                <div class="flex justify-between items-center mb-2">
                    <label class="block text-sm font-medium text-gray-700">بريد إلكتروني</label>
                    <button onclick="removeField('${fieldId}')" class="text-red-500 hover:text-red-700">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                        </svg>
                    </button>
                </div>
                <input type="text" placeholder="عنوان الحقل" class="editable-field w-full p-2 border rounded mb-2">
                <input type="email" placeholder="example@domain.com" class="editable-field w-full p-2 border rounded">
            </div>
        `,
        number: `
            <div class="field-item border rounded-lg p-4 bg-white" data-field-id="${fieldId}">
                <div class="flex justify-between items-center mb-2">
                    <label class="block text-sm font-medium text-gray-700">رقمي</label>
                    <button onclick="removeField('${fieldId}')" class="text-red-500 hover:text-red-700">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                        </svg>
                    </button>
                </div>
                <input type="text" placeholder="عنوان الحقل" class="editable-field w-full p-2 border rounded mb-2">
                <input type="number" placeholder="0" class="editable-field w-full p-2 border rounded">
            </div>
        `,
        date: `
            <div class="field-item border rounded-lg p-4 bg-white" data-field-id="${fieldId}">
                <div class="flex justify-between items-center mb-2">
                    <label class="block text-sm font-medium text-gray-700">تاريخ</label>
                    <button onclick="removeField('${fieldId}')" class="text-red-500 hover:text-red-700">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                        </svg>
                    </button>
                </div>
                <input type="text" placeholder="عنوان الحقل" class="editable-field w-full p-2 border rounded mb-2">
                <input type="date" class="editable-field w-full p-2 border rounded">
            </div>
        `,
        select: `
            <div class="field-item border rounded-lg p-4 bg-white" data-field-id="${fieldId}">
                <div class="flex justify-between items-center mb-2">
                    <label class="block text-sm font-medium text-gray-700">قائمة منسدلة</label>
                    <button onclick="removeField('${fieldId}')" class="text-red-500 hover:text-red-700">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                        </svg>
                    </button>
                </div>
                <input type="text" placeholder="عنوان الحقل" class="editable-field w-full p-2 border rounded mb-2">
                <select class="editable-field w-full p-2 border rounded mb-2">
                    <option>خيار 1</option>
                    <option>خيار 2</option>
                    <option>خيار 3</option>
                </select>
                <input type="text" placeholder="خيارات مفصولة بفواصل" class="editable-field w-full p-2 border rounded text-sm">
            </div>
        `,
        textarea: `
            <div class="field-item border rounded-lg p-4 bg-white" data-field-id="${fieldId}">
                <div class="flex justify-between items-center mb-2">
                    <label class="block text-sm font-medium text-gray-700">مساحة نصية</label>
                    <button onclick="removeField('${fieldId}')" class="text-red-500 hover:text-red-700">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                        </svg>
                    </button>
                </div>
                <input type="text" placeholder="عنوان الحقل" class="editable-field w-full p-2 border rounded mb-2">
                <textarea placeholder="نص توضيحي" rows="3" class="editable-field w-full p-2 border rounded resize-none"></textarea>
            </div>
        `,
        file: `
            <div class="field-item border rounded-lg p-4 bg-white" data-field-id="${fieldId}">
                <div class="flex justify-between items-center mb-2">
                    <label class="block text-sm font-medium text-gray-700">مرفق</label>
                    <button onclick="removeField('${fieldId}')" class="text-red-500 hover:text-red-700">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                        </svg>
                    </button>
                </div>
                <input type="text" placeholder="عنوان الحقل" class="editable-field w-full p-2 border rounded mb-2">
                <div class="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                    <svg class="mx-auto h-8 w-8 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                        <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                    <p class="mt-2 text-xs text-gray-600">اختر ملف</p>
                </div>
            </div>
        `
    };
    
    fieldsContainer.insertAdjacentHTML('beforeend', fieldTemplates[type]);
    
    // Animate the new field
    const newField = fieldsContainer.lastElementChild;
    anime({
        targets: newField,
        opacity: [0, 1],
        translateY: [20, 0],
        duration: 500,
        easing: 'easeOutQuart'
    });
    
    showNotification(`تم إضافة حقل ${type}`, 'success');
}

function removeField(fieldId) {
    const fieldElement = document.querySelector(`[data-field-id="${fieldId}"]`);
    if (fieldElement) {
        anime({
            targets: fieldElement,
            opacity: [1, 0],
            translateX: [0, -100],
            duration: 300,
            easing: 'easeInQuart',
            complete: () => {
                fieldElement.remove();
                showNotification('تم حذف الحقل', 'success');
            }
        });
    }
}

function saveForm() {
    if (!currentForm) return;
    
    // Collect form data
    currentForm.title = document.getElementById('form-title').value;
    currentForm.description = document.getElementById('form-description').value;
    currentForm.updatedAt = new Date().toISOString().split('T')[0];
    
    // Collect field data
    const fieldItems = document.querySelectorAll('.field-item');
    currentForm.fields = Array.from(fieldItems).map(item => {
        const inputs = item.querySelectorAll('input, select, textarea');
        return {
            type: item.dataset.fieldType || 'text',
            label: inputs[0]?.value || '',
            value: inputs[1]?.value || '',
            required: false
        };
    });
    
    // Save to formsData
    const existingIndex = formsData.findIndex(form => form.id === currentForm.id);
    if (existingIndex >= 0) {
        formsData[existingIndex] = currentForm;
    } else {
        formsData.push(currentForm);
    }
    
    saveToLocalStorage();
    loadFormsList();
    showNotification('تم حفظ النموذج بنجاح', 'success');
}

function editForm(formId) {
    const form = formsData.find(f => f.id === formId);
    if (form) {
        currentForm = { ...form };
        loadForm(currentForm);
        showNotification('تم تحميل النموذج للتعديل', 'success');
    }
}

function loadForm(form) {
    document.getElementById('form-title').value = form.title || '';
    document.getElementById('form-description').value = form.description || '';
    
    // Clear existing fields
    document.getElementById('form-fields').innerHTML = '';
    
    // Load form fields
    if (form.fields && form.fields.length > 0) {
        form.fields.forEach(field => {
            addField(field.type || 'text');
        });
    }
}

function deleteForm(formId) {
    if (confirm('هل أنت متأكد من حذف هذا النموذج؟')) {
        formsData = formsData.filter(form => form.id !== formId);
        saveToLocalStorage();
        loadFormsList();
        showNotification('تم حذف النموذج', 'success');
    }
}

function previewForm() {
    const modal = document.getElementById('preview-modal');
    const content = document.getElementById('preview-content');
    
    if (!modal || !content) return;
    
    // Generate preview content
    const title = document.getElementById('form-title').value;
    const description = document.getElementById('form-description').value;
    const fields = document.querySelectorAll('.field-item');
    
    let previewHTML = `
        <div class="bg-white p-6 rounded-lg">
            <h2 class="text-2xl font-bold text-gray-900 mb-2">${title}</h2>
            <p class="text-gray-600 mb-6">${description}</p>
            <form class="space-y-4">
    `;
    
    fields.forEach(field => {
        const inputs = field.querySelectorAll('input, select, textarea');
        const label = inputs[0]?.value || 'حقل بدون عنوان';
        const inputElement = inputs[1];
        
        if (inputElement) {
            previewHTML += `
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">${label}</label>
                    ${inputElement.outerHTML.replace('editable-field', '')}
                </div>
            `;
        }
    });
    
    previewHTML += `
                <div class="flex gap-2 pt-4">
                    <button type="button" class="px-4 py-2 bg-blue-600 text-white rounded-lg">إرسال</button>
                    <button type="button" class="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg">إلغاء</button>
                </div>
            </form>
        </div>
    `;
    
    content.innerHTML = previewHTML;
    modal.classList.remove('hidden');
}

function closePreview() {
    const modal = document.getElementById('preview-modal');
    if (modal) {
        modal.classList.add('hidden');
    }
}

function printForm() {
    window.print();
}

function setupSearchAndFilters() {
    const searchInput = document.getElementById('search-input');
    const statusFilter = document.getElementById('status-filter');
    const typeFilter = document.getElementById('type-filter');
    
    if (searchInput) {
        searchInput.addEventListener('input', filterForms);
    }
    if (statusFilter) {
        statusFilter.addEventListener('change', filterForms);
    }
    if (typeFilter) {
        typeFilter.addEventListener('change', filterForms);
    }
}

function filterForms() {
    const searchTerm = document.getElementById('search-input')?.value.toLowerCase() || '';
    const statusFilter = document.getElementById('status-filter')?.value || '';
    const typeFilter = document.getElementById('type-filter')?.value || '';
    
    const filteredForms = formsData.filter(form => {
        const matchesSearch = form.title.toLowerCase().includes(searchTerm) || 
                            form.description.toLowerCase().includes(searchTerm);
        const matchesStatus = !statusFilter || form.status === statusFilter;
        const matchesType = !typeFilter || form.type === typeFilter;
        
        return matchesSearch && matchesStatus && matchesType;
    });
    
    // Update displayed forms (simplified version)
    loadFormsList();
}

function resetFilters() {
    const searchInput = document.getElementById('search-input');
    const statusFilter = document.getElementById('status-filter');
    const typeFilter = document.getElementById('type-filter');
    
    if (searchInput) searchInput.value = '';
    if (statusFilter) statusFilter.value = '';
    if (typeFilter) typeFilter.value = '';
    
    loadFormsList();
}

function toggleView() {
    const gridView = document.getElementById('grid-view');
    const tableView = document.getElementById('table-view');
    const viewIcon = document.getElementById('view-icon');
    
    if (currentView === 'grid') {
        gridView.classList.add('hidden');
        tableView.classList.remove('hidden');
        viewIcon.innerHTML = '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/>';
        currentView = 'table';
    } else {
        gridView.classList.remove('hidden');
        tableView.classList.add('hidden');
        viewIcon.innerHTML = '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 10h16M4 14h16M4 18h16"/>';
        currentView = 'grid';
    }
}

function setupFileUpload() {
    const fileUploadArea = document.getElementById('file-upload-area');
    const fileInput = document.getElementById('file-input');
    
    if (fileUploadArea && fileInput) {
        fileUploadArea.addEventListener('dragover', handleDragOver);
        fileUploadArea.addEventListener('drop', handleFileDrop);
    }
}

function handleDragOver(event) {
    event.preventDefault();
    event.currentTarget.classList.add('drag-over');
}

function handleFileDrop(event) {
    event.preventDefault();
    event.currentTarget.classList.remove('drag-over');
    
    const files = event.dataTransfer.files;
    handleFileUpload({ target: { files } });
}

function handleFileUpload(event) {
    const files = Array.from(event.target.files);
    const uploadedFilesContainer = document.getElementById('uploaded-files');
    
    files.forEach(file => {
        const fileElement = document.createElement('div');
        fileElement.className = 'flex items-center justify-between p-2 bg-gray-100 rounded-lg';
        fileElement.innerHTML = `
            <div class="flex items-center">
                <svg class="w-5 h-5 text-blue-500 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                </svg>
                <span class="text-sm text-gray-700">${file.name}</span>
            </div>
            <button onclick="this.parentElement.remove()" class="text-red-500 hover:text-red-700">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                </svg>
            </button>
        `;
        uploadedFilesContainer.appendChild(fileElement);
    });
    
    // Update current form attachments
    if (currentForm) {
        files.forEach(file => {
            if (!currentForm.attachments.includes(file.name)) {
                currentForm.attachments.push(file.name);
            }
        });
    }
}

// ============================================================================
// REPORTS PAGE FUNCTIONS (REPORTS.HTML)
// ============================================================================

function initializeReportsPage() {
    if (!document.getElementById('submission-trends-chart')) return;
    
    initializeReportsCharts();
    loadAnalyticsTable();
    setupReportFilters();
}

function initializeReportsCharts() {
    // Submission Trends Chart
    const trendsChart = echarts.init(document.getElementById('submission-trends-chart'));
    const trendsOption = {
        tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'cross' }
        },
        legend: {
            data: ['النماذج المقدمة', 'النماذج المعتمدة'],
            bottom: 0
        },
        grid: {
            left: '3%',
            right: '4%',
            bottom: '15%',
            containLabel: true
        },
        xAxis: {
            type: 'category',
            data: ['الأسبوع 1', 'الأسبوع 2', 'الأسبوع 3', 'الأسبوع 4'],
            axisLabel: { color: '#6B7280' }
        },
        yAxis: {
            type: 'value',
            axisLabel: { color: '#6B7280' }
        },
        series: [
            {
                name: 'النماذج المقدمة',
                type: 'line',
                smooth: true,
                data: [45, 67, 52, 78],
                itemStyle: { color: '#3B82F6' },
                areaStyle: { color: 'rgba(59, 130, 246, 0.1)' }
            },
            {
                name: 'النماذج المعتمدة',
                type: 'line',
                smooth: true,
                data: [38, 55, 48, 65],
                itemStyle: { color: '#10B981' },
                areaStyle: { color: 'rgba(16, 185, 129, 0.1)' }
            }
        ]
    };
    trendsChart.setOption(trendsOption);
    charts.trends = trendsChart;
    
    // Department Performance Chart
    const deptChart = echarts.init(document.getElementById('department-performance-chart'));
    const deptOption = {
        tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'shadow' }
        },
        grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            containLabel: true
        },
        xAxis: {
            type: 'value',
            axisLabel: { color: '#6B7280' }
        },
        yAxis: {
            type: 'category',
            data: ['التقنية', 'الموارد البشرية', 'المالية', 'التعليم', 'الإدارة'],
            axisLabel: { color: '#6B7280' }
        },
        series: [{
            name: 'معدل الأداء',
            type: 'bar',
            data: [94, 85, 78, 92, 87],
            itemStyle: { 
                color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
                    { offset: 0, color: '#10B981' },
                    { offset: 1, color: '#059669' }
                ])
            }
        }]
    };
    deptChart.setOption(deptOption);
    charts.deptPerformance = deptChart;
    
    // Status Distribution Chart
    const statusChart = echarts.init(document.getElementById('status-distribution-chart'));
    const statusOption = {
        tooltip: {
            trigger: 'item',
            formatter: '{a} <br/>{b}: {c} ({d}%)'
        },
        series: [{
            name: 'حالات النماذج',
            type: 'pie',
            radius: ['30%', '70%'],
            center: ['50%', '50%'],
            data: [
                { value: 45, name: 'معتمد', itemStyle: { color: '#10B981' } },
                { value: 23, name: 'قيد المراجعة', itemStyle: { color: '#3B82F6' } },
                { value: 12, name: 'مسودة', itemStyle: { color: '#F59E0B' } },
                { value: 8, name: 'مرفوض', itemStyle: { color: '#EF4444' } }
            ],
            emphasis: {
                itemStyle: {
                    shadowBlur: 10,
                    shadowOffsetX: 0,
                    shadowColor: 'rgba(0, 0, 0, 0.5)'
                }
            }
        }]
    };
    statusChart.setOption(statusOption);
    charts.statusDist = statusChart;
    
    // Processing Time Chart
    const processingChart = echarts.init(document.getElementById('processing-time-chart'));
    const processingOption = {
        tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'cross' }
        },
        grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            containLabel: true
        },
        xAxis: {
            type: 'category',
            data: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو'],
            axisLabel: { color: '#6B7280' }
        },
        yAxis: {
            type: 'value',
            name: 'أيام',
            axisLabel: { color: '#6B7280' }
        },
        series: [{
            name: 'متوسط وقت المعالجة',
            type: 'bar',
            data: [2.5, 3.2, 1.8, 2.1, 2.8, 2.3],
            itemStyle: { 
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                    { offset: 0, color: '#F59E0B' },
                    { offset: 1, color: '#D97706' }
                ])
            }
        }]
    };
    processingChart.setOption(processingOption);
    charts.processing = processingChart;
    
    // User Activity Heatmap
    const activityChart = echarts.init(document.getElementById('user-activity-heatmap'));
    const activityOption = {
        tooltip: {
            position: 'top',
            formatter: function (params) {
                return `${params.data[1]}: ${params.data[2]} نشاط`;
            }
        },
        grid: {
            height: '50%',
            top: '10%'
        },
        xAxis: {
            type: 'category',
            data: ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
            splitArea: { show: true },
            axisLabel: { color: '#6B7280' }
        },
        yAxis: {
            type: 'category',
            data: ['أسبوع 1', 'أسبوع 2', 'أسبوع 3', 'أسبوع 4'],
            splitArea: { show: true },
            axisLabel: { color: '#6B7280' }
        },
        visualMap: {
            min: 0,
            max: 20,
            calculable: true,
            orient: 'horizontal',
            left: 'center',
            bottom: '5%',
            inRange: {
                color: ['#EBF8FF', '#3B82F6', '#1E40AF']
            }
        },
        series: [{
            name: 'نشاط المستخدمين',
            type: 'heatmap',
            data: generateHeatmapData(),
            label: {
                show: true
            },
            emphasis: {
                itemStyle: {
                    shadowBlur: 10,
                    shadowColor: 'rgba(0, 0, 0, 0.5)'
                }
            }
        }]
    };
    activityChart.setOption(activityOption);
    charts.activity = activityChart;
    
    // Form Types Chart
    const typesChart = echarts.init(document.getElementById('form-types-chart'));
    const typesOption = {
        tooltip: {
            trigger: 'item',
            formatter: '{a} <br/>{b}: {c} ({d}%)'
        },
        legend: {
            orient: 'vertical',
            right: '0%',
            textStyle: { color: '#6B7280' }
        },
        series: [{
            name: 'أنواع النماذج',
            type: 'pie',
            radius: '70%',
            center: ['40%', '50%'],
            data: [
                { value: 65, name: 'إدارية', itemStyle: { color: '#8B5CF6' } },
                { value: 35, name: 'تربوية', itemStyle: { color: '#06B6D4' } }
            ],
            emphasis: {
                itemStyle: {
                    shadowBlur: 10,
                    shadowOffsetX: 0,
                    shadowColor: 'rgba(0, 0, 0, 0.5)'
                }
            }
        }]
    };
    typesChart.setOption(typesOption);
    charts.formTypes = typesChart;
}

function generateHeatmapData() {
    const data = [];
    for (let week = 0; week < 4; week++) {
        for (let day = 0; day < 7; day++) {
            data.push([day, week, Math.floor(Math.random() * 20) + 1]);
        }
    }
    return data;
}

function loadAnalyticsTable() {
    const tableBody = document.getElementById('analytics-table-body');
    if (!tableBody) return;
    
    const departments = [
        { name: 'الإدارة', forms: 156, approval: 87, processing: 2.3, activity: 85, change: '+5.2%' },
        { name: 'التعليم', forms: 234, approval: 92, processing: 1.8, activity: 94, change: '+8.1%' },
        { name: 'المالية', forms: 89, approval: 78, processing: 3.1, activity: 72, change: '-2.3%' },
        { name: 'الموارد البشرية', forms: 145, approval: 85, processing: 2.5, activity: 88, change: '+3.7%' },
        { name: 'التقنية', forms: 178, approval: 94, processing: 1.9, activity: 96, change: '+12.5%' }
    ];
    
    tableBody.innerHTML = departments.map(dept => `
        <tr>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">${dept.name}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">${dept.forms}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                    <div class="text-sm text-gray-900">${dept.approval}%</div>
                    <div class="mr-2 w-16 bg-gray-200 rounded-full h-2">
                        <div class="bg-green-500 h-2 rounded-full" style="width: ${dept.approval}%"></div>
                    </div>
                </div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${dept.processing} يوم</td>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">${dept.activity}%</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span class="text-sm ${dept.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}">${dept.change}</span>
            </td>
        </tr>
    `).join('');
}

function setupReportFilters() {
    const filterChips = document.querySelectorAll('.filter-chip');
    const comparisonToggle = document.getElementById('comparison-toggle');
    
    filterChips.forEach(chip => {
        chip.addEventListener('click', function() {
            filterChips.forEach(c => c.classList.remove('active'));
            this.classList.add('active');
            updateReportsData(this.dataset.period);
        });
    });
    
    if (comparisonToggle) {
        comparisonToggle.addEventListener('click', function() {
            this.classList.toggle('active');
            toggleComparisonMode();
        });
    }
}

function updateReportsData(period) {
    // Update all charts based on selected period
    // This would typically fetch new data from an API
    showNotification(`تم تحديث البيانات للفترة: ${period}`, 'success');
}

function toggleComparisonMode() {
    // Toggle comparison data in charts
    showNotification('تم تبديل وضع المقارنة', 'success');
}

function sortTable(criteria) {
    showNotification(`تم الترتيب حسب: ${criteria}`, 'success');
}

function exportReport() {
    const modal = document.getElementById('export-modal');
    if (modal) {
        modal.classList.remove('hidden');
    }
}

function closeExportModal() {
    const modal = document.getElementById('export-modal');
    if (modal) {
        modal.classList.add('hidden');
    }
}

function exportToPDF() {
    showNotification('جاري تصدير التقرير إلى PDF...', 'info');
    // Simulate export process
    setTimeout(() => {
        showNotification('تم تصدير التقرير بنجاح', 'success');
        closeExportModal();
    }, 2000);
}

function exportToExcel() {
    showNotification('جاري تصدير البيانات إلى Excel...', 'info');
    setTimeout(() => {
        showNotification('تم تصدير البيانات بنجاح', 'success');
        closeExportModal();
    }, 2000);
}

function exportToCSV() {
    showNotification('جاري تصدير البيانات إلى CSV...', 'info');
    setTimeout(() => {
        showNotification('تم تصدير البيانات بنجاح', 'success');
        closeExportModal();
    }, 2000);
}

// ============================================================================
// MODAL AND UI FUNCTIONS
// ============================================================================

function openCreateForm() {
    const modal = document.getElementById('create-form-modal');
    if (modal) {
        modal.classList.remove('hidden');
    }
}

function closeCreateForm() {
    const modal = document.getElementById('create-form-modal');
    if (modal) {
        modal.classList.add('hidden');
    }
}

function createForm(type) {
    currentForm = {
        id: generateId(),
        title: type === 'educational' ? 'نموذج تربوي جديد' : 'نموذج إداري جديد',
        description: '',
        type: type,
        status: 'draft',
        createdAt: new Date().toISOString().split('T')[0],
        updatedAt: new Date().toISOString().split('T')[0],
        createdBy: 'المستخدم الحالي',
        fields: [],
        attachments: []
    };
    
    // Redirect to forms page
    window.location.href = 'forms.html';
    closeCreateForm();
}

function scrollToStats() {
    const statsSection = document.getElementById('stats-section');
    if (statsSection) {
        statsSection.scrollIntoView({ behavior: 'smooth' });
    }
}

// ============================================================================
// INITIALIZATION
// ============================================================================

document.addEventListener('DOMContentLoaded', function() {
    // Initialize data
    initializeData();
    
    // Initialize page-specific functionality
    const currentPage = window.location.pathname.split('/').pop();
    
    if (currentPage === 'index.html' || currentPage === '') {
        initializeDashboard();
    } else if (currentPage === 'forms.html') {
        initializeFormsPage();
    } else if (currentPage === 'reports.html') {
        initializeReportsPage();
    }
    
    // Global event listeners
    document.addEventListener('click', function(event) {
        // Close modals when clicking outside
        if (event.target.classList.contains('fixed') && event.target.classList.contains('inset-0')) {
            const modals = document.querySelectorAll('.fixed.inset-0:not(.hidden)');
            modals.forEach(modal => {
                if (modal.id === 'create-form-modal') closeCreateForm();
                if (modal.id === 'preview-modal') closePreview();
                if (modal.id === 'export-modal') closeExportModal();
            });
        }
    });
    
    // Handle escape key
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            closeCreateForm();
            closePreview();
            closeExportModal();
        }
    });
});

// Handle page visibility changes for real-time updates
document.addEventListener('visibilitychange', function() {
    if (!document.hidden) {
        // Page became visible, refresh data if needed
        initializeData();
        
        const currentPage = window.location.pathname.split('/').pop();
        if (currentPage === 'index.html' || currentPage === '') {
            updateDashboardStats();
            loadRecentActivity();
        } else if (currentPage === 'forms.html') {
            loadFormsList();
        }
    }
});

// ============================================================================
// ERROR HANDLING
// ============================================================================

window.addEventListener('error', function(event) {
    console.error('JavaScript Error:', event.error);
    showNotification('حدث خطأ في النظام. الرجاء المحاولة مرة أخرى.', 'error');
});

window.addEventListener('unhandledrejection', function(event) {
    console.error('Unhandled Promise Rejection:', event.reason);
    showNotification('حدث خطأ في تحميل البيانات. الرجاء المحاولة مرة أخرى.', 'error');
});