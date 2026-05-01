import { useState, useRef, useCallback, useEffect } from 'react';
import { api } from '../api';
import { TEST_CONFIGS, getTestConfig } from '../testConfigs';
import { Icon } from '../icons';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine } from 'recharts';

const PI = Math.PI;

function parseCSV(text) {
  const lines = text.trim().split('\n').filter(l => l.trim());
  if (lines.length < 2) return { headers: [], rows: [] };
  const sep = lines[0].includes('\t') ? '\t' : ',';
  const headers = lines[0].split(sep).map(h => h.trim().replace(/^"|"$/g, ''));
  const rows = lines.slice(1).map(line => {
    const vals = line.split(sep).map(v => v.trim().replace(/^"|"$/g, ''));
    const obj = {};
    headers.forEach((h, i) => { obj[h] = vals[i] || ''; });
    return obj;
  });
  return { headers, rows };
}

function StressStrainChart({ data, xKeyAxial, xKeyLateral, yKey, title }) {
  const formattedData = data.map(d => ({
    ...d, axial: +d[xKeyAxial] || 0,
    lateral: -(Math.abs(+d[xKeyLateral] || 0)), stress: +d[yKey] || 0
  }));
  return (
    <div className="chart-container" style={{ width: '100%', height: 400 }}>
      <h4 style={{ textAlign: 'center', marginBottom: 12, color: 'var(--text)' }}>{title}</h4>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={formattedData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
          <XAxis type="number" dataKey="axial" xAxisId="bottom" label={{ value: 'Axial Strain (×10⁻⁵)', position: 'bottom', fill: 'var(--muted)' }} stroke="var(--muted)" />
          <XAxis type="number" dataKey="lateral" xAxisId="top" hide />
          <YAxis label={{ value: 'Stress (MPa)', angle: -90, position: 'insideLeft', fill: 'var(--muted)' }} stroke="var(--muted)" />
          <Tooltip contentStyle={{ backgroundColor: 'var(--surface2)', borderColor: 'var(--border)', color: 'var(--text)' }} />
          <Legend verticalAlign="top" height={36} />
          <ReferenceLine x={0} stroke="var(--muted)" xAxisId="bottom" />
          <Line xAxisId="bottom" type="monotone" dataKey="stress" name="Axial" stroke="#4f9cf9" dot={false} strokeWidth={2} />
          <Line xAxisId="top" type="monotone" dataKey="stress" name="Lateral" stroke="#f66" dot={false} strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function linReg(xs, ys) {
  const n = xs.length; if (n < 2) return { slope: 0 };
  const sx = xs.reduce((a,v)=>a+v,0), sy = ys.reduce((a,v)=>a+v,0);
  const sxy = xs.reduce((a,v,i)=>a+v*ys[i],0), sx2 = xs.reduce((a,v)=>a+v*v,0);
  return { slope: (n*sxy-sx*sy)/(n*sx2-sx*sx) };
}

export default function CalculationsEngine() {
  const [testType, setTestType] = useState('UCS');
  const [parsed, setParsed] = useState(null);
  const [results, setResults] = useState(null);
  const [dims, setDims] = useState({});
  const [history, setHistory] = useState([]);
  const [calcSteps, setCalcSteps] = useState([]);
  const fileRef = useRef();
  const config = getTestConfig(testType);

  useEffect(() => {
    api.getCalcHistory().then(setHistory).catch(console.error);
  }, []);

  const handleFile = (e) => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => { setParsed(parseCSV(ev.target.result)); setResults(null); };
    reader.readAsText(file);
  };

  const runCalc = useCallback(() => {
    if (!parsed || !parsed.rows.length) return;
    const rows = parsed.rows;
    const D = +dims.diameter || 50, H = +dims.height || 100, t = +dims.thickness || 27;
    const sigma3 = +dims.confining_pressure || 0;
    const normalLoad = +dims.normal_load || 0;
    const shearArea = +dims.shear_area || 2500; // e.g. 50x50 mm box
    const De = +dims.de || D || 50;

    // A₀ = π(D/2)² mm²
    const A0 = PI * (D / 2) ** 2;

    const findCol = (kws) => parsed.headers.find(h => kws.some(k => h.toLowerCase().includes(k)));
    const stressCol = findCol(['stress','mpa']);
    const axialCol = findCol(['axial']);
    const lateralCol = findCol(['lateral','diametric']);
    const pressureCol = findCol(['pressure','load','force','kn']);

    const stresses = rows.map(r => +(r[stressCol] || 0));
    const axials   = rows.map(r => +(r[axialCol] || 0));   // ×10⁻⁵
    const laterals = rows.map(r => +(r[lateralCol] || 0));  // ×10⁻⁵
    const pressures= rows.map(r => +(r[pressureCol] || 0));

    const maxStress = Math.max(...stresses);
    const maxPressure = Math.max(...pressures);
    const peakIdx = stresses.indexOf(maxStress);
    // σc = P(kN)×1000 / A₀(mm²) = N/mm² = MPa
    const ucs = maxStress > 0 ? maxStress : (A0 > 0 ? (maxPressure*1000)/A0 : 0);

    // Strains at failure
    const axFail = axials[peakIdx]||0, latFail = laterals[peakIdx]||0;
    // εᵥ = εₐ + 2εd
    const volFail = axFail + 2*latFail;

    // ── Young's Modulus (3 methods) ──
    // Strains ×10⁻⁵ → dimensionless = val×1e-5. E(MPa)=Δσ/(Δε×1e-5). E(GPa)=E(MPa)/1000
    const half = ucs/2;
    const i50 = stresses.findIndex(s => s >= half);

    // 1) Tangent at 50% σc
    let Etan = 0;
    if (i50 > 1) { const ds=stresses[i50]-stresses[i50-2], de=axials[i50]-axials[i50-2];
      if (de) Etan = (ds/(de*1e-5))/1000; }

    // 2) Secant: origin → 50% σc
    let Esec = 0;
    if (i50 > 0 && axials[i50]) Esec = (stresses[i50]/(axials[i50]*1e-5))/1000;

    // 3) Average: linear regression 20%–80% σc
    const lo=ucs*0.2, hi=ucs*0.8;
    const ri=[]; stresses.forEach((s,i)=>{ if(s>=lo&&s<=hi&&i<=peakIdx) ri.push(i); });
    let Eavg = 0;
    if (ri.length>=3) { const xs=ri.map(i=>axials[i]*1e-5), ys=ri.map(i=>stresses[i]);
      Eavg = linReg(xs,ys).slope/1000; }

    // ── Poisson's ratio at 50% σc ──
    // ν = |Δε_lateral / Δε_axial|
    let nu = 0;
    if (i50>1) { const dl=Math.abs(laterals[i50]-laterals[i50-2]), da=Math.abs(axials[i50]-axials[i50-2]);
      if(da) nu=dl/da; }

    // ── Crack initiation: volumetric strain reversal ──
    const vols = axials.map((a,i) => a+2*laterals[i]);
    let ciIdx=-1;
    for(let i=1;i<peakIdx;i++){ if(vols[i]<vols[i-1]&&stresses[i]>ucs*0.2){ciIdx=i;break;} }
    const sigCI = ciIdx>=0 ? stresses[ciIdx] : null;

    // ── Build categorised results and steps ──
    const R = [];
    const S = []; // Step-by-step calculations

    S.push(`Initial Area (A₀) = π × (${D}/2)² = ${A0.toFixed(2)} mm²`);

    R.push({ cat:'Specimen Geometry', items:[
      {l:'Initial Cross-Section Area', s:'A₀', v:A0.toFixed(2), u:'mm²'},
      {l:'Length/Diameter Ratio', s:'L/D', v:(H/D).toFixed(2), u:'—'},
      {l:'Data Points Loaded', s:'N', v:rows.length, u:'rows'},
    ]});

    if (testType==='UCS'||testType==='CSS'||testType==='YMP') {
      R.push({ cat:'Strength Results', items:[
        {l:'Uniaxial Compressive Strength', s:'σc', v:ucs.toFixed(3), u:'MPa', p:true},
        {l:'Peak Load', s:'P_max', v:maxPressure.toFixed(2), u:'kN'},
        {l:'Axial Strain at Failure', s:'εₐ', v:axFail.toFixed(2), u:'×10⁻⁵'},
        {l:'Lateral Strain at Failure', s:'εd', v:latFail.toFixed(2), u:'×10⁻⁵'},
        {l:'Volumetric Strain at Failure', s:'εᵥ', v:volFail.toFixed(2), u:'×10⁻⁵'},
      ]});
      R.push({ cat:"Young's Modulus E", items:[
        {l:'Tangent Modulus at 50% σc', s:'E_tan', v:Etan.toFixed(2), u:'GPa', p:true},
        {l:'Secant Modulus (0 → 50% σc)', s:'E_sec', v:Esec.toFixed(2), u:'GPa'},
        {l:'Average Modulus (20–80% σc)', s:'E_avg', v:Eavg.toFixed(2), u:'GPa'},
      ]});
      R.push({ cat:"Poisson's Ratio & Crack Thresholds", items:[
        {l:"Poisson's Ratio at 50% σc", s:'ν', v:nu.toFixed(4), u:'—', p:true},
        ...(sigCI!==null?[
          {l:'Crack Initiation Stress', s:'σ_ci', v:sigCI.toFixed(3), u:'MPa'},
          {l:'σ_ci / σc Ratio', s:'σ_ci/σc', v:(sigCI/ucs).toFixed(3), u:'—'},
        ]:[]),
      ]});
      
      S.push(`Peak Stress (σc) = Peak Load (${maxPressure.toFixed(2)} kN) × 1000 / A₀ (${A0.toFixed(2)} mm²) = ${ucs.toFixed(3)} MPa`);
      S.push(`Volumetric Strain (εᵥ) at failure = εₐ (${axFail.toFixed(2)}) + 2 × εd (${latFail.toFixed(2)}) = ${volFail.toFixed(2)} ×10⁻⁵`);
      if (Etan) S.push(`Tangent Modulus (E_tan) @ 50% σc = Δσ / Δε = ${Etan.toFixed(2)} GPa`);
      if (nu) S.push(`Poisson's Ratio (ν) @ 50% σc = |Δεd / Δεₐ| = ${nu.toFixed(4)}`);
    }

    if (testType==='TST') {
      // σt = 2P(N)/(πDt) — P kN, D,t mm → N/mm² = MPa
      const st = (2*maxPressure*1000)/(PI*D*t);
      R.push({ cat:'Brazilian Tensile Strength', items:[
        {l:'Tensile Strength', s:'σt', v:st.toFixed(3), u:'MPa', p:true},
        {l:'Peak Load', s:'P_max', v:maxPressure.toFixed(2), u:'kN'},
        {l:'t/D Ratio', s:'t/D', v:(t/D).toFixed(3), u:'—'},
      ]});
      S.push(`Tensile Strength (σt) = 2 × P (${maxPressure.toFixed(2)} kN) / (π × D (${D} mm) × t (${t} mm)) = ${st.toFixed(3)} MPa`);
    }

    if (testType==='PLT') {
      const De=D||50;
      // Is = P(N)/De²(mm²) = MPa
      const Is=(maxPressure*1000)/(De*De), F=Math.pow(De/50,0.45), Is50=Is*F;
      R.push({ cat:'Point Load Index', items:[
        {l:'Uncorrected Index', s:'Is', v:Is.toFixed(4), u:'MPa'},
        {l:'Size Correction Factor', s:'F', v:F.toFixed(4), u:'—'},
        {l:'Corrected Index', s:'Is(50)', v:Is50.toFixed(4), u:'MPa', p:true},
        {l:'Estimated UCS (×24)', s:'~σc', v:(24*Is50).toFixed(1), u:'MPa'},
      ]});
      S.push(`Uncorrected Index (Is) = P (${maxPressure.toFixed(2)} kN) / Dₑ² (${De}²) = ${Is.toFixed(4)} MPa`);
      S.push(`Size Correction Factor (F) = (Dₑ / 50)^0.45 = ((${De} / 50)^0.45) = ${F.toFixed(4)}`);
      S.push(`Corrected Index Is(50) = Is (${Is.toFixed(4)}) × F (${F.toFixed(4)}) = ${Is50.toFixed(4)} MPa`);
    }

    if (testType==='TXC') {
      // σ₁ = P(kN)×1000/A₀(mm²) + σ₃
      const s1=(maxPressure*1000)/A0+sigma3, dev=s1-sigma3;
      R.push({ cat:'Triaxial Results', items:[
        {l:'Peak Axial Stress', s:'σ₁', v:s1.toFixed(3), u:'MPa', p:true},
        {l:'Confining Pressure', s:'σ₃', v:sigma3.toFixed(2), u:'MPa'},
        {l:'Deviator Stress', s:'Δσ', v:dev.toFixed(3), u:'MPa'},
        {l:'Max Shear Stress', s:'τ_max', v:(dev/2).toFixed(3), u:'MPa'},
      ]});
      if (Etan>0) R.push({ cat:'Deformability at σ₃', items:[
        {l:'Tangent Modulus', s:'E_tan', v:Etan.toFixed(2), u:'GPa'},
        {l:"Poisson's Ratio", s:'ν', v:nu.toFixed(4), u:'—'},
      ]});
      S.push(`Major Principal Stress (σ₁) = P / A₀ + σ₃ = (${maxPressure.toFixed(2)} kN / ${A0.toFixed(2)} mm²) + ${sigma3.toFixed(2)} MPa = ${s1.toFixed(3)} MPa`);
      S.push(`Deviator Stress (Δσ) = σ₁ - σ₃ = ${s1.toFixed(3)} - ${sigma3.toFixed(2)} = ${dev.toFixed(3)} MPa`);
    }

    if (testType==='SHR') {
      // τ = P / A, σn = N / A
      const tau = shearArea > 0 ? (maxPressure * 1000) / shearArea : 0;
      const sig_n = shearArea > 0 ? (normalLoad * 1000) / shearArea : 0;
      R.push({ cat:'Shear Strength', items:[
        {l:'Peak Shear Stress', s:'τ', v:tau.toFixed(3), u:'MPa', p:true},
        {l:'Normal Stress', s:'σₙ', v:sig_n.toFixed(3), u:'MPa'},
        {l:'Shear Load', s:'P_shear', v:maxPressure.toFixed(2), u:'kN'},
        {l:'Normal Load', s:'P_normal', v:normalLoad.toFixed(2), u:'kN'},
        {l:'Shear Area', s:'A', v:shearArea.toFixed(1), u:'mm²'},
      ]});
      S.push(`Peak Shear Stress (τ) = P_shear (${maxPressure.toFixed(2)} kN) / Area (${shearArea.toFixed(1)} mm²) = ${tau.toFixed(3)} MPa`);
      S.push(`Normal Stress (σₙ) = P_normal (${normalLoad.toFixed(2)} kN) / Area (${shearArea.toFixed(1)} mm²) = ${sig_n.toFixed(3)} MPa`);
    }

    if (testType==='IHI') {
      // Just extract peak load for now
      R.push({ cat:'Indentation Hardness', items:[
        {l:'Peak Load', s:'P', v:maxPressure.toFixed(2), u:'kN', p:true},
      ]});
      S.push(`Peak Load (P) = ${maxPressure.toFixed(2)} kN`);
    }

    setResults(R);
    setCalcSteps(S);

    // Save to history automatically
    api.saveCalcHistory({ test_type: testType, dimensions: dims, results: R })
       .then(() => api.getCalcHistory())
       .then(setHistory)
       .catch(console.error);

  }, [parsed, dims, testType]);

  return (
    <div className="ref-page">
      <div className="ref-header"><div>
        <h2 className="ref-title">Calculations Engine</h2>
        <p className="ref-subtitle">Upload raw testing machine data — auto-calculate ISRM parameters</p>
      </div></div>

      <div className="calc-toolbar">
        <div className="form-grid" style={{ gridTemplateColumns:'repeat(auto-fill,minmax(140px,1fr))' }}>
          <div className="form-group"><label>Test Method</label>
            <select value={testType} onChange={e=>{setTestType(e.target.value);setResults(null);setDims({});}}>
              {TEST_CONFIGS.map(t=><option key={t.key} value={t.key}>{t.key} — {t.name}</option>)}
            </select></div>
          {config?.fields.filter(f => ['diameter', 'height', 'thickness', 'confining_pressure', 'de', 'width', 'shear_area', 'normal_load', 'peak_load', 'penetration_depth'].includes(f.k)).map(f => (
            <div className="form-group" key={f.k}>
              <label>{f.l} {f.u ? `(${f.u})` : ''}</label>
              <input type="number" value={dims[f.k] || ''} onChange={e=>setDims(p=>({...p, [f.k]: e.target.value}))} placeholder={f.ph || ''}/>
            </div>
          ))}
        </div>
        <div style={{display:'flex', justifyContent:'flex-end', gap:'8px', marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--border)'}}>
          <input ref={fileRef} type="file" accept=".csv,.txt,.tsv" onChange={handleFile} style={{display:'none'}}/>
          <button className="btn btn-accent btn-icon" onClick={()=>fileRef.current.click()} style={{ padding: '8px 16px' }}>{Icon.upload}<span>Upload Data</span></button>
          <button className="btn btn-primary btn-icon" onClick={runCalc} disabled={!parsed} style={{ padding: '8px 16px', background: parsed ? 'var(--green)' : 'var(--border)', borderColor: parsed ? 'var(--green)' : 'var(--border)' }}>{Icon.calc}<span>Calculate</span></button>
        </div>
      </div>

      {config&&<div className="formula-bar" style={{margin:'0 0 16px'}}>{config.formula}</div>}

      {parsed&&parsed.rows.length>0&&(
        <div className="section" style={{marginBottom:16}}>
          <div className="section-header"><h3><span className="section-icon">{Icon.data}</span> Raw Data Preview ({parsed.rows.length} rows)</h3></div>
          <div className="section-body">
            <div className="raw-table-wrap" style={{maxHeight:250}}>
              <table className="raw-table">
                <thead><tr>{parsed.headers.map(h=><th key={h}>{h}</th>)}</tr></thead>
                <tbody>{parsed.rows.slice(0,50).map((r,i)=><tr key={i}>{parsed.headers.map(h=><td key={h}>{r[h]}</td>)}</tr>)}</tbody>
              </table>
            </div>
            {parsed.rows.length>50&&<div style={{padding:8,fontSize:11,color:'var(--muted)'}}>Showing first 50 of {parsed.rows.length} rows</div>}
          </div>
        </div>
      )}

      {parsed&&parsed.rows.length>1&&(()=>{
        const ac=parsed.headers.find(h=>h.toLowerCase().includes('axial'))||parsed.headers[2];
        const lc=parsed.headers.find(h=>h.toLowerCase().includes('lateral')||h.toLowerCase().includes('diametric'))||parsed.headers[3];
        const sc=parsed.headers.find(h=>h.toLowerCase().includes('stress')||h.toLowerCase().includes('mpa'))||parsed.headers[4];
        return ac&&sc?(<div className="section" style={{marginBottom:16}}>
          <div className="section-header"><h3><span className="section-icon">{Icon.trending}</span> Stress-Strain Curve</h3></div>
          <div className="section-body"><StressStrainChart data={parsed.rows} xKeyAxial={ac} xKeyLateral={lc||ac} yKey={sc} title={`${testType} — Stress vs Strain`}/></div>
        </div>):null;
      })()}

      {calcSteps.length > 0 && (
        <div className="section fade-in" style={{marginBottom:12, backgroundColor: 'rgba(79,156,249,0.05)', borderColor: 'rgba(79,156,249,0.2)'}}>
          <div className="section-header"><h3><span className="section-icon">{Icon.list}</span> Step-by-Step Calculations</h3></div>
          <div className="section-body">
            <ul style={{ listStyleType: 'none', margin: 0, padding: 0, fontFamily: 'monospace', color: 'var(--text)', fontSize: '13px', lineHeight: '1.8' }}>
              {calcSteps.map((step, idx) => (
                <li key={idx} style={{ padding: '6px 0', borderBottom: idx !== calcSteps.length - 1 ? '1px dashed var(--border)' : 'none' }}>
                  <span style={{ color: 'var(--accent)', marginRight: '8px' }}>[{idx + 1}]</span>
                  {step}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {results&&results.map((g,gi)=>(
        <div className="section fade-in" key={gi} style={{marginBottom:12}}>
          <div className="section-header"><h3><span className="section-icon">{Icon.chart}</span> {g.cat}</h3></div>
          <div className="section-body">
            <div className="stats-grid" style={{gridTemplateColumns:'repeat(auto-fill,minmax(160px,1fr))'}}>
              {g.items.map((item,ii)=>(
                <div className="stat-card" key={ii} style={item.p?{borderColor:'var(--accent)',background:'rgba(79,156,249,0.05)'}:{}}>
                  <div className="stat-label" title={item.l}>{item.s}</div>
                  <div className="stat-value" style={{color:item.p?'var(--accent)':'var(--text)',fontSize:18}}>{item.v}</div>
                  <div style={{fontSize:10,color:'var(--muted)',marginTop:2}}>{item.l} ({item.u})</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}

      {results && (
        <div style={{ marginTop: 16, display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
          <button className="btn btn-primary" onClick={() => {
             const projId = 1; // Assuming default project for now
             const specData = { test_type: testType, specimen_no: `CALC-${Date.now().toString().slice(-4)}`, fields_json: JSON.stringify(dims), results_json: JSON.stringify(results) };
             api.createSpecimen(testType, specData).then(() => alert('Saved to Specimen Database!')).catch(console.error);
          }}>{Icon.save} Save as Specimen</button>
        </div>
      )}

      {/* History Section */}
      {history.length > 0 && (
        <div className="section" style={{ marginTop: 32 }}>
          <div className="section-header"><h3><span className="section-icon">{Icon.list}</span> Calculation History Log</h3></div>
          <div className="section-body">
            <table className="raw-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Test Type</th>
                  <th>Dimensions</th>
                  <th>Primary Result</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {history.map(h => (
                  <tr key={h.id}>
                    <td>{new Date(h.created_at).toLocaleString()}</td>
                    <td>{h.test_type}</td>
                    <td>{Object.entries(h.dimensions).map(([k,v]) => `${k}:${v}`).join(', ')}</td>
                    <td>
                      {h.results?.[1]?.items?.find(i => i.p)?.v || h.results?.[0]?.items?.[0]?.v} {h.results?.[1]?.items?.find(i => i.p)?.u}
                    </td>
                    <td>
                      <button className="btn btn-icon" style={{color:'var(--red)'}} onClick={() => api.deleteCalcHistory(h.id).then(()=>setHistory(history.filter(x=>x.id!==h.id)))}>{Icon.trash}</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!parsed&&(
        <div className="empty-state">
          <div className="empty-icon">{Icon.calc}</div>
          <h3>Upload Testing Machine Data</h3>
          <p>Upload a CSV/TXT with columns: Time, Pressure, Axial Strain, Lateral Strain, Stress. Auto-calculates UCS, Young's Modulus (tangent/secant/average), Poisson's ratio, volumetric strain, and crack initiation thresholds.</p>
        </div>
      )}
    </div>
  );
}
