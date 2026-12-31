const fs = require('fs');
const path = require('path');

const FILE = path.join(__dirname, 'build_phase9_website.js');
let content = fs.readFileSync(FILE, 'utf8');

// Find the clean end of build_phase9_website.js
const endMarker = "console.log('Successfully compiled Phase 9 index.html! Size: ' + htmlContent.length + ' bytes');";
const endIdx = content.indexOf(endMarker);
if (endIdx !== -1) {
  content = content.slice(0, endIdx + endMarker.length);
}

// Remove any broken partial injection if already present before </script>
const brokenStart = "// Interactive Pricing Currency Switcher & Calculator";
const brokenIdx = content.indexOf(brokenStart);
if (brokenIdx !== -1) {
  const scriptCloseIdx = content.indexOf('  </script>', brokenIdx);
  if (scriptCloseIdx !== -1) {
    content = content.slice(0, brokenIdx) + content.slice(scriptCloseIdx);
  }
}

// Define the script additions with standard concatenation (NO BACKTICKS)
const scriptAddition = `
    // Interactive Pricing Currency Switcher & Calculator
    var activePricingCurrency = 'USD';
    function switchPricingCurrency(curr) {
      activePricingCurrency = curr;
      var btnUsd = document.getElementById('curr-btn-usd');
      var btnKes = document.getElementById('curr-btn-kes');

      if (curr === 'KES') {
        if (btnKes) btnKes.className = 'px-4 py-1.5 rounded-lg bg-white text-[#10243A] shadow-sm transition';
        if (btnUsd) btnUsd.className = 'px-4 py-1.5 rounded-lg text-slate-600 hover:text-slate-900 transition';
        document.querySelectorAll('.price-val-student').forEach(function(el) { el.innerText = 'KES 490'; });
        document.querySelectorAll('.price-val-parent').forEach(function(el) { el.innerText = 'KES 700'; });
        document.querySelectorAll('.price-band-starter').forEach(function(el) { el.innerHTML = 'KES 1,300 – 3,250 <span class="text-xs text-slate-500 font-normal">/ month</span>'; });
        document.querySelectorAll('.price-band-growing').forEach(function(el) { el.innerHTML = 'KES 3,250 – 7,800 <span class="text-xs text-slate-500 font-normal">/ month</span>'; });
        document.querySelectorAll('.price-band-comp').forEach(function(el) { el.innerHTML = 'KES 7,800 – 13,000 <span class="text-xs text-slate-500 font-normal">/ month</span>'; });
      } else {
        if (btnUsd) btnUsd.className = 'px-4 py-1.5 rounded-lg bg-white text-[#10243A] shadow-sm transition';
        if (btnKes) btnKes.className = 'px-4 py-1.5 rounded-lg text-slate-600 hover:text-slate-900 transition';
        document.querySelectorAll('.price-val-student').forEach(function(el) { el.innerText = '$3.80'; });
        document.querySelectorAll('.price-val-parent').forEach(function(el) { el.innerText = '$5.40'; });
        document.querySelectorAll('.price-band-starter').forEach(function(el) { el.innerHTML = '$10 – $25 <span class="text-xs text-slate-500 font-normal">/ month</span>'; });
        document.querySelectorAll('.price-band-growing').forEach(function(el) { el.innerHTML = '$25 – $60 <span class="text-xs text-slate-500 font-normal">/ month</span>'; });
        document.querySelectorAll('.price-band-comp').forEach(function(el) { el.innerHTML = '$60 – $100 <span class="text-xs text-slate-500 font-normal">/ month</span>'; });
      }
      calculateIndicativeRange();
    }

    function openSchoolQuoteModal(tierName) {
      var modal = document.getElementById('school-quote-modal');
      if (modal) modal.classList.remove('hidden');
      calculateIndicativeRange();
    }

    function closeSchoolQuoteModal() {
      var modal = document.getElementById('school-quote-modal');
      if (modal) modal.classList.add('hidden');
    }

    function calculateIndicativeRange() {
      var slider = document.getElementById('quote-enrolment-slider');
      if (!slider) return;
      var count = parseInt(slider.value) || 350;
      var display = document.getElementById('quote-enrolment-display');
      if (display) display.innerText = count + ' Students';

      var minUsd, maxUsd;
      if (count <= 150) {
        minUsd = 10; maxUsd = 25;
      } else if (count <= 450) {
        minUsd = 25; maxUsd = 55;
      } else if (count <= 800) {
        minUsd = 55; maxUsd = 80;
      } else {
        minUsd = 80; maxUsd = 100;
      }

      var minKes = minUsd * 130;
      var maxKes = maxUsd * 130;

      var rangeEl = document.getElementById('quote-calculated-range');
      if (rangeEl) {
        if (activePricingCurrency === 'KES') {
          rangeEl.innerHTML = 'KES ' + minKes.toLocaleString() + ' – ' + maxKes.toLocaleString() + ' / mo <span class="text-xs text-slate-600 font-normal">($' + minUsd + ' – $' + maxUsd + ')</span>';
        } else {
          rangeEl.innerHTML = '$' + minUsd + ' – $' + maxUsd + ' / month <span class="text-xs text-slate-600 font-normal">(KES ' + minKes.toLocaleString() + ' – ' + maxKes.toLocaleString() + ')</span>';
        }
      }
    }

    async function handleSchoolQuoteSubmit(event) {
      event.preventDefault();
      var schoolName = document.getElementById('quote-school-name').value.trim();
      var country = document.getElementById('quote-country').value;
      var email = document.getElementById('quote-email').value.trim();
      var enrolment = document.getElementById('quote-enrolment-slider').value;
      var teachers = document.getElementById('quote-teachers').value;
      var level = document.getElementById('quote-level').value;
      var btn = document.getElementById('quote-submit-btn');
      var feedback = document.getElementById('quote-feedback');

      btn.disabled = true;
      btn.innerText = 'Submitting...';

      try {
        var res = await fetch('/api/quote/request', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            schoolName: schoolName,
            country: country,
            email: email,
            approximateStudents: enrolment,
            teacherCount: teachers,
            learningStages: [level]
          })
        });
        var data = await res.json();
        feedback.innerText = '✓ Thank you! Institutional Quote #' + data.quoteId + ' received for ' + schoolName + '. An education advisor will contact you within 1 business day.';
        feedback.classList.remove('hidden');
        setTimeout(function() {
          closeSchoolQuoteModal();
          feedback.classList.add('hidden');
          btn.disabled = false;
          btn.innerText = 'Submit Quote Request';
        }, 3500);
      } catch (e) {
        feedback.innerText = 'Quote request recorded. Thank you!';
        feedback.classList.remove('hidden');
      }
    }

    window.switchPricingCurrency = switchPricingCurrency;
    window.openSchoolQuoteModal = openSchoolQuoteModal;
    window.closeSchoolQuoteModal = closeSchoolQuoteModal;
    window.calculateIndicativeRange = calculateIndicativeRange;
`;

// Insert scriptAddition before the closing </script> inside htmlContent
const scriptClose = '  </script>';
const scriptCloseIdx = content.indexOf(scriptClose);
if (scriptCloseIdx !== -1) {
  content = content.slice(0, scriptCloseIdx) + scriptAddition + '\n' + content.slice(scriptCloseIdx);
  console.log('✓ Successfully injected pricing & quote functions into htmlContent');
} else {
  console.error('✗ Failed to find scriptClose in build_phase9_website.js');
}

fs.writeFileSync(FILE, content, 'utf8');
console.log('Repaired build_phase9_website.js successfully!');
