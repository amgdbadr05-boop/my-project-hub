/**
 * Net & Gross Salary Calculator Module
 * Calculates net income, social insurance / pension deductions, allowances, and annual projections.
 */

let salaryDonutChart = null;

function initSalaryCalculator() {
  const basicSalaryInput = document.getElementById('basic-salary');
  const housingAllowanceInput = document.getElementById('housing-allowance');
  const transportAllowanceInput = document.getElementById('transport-allowance');
  const otherAllowancesInput = document.getElementById('other-allowances');
  const deductionRateInput = document.getElementById('deduction-rate');
  const otherDeductionsInput = document.getElementById('other-deductions');

  const calcSalaryBtn = document.getElementById('calc-salary-btn');
  const resetSalaryBtn = document.getElementById('reset-salary-btn');

  const salaryInputs = [
    basicSalaryInput, housingAllowanceInput, transportAllowanceInput,
    otherAllowancesInput, deductionRateInput, otherDeductionsInput
  ];

  salaryInputs.forEach(input => {
    if (input) {
      input.addEventListener('input', calculateSalary);
    }
  });

  if (calcSalaryBtn) {
    calcSalaryBtn.addEventListener('click', () => {
      calculateSalary();
      showToast('تم حساب صافي الراتب بنجاح', 'success');
    });
  }

  if (resetSalaryBtn) {
    resetSalaryBtn.addEventListener('click', resetSalaryForm);
  }

  // Initial Calculation
  calculateSalary();
}

function calculateSalary() {
  const basicSalary = parseFloat(document.getElementById('basic-salary').value) || 0;
  const housingAllowance = parseFloat(document.getElementById('housing-allowance').value) || 0;
  const transportAllowance = parseFloat(document.getElementById('transport-allowance').value) || 0;
  const otherAllowances = parseFloat(document.getElementById('other-allowances').value) || 0;
  const deductionPercent = parseFloat(document.getElementById('deduction-rate').value) || 0;
  const otherDeductions = parseFloat(document.getElementById('other-deductions').value) || 0;

  // Validation
  let hasError = false;
  if (basicSalary <= 0) {
    showInputError('basic-salary', 'basic-salary-error', 'يرجى إدخال قيمة الراتب الأساسي أكبر من الصفر');
    hasError = true;
  } else {
    clearInputError('basic-salary', 'basic-salary-error');
  }

  if (hasError) return;

  // Total Allowances
  const totalAllowances = housingAllowance + transportAllowance + otherAllowances;
  
  // Gross Salary
  const grossSalary = basicSalary + totalAllowances;

  // Social Insurance / Pension Deduction (usually calculated on Basic Salary + Housing Allowance)
  const pensionBase = basicSalary + housingAllowance;
  const pensionDeduction = pensionBase * (deductionPercent / 100);

  // Total Deductions
  const totalDeductions = pensionDeduction + otherDeductions;

  // Net Monthly Salary
  const netSalary = grossSalary - totalDeductions;

  // Annual Net Income
  const annualNetSalary = netSalary * 12;

  // Update UI Stats
  document.getElementById('res-net-salary').innerText = formatCurrency(netSalary);
  document.getElementById('res-gross-salary').innerText = formatCurrency(grossSalary);
  document.getElementById('res-total-allowances').innerText = formatCurrency(totalAllowances);
  document.getElementById('res-pension-deduction').innerText = formatCurrency(pensionDeduction);
  document.getElementById('res-total-deductions').innerText = formatCurrency(totalDeductions);
  document.getElementById('res-annual-salary').innerText = formatCurrency(annualNetSalary);

  // Render Salary Breakdown Donut Chart
  renderSalaryChart(basicSalary, totalAllowances, totalDeductions, netSalary);
}

function renderSalaryChart(basic, allowances, deductions, net) {
  const ctx = document.getElementById('salary-donut-chart');
  if (!ctx) return;

  if (salaryDonutChart) {
    salaryDonutChart.destroy();
  }

  const isDarkMode = document.documentElement.classList.contains('dark');
  const textColor = isDarkMode ? '#f8fafc' : '#1e293b';

  salaryDonutChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['الراتب الأساسي', 'إجمالي البدلات', 'إجمالي الخصومات والتأمينات'],
      datasets: [{
        data: [basic, allowances, deductions],
        backgroundColor: [
          '#3b82f6', // Blue for Basic
          '#10b981', // Emerald for Allowances
          '#ef4444'  // Red for Deductions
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

function resetSalaryForm() {
  document.getElementById('basic-salary').value = 12000;
  document.getElementById('housing-allowance').value = 3000;
  document.getElementById('transport-allowance').value = 1000;
  document.getElementById('other-allowances').value = 0;
  document.getElementById('deduction-rate').value = 9.75;
  document.getElementById('other-deductions').value = 0;

  clearInputError('basic-salary', 'basic-salary-error');
  calculateSalary();
  showToast('تم إعادة تعيين مدخلات حاسبة الرواتب', 'info');
}
