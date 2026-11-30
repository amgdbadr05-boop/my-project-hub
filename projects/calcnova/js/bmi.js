/**
 * Body Mass Index (BMI) & Health Calculator Module
 * Calculates BMI score, weight status, ideal weight range, BMR, and daily calorie needs.
 */

function initBMICalculator() {
  const heightInput = document.getElementById('bmi-height');
  const weightInput = document.getElementById('bmi-weight');
  const ageInput = document.getElementById('bmi-age');
  const genderInputs = document.querySelectorAll('input[name="bmi-gender"]');
  const activityLevelSelect = document.getElementById('bmi-activity');

  const calcBmiBtn = document.getElementById('calc-bmi-btn');
  const resetBmiBtn = document.getElementById('reset-bmi-btn');

  [heightInput, weightInput, ageInput, activityLevelSelect].forEach(elem => {
    if (elem) elem.addEventListener('input', calculateBMI);
  });

  genderInputs.forEach(input => {
    input.addEventListener('change', calculateBMI);
  });

  if (calcBmiBtn) {
    calcBmiBtn.addEventListener('click', () => {
      calculateBMI();
      showToast('تم حساب مؤشر كتلة الجسم بنجاح', 'success');
    });
  }

  if (resetBmiBtn) {
    resetBmiBtn.addEventListener('click', resetBMIForm);
  }

  // Initial Calculation
  calculateBMI();
}

function calculateBMI() {
  const heightCm = parseFloat(document.getElementById('bmi-height').value) || 0;
  const weightKg = parseFloat(document.getElementById('bmi-weight').value) || 0;
  const age = parseInt(document.getElementById('bmi-age').value) || 25;
  const genderElem = document.querySelector('input[name="bmi-gender"]:checked');
  const gender = genderElem ? genderElem.value : 'male';
  const activityMultiplier = parseFloat(document.getElementById('bmi-activity').value) || 1.2;

  // Validation
  let hasError = false;
  if (heightCm <= 50 || heightCm > 250) {
    showInputError('bmi-height', 'bmi-height-error', 'يرجى إدخال طول صحيح بالسم (بين 50 و 250 سم)');
    hasError = true;
  } else {
    clearInputError('bmi-height', 'bmi-height-error');
  }

  if (weightKg <= 20 || weightKg > 350) {
    showInputError('bmi-weight', 'bmi-weight-error', 'يرجى إدخال وزن صحيح بالكيلوجرام (بين 20 و 350 كجم)');
    hasError = true;
  } else {
    clearInputError('bmi-weight', 'bmi-weight-error');
  }

  if (hasError) return;

  // BMI Calculation: weight (kg) / (height (m))^2
  const heightM = heightCm / 100;
  const bmiScore = weightKg / (heightM * heightM);

  // Status Category
  let category = '';
  let categoryClass = '';
  let indicatorPercent = 0; // for indicator bar (0% - 100%)

  if (bmiScore < 18.5) {
    category = 'نقص في الوزن (نحافة)';
    categoryClass = 'text-blue-500 bg-blue-50 dark:bg-blue-900/30';
    indicatorPercent = Math.min(25, (bmiScore / 18.5) * 25);
  } else if (bmiScore >= 18.5 && bmiScore < 24.9) {
    category = 'وزن مثالي وطبيعي';
    categoryClass = 'text-emerald-500 bg-emerald-50 dark:bg-emerald-900/30';
    indicatorPercent = 25 + ((bmiScore - 18.5) / (24.9 - 18.5)) * 25;
  } else if (bmiScore >= 25 && bmiScore < 29.9) {
    category = 'زيادة في الوزن (وزن زائد)';
    categoryClass = 'text-amber-500 bg-amber-50 dark:bg-amber-900/30';
    indicatorPercent = 50 + ((bmiScore - 25) / (29.9 - 25)) * 25;
  } else {
    category = 'سمنة (تستوجب الانتباه)';
    categoryClass = 'text-red-500 bg-red-50 dark:bg-red-900/30';
    indicatorPercent = 75 + Math.min(25, ((bmiScore - 30) / 10) * 25);
  }

  // Ideal Weight Range (BMI 18.5 to 24.9)
  const minIdealWeight = (18.5 * heightM * heightM).toFixed(1);
  const maxIdealWeight = (24.9 * heightM * heightM).toFixed(1);

  // BMR (Mifflin-St Jeor Formula)
  // Male: (10 * weight) + (6.25 * height) - (5 * age) + 5
  // Female: (10 * weight) + (6.25 * height) - (5 * age) - 161
  let bmr = (10 * weightKg) + (6.25 * heightCm) - (5 * age);
  if (gender === 'male') {
    bmr += 5;
  } else {
    bmr -= 161;
  }

  // Daily Calorie Need (TDEE)
  const tdee = Math.round(bmr * activityMultiplier);

  // Update UI Stats
  document.getElementById('res-bmi-score').innerText = bmiScore.toFixed(1);
  
  const statusElem = document.getElementById('res-bmi-status');
  if (statusElem) {
    statusElem.innerText = category;
    statusElem.className = `px-4 py-1.5 rounded-full font-bold text-sm sm:text-base transition-all inline-block ${categoryClass}`;
  }

  const indicatorElem = document.getElementById('bmi-indicator-pin');
  if (indicatorElem) {
    indicatorElem.style.right = `${Math.min(98, Math.max(2, indicatorPercent))}%`;
  }

  document.getElementById('res-ideal-weight').innerText = `${minIdealWeight} - ${maxIdealWeight} كجم`;
  document.getElementById('res-bmr').innerText = `${Math.round(bmr)} سعرة`;
  document.getElementById('res-tdee').innerText = `${tdee} سعرة / يومياً`;
}

function resetBMIForm() {
  document.getElementById('bmi-height').value = 175;
  document.getElementById('bmi-weight').value = 75;
  document.getElementById('bmi-age').value = 28;
  document.getElementById('bmi-gender-male').checked = true;
  document.getElementById('bmi-activity').value = 1.2;

  clearInputError('bmi-height', 'bmi-height-error');
  clearInputError('bmi-weight', 'bmi-weight-error');

  calculateBMI();
  showToast('تم إعادة تعيين مدخلات حاسبة الصحة', 'info');
}
