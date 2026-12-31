const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'index.html');
let content = fs.readFileSync(filePath, 'utf8');

const sortFunction = `
    function sortAndRankLeaderboard() {
      const user = AppState.leaderboardForm11B.find(s => s.isUser);
      if (user) {
        user.xp = AppState.userPoints;
      }
      AppState.leaderboardForm11B.sort((a, b) => b.xp - a.xp);
      AppState.leaderboardForm11B.forEach((s, idx) => {
        s.rank = idx + 1;
      });
    }
`;

// Insert sortAndRankLeaderboard before renderHomeLeaderboardPreview
content = content.replace(
  'function renderHomeLeaderboardPreview() {',
  sortFunction + '\n    function renderHomeLeaderboardPreview() {\n      sortAndRankLeaderboard();'
);

// Also call sortAndRankLeaderboard inside renderLeaderboard
content = content.replace(
  "function renderLeaderboard(scope = 'form11b') {",
  "function renderLeaderboard(scope = 'form11b') {\n      sortAndRankLeaderboard();"
);

// Refine motivation banner inside renderHomeLeaderboardPreview
const oldMotivationBlock = `      // Calculate XP difference to next rank
      const rank2Student = AppState.leaderboardForm11B.find(s => s.rank === 2);
      const xpDifference = rank2Student ? Math.max(0, rank2Student.xp - AppState.userPoints) : 130;`;

const newMotivationBlock = `      // Find student and target for next rank
      const userStudent = AppState.leaderboardForm11B.find(s => s.isUser) || { rank: 3, xp: AppState.userPoints };
      let bannerTitle = 'Next Rank Opportunity:';
      let bannerText = '';

      if (userStudent.rank === 1) {
        bannerTitle = '🏆 Form 11B Class Leader:';
        bannerText = 'Outstanding! You are currently ranked #1 in Form 11B. Maintain your daily study streak to defend your lead!';
      } else {
        const nextAbove = AppState.leaderboardForm11B.find(s => s.rank === userStudent.rank - 1);
        const diff = nextAbove ? Math.max(10, nextAbove.xp - userStudent.xp + 10) : 120;
        bannerTitle = '⚡ Opportunity to Reach #' + (userStudent.rank - 1) + ':';
        bannerText = \`You are only <strong class="text-amber-700 dark:text-amber-300 font-extrabold">\${diff} XP</strong> away from overtaking \${nextAbove ? nextAbove.name : 'the next student'}! Complete today's homework or active recall questions to advance.\`;
      }`;

content = content.replace(oldMotivationBlock, newMotivationBlock);

content = content.replace(
  `<div class="font-bold flex items-center gap-1.5">\n              <span>⚡</span>\n              <span>Next Rank Opportunity:</span>\n            </div>\n            <p class="text-[11px] leading-relaxed">\n              You are only <strong class="text-amber-700 dark:text-amber-300 font-extrabold">\${xpDifference} XP</strong> away from #2 Sophia Chen! Complete today's homework or answer active recall questions to advance.\n            </p>`,
  `<div class="font-bold flex items-center gap-1.5">\n              <span>\${userStudent.rank === 1 ? '🏆' : '⚡'}</span>\n              <span>\${bannerTitle}</span>\n            </div>\n            <p class="text-[11px] leading-relaxed">\n              \${bannerText}\n            </p>`
);

fs.writeFileSync(filePath, content, 'utf8');
console.log('✅ Applied dynamic leaderboard sorting and rank progression');
