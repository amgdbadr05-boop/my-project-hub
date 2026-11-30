/**
 * Mortgage & Real Estate Loan Calculator Module
 * Calculates monthly installments, total interest/profit, amortization schedule,
 * and renders interactive Chart.js charts.
 */

let mortgageDonutChart = null;
let mortgageLineChart = null;

function initMortgageCalculator() {
  const propertyPriceInput = document.getElementById('property-price');
  const propertyPriceRange = document.getElementById('property-price-range');
  const downPaymentInput = document.getElementById('down-payment');
  const downPaymentRange = document.getElementById('down-payment-range');
  const interestRateInput = document.getElementById('interest-rate');
  const interestRateRange = document.getElementById('interest-rate-range');
  const tenureInput = document.getElementById('loan-tenure');
  const tenureRange = document.getElementById('loan-tenure-range');
  const adminFeesInput = document.getElementById('admin-fees');

  const calcBtn = document.getElementById('calc-mortgage-btn');
  const resetBtn = document.getElementById('reset-mortgage-btn');
  const exportCsvBtn = document.getElementById('export-amortization-csv');

  // Sync inputs with range sliders
  syncInputAndRange(propertyPriceInput, propertyPriceRange, calculateMortgage);
  syncInputAndRange(downPaymentInput, downPaymentRange, calculateMortgage);
  syncInputAndRange(interestRateInput, interestRateRange, calculateMortgage);
  syncInputAndRange(tenureInput, tenureRange, calculateMortgage);
  
  if (adminFeesInput) {
    adminFeesInput.addEventListener('input', calculateMortgage);
  }

  if (calcBtn) {
    calcBtn.addEventListener('click', () => {
      calculateMortgage();
      showToast('تم تحديث حساب القسط بنجاح', 'success');
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', resetMortgageForm);
  }

  if (exportCsvBtn) {
    exportCsvBtn.addEventListener('click', exportAmortizationCSV);
  }

  // Initial Calculation
  calculateMortgage();
}

/**
 * Helper to sync Number Input and Range Slider
 */
function syncInputAndRange(inputElem, rangeElem, onChangeCallback) {
  if (!inputElem || !rangeElem) return;

  inputElem.addEventListener('input', (e) => {
    rangeElem.value = e.target.value;
    if (onChangeCallback) onChangeCallback();
  });

  rangeElem.addEventListener('input', (e) => {
    inputElem.value = e.target.value;
    if (onChangeCallback) onChangeCallback();
  });
}

/**
 * Perform Mortgage Calculation
 */
function calculateMortgage() {
  const price = parseFloat(document.getElementById('property-price').value) || 0;
  const downPaymentPercent = parseFloat(document.getElementById('down-payment').value) || 0;
  const annualInterestRate = parseFloat(document.getElementById('interest-rate').value) || 0;
  const tenureYears = parseInt(document.getElementById('loan-tenure').value) || 0;
  const adminFeesPercent = parseFloat(document.getElementById('admin-fees').value) || 0;

  // Validation
  let hasError = false;
  if (price <= 0) {
    showInputError('property-price', 'property-price-error', 'يرجى إدخال مبلغ عقار صحيح أكبر من الصفر');
    hasError = true;
  } else {
    clearInputError('property-price', 'property-price-error');
  }

  if (downPaymentPercent < 0 || downPaymentPercent >= 100) {
    showInputError('down-payment', 'down-payment-error', 'الدفعة الأولى يجب أن تكون بين 0% و 99%');
    hasError = true;
  } else {
    clearInputError('down-payment', 'down-payment-error');
  }

  if (annualInterestRate < 0) {
    showInputError('interest-rate', 'interest-rate-error', 'نسبة الفائدة غير صالحة');
    hasError = true;
  } else {
    clearInputError('interest-rate', 'interest-rate-error');
  }

  if (tenureYears <= 0 || tenureYears > 35) {
    showInputError('loan-tenure', 'loan-tenure-error', 'مدة التمويل يجب أن تكون بين 1 و 35 سنة');
    hasError = true;
  } else {
    clearInputError('loan-tenure', 'loan-tenure-error');
  }

  if (hasError) return;

  // Financial Calculations
  const downPaymentAmount = price * (downPaymentPercent / 100);
  const loanPrincipal = price - downPaymentAmount;
  const adminFeesAmount = loanPrincipal * (adminFeesPercent / 100);
  const totalPrincipalWithFees = loanPrincipal + adminFeesAmount;

  const totalMonths = tenureYears * 12;
  const monthlyRate = (annualInterestRate / 100) / 12;

  let monthlyPayment = 0;
  let totalPayment = 0;
  let totalInterest = 0;

  if (monthlyRate === 0) {
    monthlyPayment = totalPrincipalWithFees / totalMonths;
    totalPayment = totalPrincipalWithFees;
    totalInterest = 0;
  } else {
    // Amortization Formula: P * [r(1+r)^n] / [(1+r)^n - 1]
    const factor = Math.pow(1 + monthlyRate, totalMonths);
    monthlyPayment = totalPrincipalWithFees * (monthlyRate * factor) / (factor - 1);
    totalPayment = monthlyPayment * totalMonths;
    totalInterest = totalPayment - totalPrincipalWithFees;
  }

  // Update UI Stats
  document.getElementById('res-monthly-payment').innerText = formatCurrency(monthlyPayment);
  document.getElementById('res-loan-amount').innerText = formatCurrency(totalPrincipalWithFees);
  document.getElementById('res-down-payment-val').innerText = formatCurrency(downPaymentAmount);
  document.getElementById('res-total-interest').innerText = formatCurrency(totalInterest);
  document.getElementById('res-total-cost').innerText = formatCurrency(totalPayment + downPaymentAmount);

  // Update Loan-to-Value (LTV) Ratio
  const ltvRatio = ((loanPrincipal / price) * 100).toFixed(1);
  const ltvElem = document.getElementById('res-ltv-ratio');
  if (ltvElem) ltvElem.innerText = `${ltvRatio}%`;

  // Render Charts
  renderMortgageDonutChart(downPaymentAmount, loanPrincipal, totalInterest);
  renderMortgageLineChart(totalPrincipalWithFees, monthlyRate, monthlyPayment, totalMonths, tenureYears);

  // Generate Schedule
  generateAmortizationSchedule(totalPrincipalWithFees, monthlyRate, monthlyPayment, totalMonths);
}

/**
 * Render Chart.js Donut Chart (Cost Breakdown)
 */
function renderMortgageDonutChart(downPayment, principal, totalInterest) {
  const ctx = document.getElementById('mortgage-donut-chart');
  if (!ctx) return;

  if (mortgageDonutChart) {
    mortgageDonutChart.destroy();
  }

  const isDarkMode = document.documentElement.classList.contains('dark');
  const textColor = isDarkMode ? '#f8fafc' : '#1e293b';

  mortgageDonutChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['الدفعة الأولى', 'أصل التمويل', 'إجمالي الأرباح / الفوائد'],
      datasets: [{
        data: [downPayment, principal, totalInterest],
        backgroundColor: [
          '#10b981', // Emerald for Down Payment
          '#2563eb', // Blue for Principal
          '#f59e0b'  // Amber for Interest
        ],
        borderWidth: 3,
        borderColor: isDarkMode ? '#0f172a' : '#ffffff'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          rtl: true,
          labels: {
            font: { family: 'Cairo', size: 13, weight: '600' },
            color: textColor,
            padding: 16
          }
        },
        tooltip: {
          rtl: true,
          callbacks: {
            label: function(context) {
              return ` ${context.label}: ${formatCurrency(context.raw)}`;
            }
          }
        }
      },
      cutout: '70%'
    }
  });
}

/**
 * Render Chart.js Line Chart (Balance Over Time)
 */
function renderMortgageLineChart(principal, monthlyRate, monthlyPayment, totalMonths, tenureYears) {
  const ctx = document.getElementById('mortgage-line-chart');
  if (!ctx) return;

  if (mortgageLineChart) {
    mortgageLineChart.destroy();
  }

  const yearlyLabels = [];
  const balanceData = [];
  let currentBalance = principal;

  yearlyLabels.push('البداية');
  balanceData.push(Math.round(principal));

  for (let year = 1; year <= tenureYears; year++) {
    for (let month = 1; month <= 12; month++) {
      const interestForMonth = currentBalance * monthlyRate;
      const principalForMonth = monthlyPayment - interestForMonth;
      currentBalance = Math.max(0, currentBalance - principalForMonth);
    }
    yearlyLabels.push(`السنة ${year}`);
    balanceData.push(Math.round(currentBalance));
  }

  const isDarkMode = document.documentElement.classList.contains('dark');
  const textColor = isDarkMode ? '#cbd5e1' : '#475569';
  const gridColor = isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';

  mortgageLineChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: yearlyLabels,
      datasets: [{
        label: 'رصيد التمويل المتبقي',
        data: balanceData,
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.12)',
        fill: true,
        tension: 0.35,
        pointBackgroundColor: '#2563eb',
        pointRadius: 3,
        pointHoverRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          rtl: true,
          labels: { font: { family: 'Cairo', size: 12 }, color: textColor }
        },
        tooltip: {
          rtl: true,
          callbacks: {
            label: (ctx) => ` رصيد المتبقي: ${formatCurrency(ctx.raw)}`
          }
        }
      },
      scales: {
        x: {
          grid: { color: gridColor },
          ticks: { font: { family: 'Cairo', size: 11 }, color: textColor }
        },
        y: {
          grid: { color: gridColor },
          ticks: { font: { family: 'Cairo', size: 11 }, color: textColor }
        }
      }
    }
  });
}

/**
 * Generate Yearly/Monthly Amortization Schedule Table
 */
let currentAmortizationData = [];

function generateAmortizationSchedule(principal, monthlyRate, monthlyPayment, totalMonths) {
  const tableBody = document.getElementById('amortization-table-body');
  if (!tableBody) return;

  tableBody.innerHTML = '';
  currentAmortizationData = [];

  let balance = principal;
  let cumulativeInterest = 0;

  for (let month = 1; month <= totalMonths; month++) {
    const interestPayment = balance * monthlyRate;
    const principalPayment = monthlyPayment - interestPayment;
    balance = Math.max(0, balance - principalPayment);
    cumulativeInterest += interestPayment;

    currentAmortizationData.push({
      month,
      year: Math.ceil(month / 12),
      monthlyPayment,
      principalPayment,
      interestPayment,
      balance,
      cumulativeInterest
    });
  }

  // Display first 12 months by default in UI table
  renderTableRows(currentAmortizationData.slice(0, 12));
}

function renderTableRows(rows) {
  const tableBody = document.getElementById('amortization-table-body');
  if (!tableBody) return;

  tableBody.innerHTML = rows.map(r => `
    <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors border-b border-slate-100 dark:border-slate-800/60 text-xs sm:text-sm">
      <td class="px-4 py-3 font-semibold text-slate-700 dark:text-slate-300">الشهر ${r.month} (سنة ${r.year})</td>
      <td class="px-4 py-3 font-medium text-slate-800 dark:text-slate-200">${formatCurrency(r.monthlyPayment)}</td>
      <td class="px-4 py-3 text-emerald-600 dark:text-emerald-400 font-medium">${formatCurrency(r.principalPayment)}</td>
      <td class="px-4 py-3 text-amber-600 dark:text-amber-400 font-medium">${formatCurrency(r.interestPayment)}</td>
      <td class="px-4 py-3 text-slate-600 dark:text-slate-400">${formatCurrency(r.balance)}</td>
    </tr>
  `).join('');
}

/**
 * Export Amortization Table to CSV
 */
function exportAmortizationCSV() {
  if (!currentAmortizationData || currentAmortizationData.length === 0) {
    showToast('لا تتوفر بيانات للتصدير حالياً', 'error');
    return;
  }

  let csvContent = "\uFEFF"; // UTF-8 BOM for Arabic text in Excel
  csvContent += "الشهر,السنة,القسط الشهري,الأصل المدفوع,الفائدة المدفوعة,الرصيد المتبقي\n";

  currentAmortizationData.forEach(row => {
    csvContent += `${row.month},${row.year},${row.monthlyPayment.toFixed(2)},${row.principalPayment.toFixed(2)},${row.interestPayment.toFixed(2)},${row.balance.toFixed(2)}\n`;
  });

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', 'جدول_سداد_القسط_العقاري.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  showToast('تم تحميل جدول السداد بصيغة CSV بنجاح', 'success');
}

/**
 * Reset Mortgage Form Values
 */
function resetMortgageForm() {
  document.getElementById('property-price').value = 1000000;
  document.getElementById('property-price-range').value = 1000000;
  document.getElementById('down-payment').value = 15;
  document.getElementById('down-payment-range').value = 15;
  document.getElementById('interest-rate').value = 4.5;
  document.getElementById('interest-rate-range').value = 4.5;
  document.getElementById('loan-tenure').value = 25;
  document.getElementById('loan-tenure-range').value = 25;
  document.getElementById('admin-fees').value = 1.0;

  clearInputError('property-price', 'property-price-error');
  clearInputError('down-payment', 'down-payment-error');
  clearInputError('interest-rate', 'interest-rate-error');
  clearInputError('loan-tenure', 'loan-tenure-error');

  calculateMortgage();
  showToast('تم إعادة تعيين جميع المدخلات للقيم الافتراضية', 'info');
}
