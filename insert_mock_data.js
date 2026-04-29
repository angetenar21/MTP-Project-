const db = require('./server/db');
const { getTestConfig } = require('./client/src/testConfigs');

// Make sure the project is initialized
const project = db.prepare('SELECT id FROM projects LIMIT 1').get();
if (!project) {
  console.log("No project found!");
  process.exit(1);
}

const tests = ['UCS', 'CSS', 'TXC', 'PLT', 'TST', 'SHR', 'IHI', 'BPS', 'SWL'];

tests.forEach((testType) => {
  const config = getTestConfig(testType);
  if (!config) return;

  // Insert apparatus if it doesn't exist
  let app = db.prepare('SELECT id FROM apparatus WHERE project_id=? AND test_type=?').get(project.id, testType);
  if (!app) {
    db.prepare('INSERT INTO apparatus (project_id, test_type, apparatus_name) VALUES (?,?,?)').run(project.id, testType, 'MTS-815 Rock Testing System');
  }
  
  // We already inserted one in previous run (UCS-01 etc). Let's add 3 more for each tab.
  for (let num = 2; num <= 4; num++) {
    // Extract values from placeholders, but add a little randomness so results differ
    const fields = {};
    config.fields.forEach(f => {
      if (f.ph !== undefined) {
        if (f.t === 'number') {
          // slight variation (+/- 5%)
          const val = parseFloat(f.ph);
          const variation = val * 0.05 * (Math.random() > 0.5 ? 1 : -1);
          fields[f.k] = Number((val + variation).toFixed(2));
        } else {
          fields[f.k] = f.ph;
        }
      } else if (f.t === 'select' && f.opts && f.opts.length > 0) {
        fields[f.k] = f.opts[Math.floor(Math.random() * f.opts.length)];
      } else if (f.t === 'date') {
        fields[f.k] = new Date().toISOString().split('T')[0];
      } else {
        fields[f.k] = '';
      }
    });

    // Calculate results
    const results = config.calc(fields);

    // Insert specimen
    const specimenNo = `${testType}-0${num}`;
    const info = db.prepare('INSERT INTO specimens (project_id, test_type, specimen_no, fields_json, results_json) VALUES (?,?,?,?,?)')
      .run(project.id, testType, specimenNo, JSON.stringify(fields), JSON.stringify(results));

    // Insert some raw data mock rows
    for (let j = 0; j < 5; j++) {
      const rawData = {};
      config.rawCols.forEach(c => {
        rawData[c] = (Math.random() * 100).toFixed(2);
      });
      db.prepare('INSERT INTO raw_data (specimen_id, row_index, data_json) VALUES (?,?,?)')
        .run(info.lastInsertRowid, j, JSON.stringify(rawData));
    }
    
    console.log(`Inserted mock data for ${testType} (${specimenNo})`);
  }
});
console.log("Additional mock data insertion complete.");
