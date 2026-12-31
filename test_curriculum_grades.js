const CurriculumData = require('./curriculum_data');

const testGrades = [
  'PP1', 'PP2', 
  'Grade 1', 'Grade 2', 'Grade 3', 
  'Grade 4', 'Grade 5', 'Grade 6', 
  'Grade 7', 'Grade 8', 'Grade 9', 
  'Grade 10', 'Grade 11', 'Grade 12'
];

for (const g of testGrades) {
  const areas = CurriculumData.getLearningAreasForGrade(g, g.includes('10') ? 'STEM Pathway' : null);
  console.log(`${g}: ${areas.length} learning areas ->`, areas.slice(0, 4).map(a => a.name).join(', ') + (areas.length > 4 ? '...' : ''));
}
