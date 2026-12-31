const fs = require('fs');
let html = fs.readFileSync('teacher.html', 'utf8');

const markingWorkspaceJs = `
    // VIEW 7: MARKING AND FEEDBACK WORKSPACE
    let allMarkingSubmissions = [];
    async function renderMarkingWorkspace() {
      try {
        const res = await fetch('/api/teacher/assignments/asg-ke-sci-01');
        const data = await res.json();
        if (data.success && data.submissions) {
          allMarkingSubmissions = data.submissions.map(s => ({
            ...s,
            asgId: 'asg-ke-sci-01',
            asgTitle: data.assignment.title,
            className: data.assignment.className
          }));
        }
        filterMarkingSubmissions();
      } catch (err) {
        console.error('Error loading marking workspace:', err);
      }
    }

    function filterMarkingSubmissions() {
      const filter = document.getElementById('marking-filter-status')?.value || 'all';
      const tbody = document.getElementById('marking-workspace-tbody');
      if (!tbody) return;

      let list = allMarkingSubmissions;
      if (filter === 'awaiting') {
        list = list.filter(s => s.status === 'awaiting_marking');
      } else if (filter === 'marked') {
        list = list.filter(s => s.status === 'marked');
      }

      const awaitingCount = allMarkingSubmissions.filter(s => s.status === 'awaiting_marking').length;
      const markedCount = allMarkingSubmissions.filter(s => s.status === 'marked').length;
      const kpiAwaiting = document.getElementById('marking-kpi-awaiting');
      const kpiGraded = document.getElementById('marking-kpi-graded');
      const badgeNav = document.getElementById('badge-nav-marking-count');
      if (kpiAwaiting) kpiAwaiting.innerText = awaitingCount;
      if (kpiGraded) kpiGraded.innerText = markedCount;
      if (badgeNav) badgeNav.innerText = awaitingCount;

      if (list.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="py-8 text-center text-slate-400">No submissions found matching this filter.</td></tr>';
        return;
      }

      tbody.innerHTML = list.map(sub => \`
        <tr class="hover:bg-slate-50 transition">
          <td class="py-3 px-3">
            <span class="font-bold text-[#10243A] block">\${sub.studentName}</span>
            <span class="text-[10px] text-slate-400 font-mono">\${sub.studentId}</span>
          </td>
          <td class="py-3 px-3 font-medium text-slate-700">\${sub.asgTitle}</td>
          <td class="py-3 px-3 text-slate-500">\${sub.className}</td>
          <td class="py-3 px-3 text-slate-500 font-mono text-[11px]">\${sub.submittedAt ? new Date(sub.submittedAt).toLocaleDateString() : 'Today'}</td>
          <td class="py-3 px-3 text-center font-bold text-slate-900">\${sub.totalScore !== null ? sub.totalScore + '/' + sub.maxScore : '—'}</td>
          <td class="py-3 px-3 text-center">
            <span class="px-2 py-0.5 rounded text-[10px] font-bold \${sub.status === 'marked' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'}">
              \${sub.status === 'marked' ? 'Graded & Verified' : 'Needs Marking'}
            </span>
          </td>
          <td class="py-3 px-3 text-right">
            <button onclick="openSubmissionsModal('\${sub.asgId}'); openGradingPanel('\${sub.asgId}', '\${sub.studentId}', '\${sub.studentName}', '\${sub.manualScore || 5}', '\${sub.teacherFeedback || ''}')" class="px-3 py-1.5 rounded-lg bg-[#10243A] hover:bg-[#128F88] text-white font-bold text-xs transition">
              \${sub.status === 'marked' ? 'Edit Feedback' : 'Grade & Rubric'}
            </button>
          </td>
        </tr>
      \`).join('');
    }
`;

// Insert before the closing script tag
if (!html.includes('function renderMarkingWorkspace')) {
  html = html.replace('</script>\n\n</body>', markingWorkspaceJs + '\n</script>\n\n</body>');
  fs.writeFileSync('teacher.html', html, 'utf8');
  console.log('✓ Added renderMarkingWorkspace to teacher.html');
} else {
  console.log('renderMarkingWorkspace already exists');
}
