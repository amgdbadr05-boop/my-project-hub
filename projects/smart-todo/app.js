/**
 * ============================================================================
 * تطبيق قائمة المهام الذكية | Smart To-Do List Application
 * ============================================================================
 * ملف البرمجة والتفاعل الرئيسي (JavaScript Engine)
 * يتضمن: إدارة الحالة، التفاعل مع أحداث المستخدم، التخزين المحلي LocalStorage،
 * التأثيرات الصوتية السريعة (Web Audio API)، والإشعارات اللطيفة.
 */

// 1. مفاتيح وقيم التخزين المحلي والمصفوفة الرئيسية للمهام
const STORAGE_KEY = 'smart_todo_tasks_v2';
const THEME_KEY = 'smart_todo_theme';
const SOUND_KEY = 'smart_todo_sound';

let tasks = [];
let currentFilter = 'all';
let currentCategoryFilter = 'all';
let searchQuery = '';
let isSoundEnabled = true;

// 2. العناصر المحددة من الواجهة (DOM Elements)
const taskForm = document.getElementById('add-task-form');
const taskInput = document.getElementById('task-input');
const clearInputBtn = document.getElementById('clear-input-btn');
const categorySelect = document.getElementById('task-category-select');
const prioritySelect = document.getElementById('task-priority-select');

const taskList = document.getElementById('task-list');
const emptyState = document.getElementById('empty-state');
const emptyStateText = document.getElementById('empty-state-text');

const searchInput = document.getElementById('search-input');
const filterBtns = document.querySelectorAll('.filter-btn');
const filterCategorySelect = document.getElementById('filter-category-select');
const clearCompletedBtn = document.getElementById('clear-completed-btn');

const themeToggleBtn = document.getElementById('theme-toggle-btn');
const soundToggleBtn = document.getElementById('sound-toggle-btn');

const currentDateText = document.getElementById('current-date-text');
const progressBarFill = document.getElementById('progress-bar-fill');
const progressPercent = document.getElementById('progress-percent');
const remainingCountEl = document.getElementById('remaining-count');

const countAllEl = document.getElementById('count-all');
const countActiveEl = document.getElementById('count-active');
const countCompletedEl = document.getElementById('count-completed');

// 3. تهيئة التطبيق عند فتح الصفحة (Initialization)
document.addEventListener('DOMContentLoaded', () => {
    initDateDisplay();
    loadPreferences();
    loadTasksFromStorage();
    setupEventListeners();
    renderApp();
});

/**
 * تهيئة عرض التاريخ الحالي باللغة العربية
 */
function initDateDisplay() {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const today = new Date().toLocaleDateString('ar-EG', options);
    if (currentDateText) {
        currentDateText.textContent = today;
    }
}

// 4. التعامل مع التخزين المحلي (LocalStorage Layer)

/**
 * تحميل المهام المخزنة سابساً من LocalStorage أو استخدام المهام الافتراضية
 */
function loadTasksFromStorage() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            tasks = JSON.parse(stored);
        } else {
            // مهام افتراضية تعليمية في حال كانت هذه المرة الأولى لاستخدام التطبيق
            tasks = [
                {
                    id: Date.now() - 2000,
                    text: 'مرحباً بك في تطبيق المهام الذكية! 👋🏻',
                    completed: false,
                    category: 'personal',
                    priority: 'medium',
                    createdAt: new Date().toLocaleDateString('ar-EG')
                },
                {
                    id: Date.now() - 1000,
                    text: 'اضغط على زر الصح لتحديد المهمة كمكتملة',
                    completed: true,
                    category: 'study',
                    priority: 'low',
                    createdAt: new Date().toLocaleDateString('ar-EG')
                }
            ];
            saveTasksToStorage();
        }
    } catch (e) {
        console.error('تعذر القراءة من LocalStorage:', e);
        tasks = [];
    }
}

/**
 * حفظ مصفوفة المهام في LocalStorage المتصفح
 */
function saveTasksToStorage() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (e) {
        console.error('تعذر الحفظ في LocalStorage:', e);
        showToast('تعذر حفظ البيانات في الذاكرة المحلية', 'error');
    }
}

/**
 * تحميل تفضيلات الوضع والصوت
 */
function loadPreferences() {
    // Theme preference
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme === 'light') {
        document.body.classList.remove('dark-theme');
        document.body.classList.add('light-theme');
        themeToggleBtn.querySelector('i').className = 'fa-solid fa-sun';
    }

    // Sound preference
    const savedSound = localStorage.getItem(SOUND_KEY);
    if (savedSound === 'false') {
        isSoundEnabled = false;
        soundToggleBtn.querySelector('i').className = 'fa-solid fa-volume-xmark';
        soundToggleBtn.classList.add('muted');
    }
}

// 5. ربط أحداث المستخدم (Event Listeners Setup)

function setupEventListeners() {
    // إرسال نموذج إضافة مهمة جديدة
    taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        addNewTask();
    });

    // إظهار/إخفاء زر مسح حقل الإدخال
    taskInput.addEventListener('input', () => {
        if (taskInput.value.trim().length > 0) {
            clearInputBtn.classList.remove('hidden');
        } else {
            clearInputBtn.classList.add('hidden');
        }
    });

    // زر مسح حقل الإدخال
    clearInputBtn.addEventListener('click', () => {
        taskInput.value = '';
        clearInputBtn.classList.add('hidden');
        taskInput.focus();
    });

    // البحث الفوري في المهام
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase().trim();
        renderApp();
    });

    // تغيير تبويب الفلترة (الكل، قيد التنفيذ، المكتملة)
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderApp();
        });
    });

    // تغيير فلتر التصنيفات
    filterCategorySelect.addEventListener('change', (e) => {
        currentCategoryFilter = e.target.value;
        renderApp();
    });

    // مسح المهام المكتملة دفعة واحدة
    clearCompletedBtn.addEventListener('click', clearCompletedTasks);

    // تبديل الوضع الداكن / الفاتح
    themeToggleBtn.addEventListener('click', toggleTheme);

    // تبديل كتم / تفعيل الصوت
    soundToggleBtn.addEventListener('click', toggleSound);
}

// 6. منطق إدارة المهام (CRUD Operations)

/**
 * إضافة مهمة جديدة
 */
function addNewTask() {
    const text = taskInput.value.trim();

    // التحقق من أن حقل الإدخال ليس فارغاً (Error Handling)
    if (!text) {
        showToast('يرجى كتابة نص المهمة أولاً!', 'warning');
        taskInput.focus();
        // إعطاء تأثير اهتزاز لحقل الإدخال تنبيهاً للمستخدم
        taskInput.classList.add('shake');
        setTimeout(() => taskInput.classList.remove('shake'), 400);
        return;
    }

    const newTask = {
        id: Date.now(),
        text: text,
        completed: false,
        category: categorySelect.value,
        priority: prioritySelect.value,
        createdAt: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
    };

    tasks.unshift(newTask);
    saveTasksToStorage();

    // تفريغ حقل الإدخال إعادة الضبط
    taskInput.value = '';
    clearInputBtn.classList.add('hidden');

    playSound('add');
    showToast('تمت إضافة المهمة بنجاح ✨', 'success');
    renderApp();
}

/**
 * تبديل حالة اكتمال المهمة
 * @param {number} taskId 
 */
function toggleTaskComplete(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.completed = !task.completed;
        saveTasksToStorage();
        if (task.completed) {
            playSound('complete');
        }
        renderApp();
    }
}

/**
 * حذف مهمة المحددة
 * @param {number} taskId 
 */
function deleteTask(taskId) {
    const taskIndex = tasks.findIndex(t => t.id === taskId);
    if (taskIndex !== -1) {
        const deletedTaskText = tasks[taskIndex].text;
        tasks.splice(taskIndex, 1);
        saveTasksToStorage();
        playSound('delete');
        showToast(`تم حذف: "${deletedTaskText.substring(0, 20)}..."`, 'info');
        renderApp();
    }
}

/**
 * تعديل المهمة في مكانها (Inline Edit)
 * @param {number} taskId 
 * @param {HTMLElement} textSpanElement 
 */
function startEditingTask(taskId, textSpanElement) {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const currentText = task.text;
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'task-edit-input';
    input.value = currentText;

    textSpanElement.replaceWith(input);
    input.focus();

    const saveEdit = () => {
        const updatedText = input.value.trim();
        if (updatedText && updatedText !== currentText) {
            task.text = updatedText;
            saveTasksToStorage();
            showToast('تم تعديل المهمة', 'success');
        }
        renderApp();
    };

    input.addEventListener('blur', saveEdit);
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            saveEdit();
        } else if (e.key === 'Escape') {
            renderApp();
        }
    });
}

/**
 * حذف جميع المهام المكتملة
 */
function clearCompletedTasks() {
    const completedCount = tasks.filter(t => t.completed).length;
    if (completedCount === 0) {
        showToast('لا توجد مهام مكتملة لحذفها!', 'warning');
        return;
    }

    tasks = tasks.filter(t => !t.completed);
    saveTasksToStorage();
    playSound('delete');
    showToast(`تم مسح ${completedCount} مهمة مكتملة`, 'success');
    renderApp();
}

// 7. عرض وتحديث واجهة المستخدم (Rendering Engine)

function renderApp() {
    // تصفية المهام بناءً على الفلاتر والبحث
    let filteredTasks = tasks.filter(task => {
        // فلتر الحالة (الكل / نشطة / مكتملة)
        let matchesStatus = true;
        if (currentFilter === 'active') matchesStatus = !task.completed;
        if (currentFilter === 'completed') matchesStatus = task.completed;

        // فلتر التصنيف
        let matchesCategory = (currentCategoryFilter === 'all') || (task.category === currentCategoryFilter);

        // نص البحث
        let matchesSearch = task.text.toLowerCase().includes(searchQuery);

        return matchesStatus && matchesCategory && matchesSearch;
    });

    // تحديث الإحصائيات والأعداد في الواجهة
    updateCounters();

    // تحديث القائمة
    taskList.innerHTML = '';

    if (filteredTasks.length === 0) {
        emptyState.classList.remove('hidden');
        if (searchQuery) {
            emptyStateText.textContent = `لا توجد نتائج تطابق "${searchQuery}"`;
        } else if (currentFilter === 'completed') {
            emptyStateText.textContent = 'لم تقم بإكمال أي مهام حتى الآن 💪🏻';
        } else if (currentFilter === 'active') {
            emptyStateText.textContent = 'رائع! لا توجد مهام قيد التنفيذ حالياً 🎉';
        } else {
            emptyStateText.textContent = 'أضف مهمتك الأولى وابدأ يومك بإنجازات رائعة ✨';
        }
    } else {
        emptyState.classList.add('hidden');
        filteredTasks.forEach(task => {
            const li = createTaskElement(task);
            taskList.appendChild(li);
        });
    }
}

/**
 * إنشاء عنصر المهمة في شجرة DOM
 * @param {Object} task 
 * @returns {HTMLLIElement}
 */
function createTaskElement(task) {
    const li = document.createElement('li');
    li.className = `task-item ${task.completed ? 'completed' : ''}`;
    li.dataset.priority = task.priority;

    // تسميات التصنيفات باللغة العربية
    const categoryLabels = {
        work: '💼 العمل',
        personal: '👤 شخصي',
        study: '📚 الدراسة',
        health: '🌱 الصحة',
        shopping: '🛒 التسوق'
    };

    li.innerHTML = `
        <label class="checkbox-container">
            <input type="checkbox" ${task.completed ? 'checked' : ''}>
            <span class="checkmark">
                <i class="fa-solid fa-check"></i>
            </span>
        </label>

        <div class="task-content">
            <span class="task-text">${escapeHTML(task.text)}</span>
            <div class="task-meta">
                <span class="badge category-badge" data-cat="${task.category}">
                    ${categoryLabels[task.category] || task.category}
                </span>
                <span class="task-time">
                    <i class="fa-regular fa-clock"></i> ${task.createdAt || ''}
                </span>
            </div>
        </div>

        <div class="task-actions">
            <button class="action-btn edit-btn" title="تعديل">
                <i class="fa-regular fa-pen-to-square"></i>
            </button>
            <button class="action-btn delete-btn" title="حذف">
                <i class="fa-regular fa-trash-can"></i>
            </button>
        </div>
    `;

    // ربط الأحداث لكل مهمة
    const checkbox = li.querySelector('input[type="checkbox"]');
    checkbox.addEventListener('change', () => toggleTaskComplete(task.id));

    const editBtn = li.querySelector('.edit-btn');
    const taskTextSpan = li.querySelector('.task-text');
    editBtn.addEventListener('click', () => startEditingTask(task.id, taskTextSpan));

    const deleteBtn = li.querySelector('.delete-btn');
    deleteBtn.addEventListener('click', () => deleteTask(task.id));

    return li;
}

/**
 * تحديث العدادات وشريط النسبة المئوية للإنجاز
 */
function updateCounters() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const active = total - completed;

    countAllEl.textContent = total;
    countActiveEl.textContent = active;
    countCompletedEl.textContent = completed;
    remainingCountEl.textContent = active;

    // حساب نسبة الإنجاز
    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
    progressBarFill.style.width = `${percentage}%`;
    progressPercent.textContent = `${percentage}%`;
}

// 8. نظام التأثيرات الصوتية اللطيفة (Web Audio API Synthesizer)
// دون الحاجة لتنزيل أي ملفات صوتية خارجية!

function playSound(type) {
    if (!isSoundEnabled) return;
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        const ctx = new AudioContext();

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        const now = ctx.currentTime;

        if (type === 'add') {
            osc.frequency.setValueAtTime(440, now);
            osc.frequency.exponentialRampToValueAtTime(880, now + 0.15);
            gain.gain.setValueAtTime(0.15, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
            osc.start(now);
            osc.stop(now + 0.15);
        } else if (type === 'complete') {
            osc.frequency.setValueAtTime(523.25, now); // C5
            osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
            osc.frequency.setValueAtTime(783.99, now + 0.16); // G5
            gain.gain.setValueAtTime(0.12, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
            osc.start(now);
            osc.stop(now + 0.25);
        } else if (type === 'delete') {
            osc.frequency.setValueAtTime(300, now);
            osc.frequency.exponentialRampToValueAtTime(150, now + 0.12);
            gain.gain.setValueAtTime(0.12, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
            osc.start(now);
            osc.stop(now + 0.12);
        }
    } catch (e) {
        // تجاهل أخطاء تشغيل الصوت إذا تم حظره من قبل المتصفح
    }
}

// 9. نظام الإشعارات والتنبيهات المدمج (Toast Notifications)

function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    const icons = {
        success: 'fa-circle-check',
        error: 'fa-circle-xmark',
        warning: 'fa-triangle-exclamation',
        info: 'fa-circle-info'
    };

    toast.innerHTML = `
        <i class="fa-solid ${icons[type] || icons.info}"></i>
        <span>${escapeHTML(message)}</span>
    `;

    container.appendChild(toast);

    // إزالة الإشعار تلقائياً بعد 3 ثوانٍ
    setTimeout(() => {
        toast.style.animation = 'toastOut 0.3s forwards';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// 10. وظائف مساعدة عامة (Helper Utilities)

/**
 * حماية من هجمات XSS عند طباعة نصوص المستخدم
 */
function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}

/**
 * تبديل الوضع الداكن/الفاتح
 */
function toggleTheme() {
    const isLight = document.body.classList.toggle('light-theme');
    document.body.classList.toggle('dark-theme', !isLight);

    const icon = themeToggleBtn.querySelector('i');
    if (isLight) {
        icon.className = 'fa-solid fa-sun';
        localStorage.setItem(THEME_KEY, 'light');
    } else {
        icon.className = 'fa-solid fa-moon';
        localStorage.setItem(THEME_KEY, 'dark');
    }
}

/**
 * تفعيل/كتم الصوت
 */
function toggleSound() {
    isSoundEnabled = !isSoundEnabled;
    const icon = soundToggleBtn.querySelector('i');
    if (isSoundEnabled) {
        icon.className = 'fa-solid fa-volume-high';
        soundToggleBtn.classList.remove('muted');
        showToast('تم تفعيل الأصوات 🔊', 'info');
    } else {
        icon.className = 'fa-solid fa-volume-xmark';
        soundToggleBtn.classList.add('muted');
        showToast('تم كتم الأصوات 🔇', 'info');
    }
    localStorage.setItem(SOUND_KEY, isSoundEnabled.toString());
}
