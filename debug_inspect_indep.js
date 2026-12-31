async function run() {
  const res = await fetch('http://localhost:3030/api/independent/overview');
  const data = await res.json();
  console.log('Learner keys:', Object.keys(data.learner || {}));
  console.log('Learner sample:', JSON.stringify(data.learner).slice(0, 300));
}
run();
