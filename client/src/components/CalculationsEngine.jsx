import { useState, useRef, useCallback, useEffect } from 'react';
import { api } from '../api';
import { TEST_CONFIGS, getTestConfig } from '../testConfigs';
import { Icon } from '../icons';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine } from 'recharts';

const PI = Math.PI;
const CALC_INPUTS = [
  'diameter', 'height', 'thickness', 'confining_pressure', 'de', 'width', 
  'shear_area', 'normal_load', 'peak_load', 'penetration_depth', 'max_load', 
  'failure_load', 'peak_shear_load', 'punch_diameter', 'notch_length', 
  'delta_l_comp', 'stress_1', 'stress_2', 'axial_strain_1', 'axial_strain_2', 
  'lateral_strain_1', 'lateral_strain_2', 'axial_strain', 'diametric_strain', 
  'circumferential_strain', 'residual_shear_load', 'normal_displacement', 
  'shear_displacement', 'delta_l_noncomp', 'applied_axial_stress', 
  'load_at_eval', 'work_of_fracture', 'cohesion', 'friction_angle',
  'axial_strain_fail', 'lateral_strain_fail'
];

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

function StressStrainChart({ data, rawCols }) {
  // Determine test-specific chart configuration
  const cols = rawCols || [];
  const isStandard = cols.length === 5 && cols[2].includes('Axial');
  const isShear = cols.length === 5 && cols[4].includes('Shear Stress');
  const isFRT = cols.length === 4 && cols[1].includes('Load');
  const isSwelling = cols.length === 2;

  let xKey = cols[0], yKey = cols[1] || cols[0], lines, title, xLabel, yLabel;

  if (isStandard) {
    xKey = cols[2]; yKey = cols[4];
    title = 'Stress vs Strain'; xLabel = 'Strain (×10⁻⁵)'; yLabel = 'Stress (MPa)';
    lines = [
      { key: cols[2], name: 'Axial', color: '#4f9cf9', mirror: false },
      { key: cols[3], name: 'Lateral', color: '#f66', mirror: true }
    ];
  } else if (isShear) {
    xKey = cols[2]; yKey = cols[4];
    title = 'Shear & Normal Stress'; xLabel = 'Displacement (mm)'; yLabel = 'Stress (MPa)';
    lines = [
      { key: cols[2], name: 'Shear', color: '#4f9cf9', yk: cols[4] },
      { key: cols[1], name: 'Normal', color: '#3ecf8e', yk: cols[3] }
    ];
  } else if (isFRT) {
    xKey = cols[2]; yKey = cols[1];
    title = 'Load vs Displacement'; xLabel = 'CMOD / Disp (mm)'; yLabel = 'Load (kN)';
    lines = [
      { key: cols[2], name: 'CMOD', color: '#f97316', yk: cols[1] },
      { key: cols[3], name: 'Disp', color: '#4f9cf9', yk: cols[1] }
    ];
  } else if (isSwelling) {
    xKey = cols[0]; yKey = cols[1];
    title = 'Swelling Strain over Time'; xLabel = 'Time (s)'; yLabel = 'Strain (×10⁻⁵)';
    lines = [ { key: cols[0], name: 'Strain', color: '#6ee7b7', yk: cols[1] } ];
  } else {
    title = `${yKey} vs ${xKey}`; xLabel = xKey; yLabel = yKey;
    lines = [ { key: xKey, name: 'Data', color: '#4f9cf9', yk: yKey } ];
  }

  // Format data
  const formattedData = data.map(d => {
    const obj = { _xBase: +d[xKey] || 0 };
    lines.forEach(l => {
      let valX = +d[l.key] || 0;
      if (l.mirror) valX = -Math.abs(valX);
      obj[l.key + '_x'] = valX;
      obj[l.key + '_y'] = +(d[l.yk || yKey] || 0);
    });
    return obj;
  });

  return (
    <div className="chart-container" style={{ width: '100%', height: 400 }}>
      <h4 style={{ textAlign: 'center', marginBottom: 12, color: 'var(--text)' }}>{title}</h4>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={formattedData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis type="number" dataKey={isStandard ? lines[0].key+'_x' : '_xBase'} xAxisId="bottom" label={{ value: xLabel, position: 'bottom', fill: 'var(--muted)' }} stroke="var(--muted)" />
          {isStandard && <XAxis type="number" dataKey={lines[1].key+'_x'} xAxisId="top" hide />}
          <YAxis label={{ value: yLabel, angle: -90, position: 'insideLeft', fill: 'var(--muted)' }} stroke="var(--muted)" />
          <Tooltip contentStyle={{ backgroundColor: 'var(--surface2)', borderColor: 'var(--border)', color: 'var(--text)' }} />
          <Legend verticalAlign="top" height={36} />
          <ReferenceLine x={0} stroke="var(--muted)" xAxisId="bottom" />
          {lines.map((l, i) => (
            <Line key={i} xAxisId={l.mirror ? "top" : "bottom"} type="monotone" dataKey={l.key+'_y'} name={l.name} stroke={l.color} dot={false} strokeWidth={2} />
          ))}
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

function MohrCoulombChart({ data }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || data.length < 2) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width = canvas.parentElement.clientWidth;
    const H = canvas.height = 320;
    const pad = { t: 30, r: 40, b: 50, l: 60 };
    const pw = W - pad.l - pad.r;
    const ph = H - pad.t - pad.b;

    const n = data.length;
    const sumX = data.reduce((s, d) => s + d.s3, 0);
    const sumY = data.reduce((s, d) => s + d.s1, 0);
    const sumXY = data.reduce((s, d) => s + d.s3 * d.s1, 0);
    const sumX2 = data.reduce((s, d) => s + d.s3 * d.s3, 0);
    
    // s1 = a + b * s3
    const denom = (n * sumX2 - sumX * sumX);
    if (denom === 0) return;
    const b = (n * sumXY - sumX * sumY) / denom;
    const a = (sumY - b * sumX) / n;

    const phiRad = Math.asin((b - 1) / (b + 1));
    const phi = phiRad * 180 / Math.PI;
    const c = a * (1 - Math.sin(phiRad)) / (2 * Math.cos(phiRad));

    const maxS1 = Math.max(...data.map(d => d.s1));
    const maxTau = maxS1 / 2 + c;
    
    const xMax = maxS1 * 1.1;
    const yMax = Math.max(maxTau * 1.2, xMax / 2);
    
    const scale = Math.min(pw / xMax, ph / yMax);
    const originX = pad.l;
    const originY = pad.t + ph;

    ctx.clearRect(0, 0, W, H);
    const cs = getComputedStyle(document.documentElement);
    const themeBg = cs.getPropertyValue('--surface').trim() || '#141414';
    const themeText = cs.getPropertyValue('--text').trim() || '#e2e8f0';
    const themeMuted = cs.getPropertyValue('--muted').trim() || '#888';
    ctx.fillStyle = themeBg;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = themeMuted;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(originX, pad.t); ctx.lineTo(originX, originY);
    ctx.lineTo(originX + pw, originY);
    ctx.stroke();

    ctx.fillStyle = themeMuted;
    ctx.font = '11px "Space Mono"';
    ctx.textAlign = 'center';
    ctx.fillText('Normal Stress σ (MPa)', originX + pw / 2, originY + 35);
    ctx.save();
    ctx.translate(originX - 45, originY - ph / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Shear Stress τ (MPa)', 0, 0);
    ctx.restore();

    ctx.strokeStyle = '#4f9cf9';
    ctx.lineWidth = 2;
    data.forEach(d => {
      const center = (d.s1 + d.s3) / 2;
      const radius = (d.s1 - d.s3) / 2;
      const cx = originX + center * scale;
      const rPx = radius * scale;
      
      ctx.beginPath();
      ctx.arc(cx, originY, rPx, Math.PI, 0);
      ctx.stroke();
      
      ctx.fillStyle = themeMuted;
      ctx.font = '10px "Space Mono"';
      ctx.fillText(d.s3.toFixed(1), originX + d.s3 * scale, originY + 15);
      ctx.fillText(d.s1.toFixed(1), originX + d.s1 * scale, originY + 15);
    });

    ctx.strokeStyle = '#f66';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    const px0 = originX;
    const py0 = originY - c * scale;
    ctx.moveTo(px0, py0);
    
    const maxSn = xMax;
    const tauMax = c + maxSn * Math.tan(phiRad);
    const px1 = originX + maxSn * scale;
    const py1 = originY - tauMax * scale;
    ctx.lineTo(px1, py1);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = themeText;
    ctx.font = 'bold 13px "DM Sans"';
    ctx.textAlign = 'right';
    ctx.fillText(`Cohesion (c): ${c.toFixed(2)} MPa`, W - pad.r, pad.t);
    ctx.fillText(`Friction Angle (φ): ${phi.toFixed(2)}°`, W - pad.r, pad.t + 20);
    
  }, [data]);

  return (
    <div style={{ marginTop: 16 }}>
      <canvas ref={canvasRef} style={{ width: '100%', borderRadius: 8, border: '1px solid var(--border)' }}></canvas>
    </div>
  );
}

export default function CalculationsEngine() {
  const [testType, setTestType] = useState('UCS');
  const [parsed, setParsed] = useState(null);
  const [results, setResults] = useState(null);
  const [dims, setDims] = useState({});
  const [history, setHistory] = useState([]);
  const [calcSteps, setCalcSteps] = useState([]);
  const [mcData, setMcData] = useState([
    {s3: 5, s1: 45},
    {s3: 10, s1: 70},
    {s3: 15, s1: 95}
  ]);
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
    const rows = parsed?.rows || [];
    const D = +dims.diameter || 50, H = +dims.height || 100, t = +dims.thickness || 27;
    const sigma3 = +dims.confining_pressure || 0;
    const normalLoad = +dims.normal_load || 0;
    const shearArea = +dims.shear_area || 2500; // e.g. 50x50 mm box

    // A₀ = π(D/2)² mm²
    const A0 = PI * (D / 2) ** 2;

    let stresses = [], axials = [], laterals = [];
    let maxStress = 0, maxPressure, peakIdx = -1;

    if (rows.length > 0) {
      const findCol = (kws) => parsed.headers.find(h => kws.some(k => h.toLowerCase().includes(k)));
      const stressCol = findCol(['stress','mpa']);
      const axialCol = findCol(['axial']);
      const lateralCol = findCol(['lateral','diametric']);
      const pressureCol = findCol(['pressure','load','force','kn']);

      stresses = rows.map(r => +(r[stressCol] || 0));
      axials   = rows.map(r => +(r[axialCol] || 0));   // ×10⁻⁵
      laterals = rows.map(r => +(r[lateralCol] || 0));  // ×10⁻⁵
      const pressures = rows.map(r => +(r[pressureCol] || 0));

      maxStress = Math.max(...stresses, 0);
      maxPressure = Math.max(...pressures, 0);
      peakIdx = stresses.indexOf(maxStress);
    } else {
      maxPressure = +(dims.max_load || dims.peak_load || dims.failure_load || dims.peak_shear_load || 0);
    }
    // σc = P(kN)×1000 / A₀(mm²) = N/mm² = MPa
    const ucs = maxStress > 0 ? maxStress : (A0 > 0 ? (maxPressure*1000)/A0 : 0);

    // Strains at failure
    const axFail = rows.length ? (axials[peakIdx]||0) : (+dims.axial_strain || +dims.axial_strain_fail || 0);
    const latFail = rows.length ? (laterals[peakIdx]||0) : (+dims.diametric_strain || +dims.lateral_strain_fail || 0);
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

    if (testType==='UCS'||testType==='CSS') {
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

    if (testType === 'YMP') {
      const ds = (+dims.stress_2 || 0) - (+dims.stress_1 || 0);
      const dea = (+dims.axial_strain_2 || 0) - (+dims.axial_strain_1 || 0);
      const del = (+dims.lateral_strain_2 || 0) - (+dims.lateral_strain_1 || 0);
      const E = dea ? (ds / dea) / 1000 : 0;
      const nu = dea ? Math.abs(del / dea) : 0;
      
      R.push({ cat: "Young's Modulus & Poisson's Ratio", items: [
        { l: "Young's Modulus", s: 'E', v: E.toFixed(2), u: 'GPa', p: true },
        { l: "Poisson's Ratio", s: 'ν', v: nu.toFixed(4), u: '—', p: true },
      ]});
      S.push(`Δσ = ${dims.stress_2 || 0} - ${dims.stress_1 || 0} = ${ds} MPa`);
      S.push(`Δεₐ = ${dims.axial_strain_2 || 0} - ${dims.axial_strain_1 || 0} = ${dea}`);
      S.push(`E = (Δσ / Δεₐ) / 1000 = (${ds} / ${dea}) / 1000 = ${E.toFixed(2)} GPa`);
      S.push(`ν = |Δεd / Δεₐ| = |${del} / ${dea}| = ${nu.toFixed(4)}`);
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
      
      const phi = +dims.friction_angle || 0;
      const c = +dims.cohesion || 0;
      if (c || phi) {
        const tau = c + sigma3 * Math.tan(phi * PI / 180);
        R.push({ cat:'Shear Strength Parameters', items:[
          {l:'Cohesion', s:'c', v:c.toFixed(2), u:'MPa'},
          {l:'Friction Angle', s:'φ', v:phi.toFixed(2), u:'°'},
          {l:'Calculated Shear Strength', s:'τ', v:tau.toFixed(3), u:'MPa', p:true},
        ]});
        S.push(`Shear Strength (τ) = c + σ₃·tan(φ) = ${c} + ${sigma3}·tan(${phi}°) = ${tau.toFixed(3)} MPa`);
      }

      if (Etan>0) R.push({ cat:'Deformability at σ₃', items:[
        {l:'Tangent Modulus', s:'E_tan', v:Etan.toFixed(2), u:'GPa'},
        {l:"Poisson's Ratio", s:'ν', v:nu.toFixed(4), u:'—'},
      ]});
      S.push(`Major Principal Stress (σ₁) = P / A₀ + σ₃ = (${maxPressure.toFixed(2)} kN / ${A0.toFixed(2)} mm²) + ${sigma3.toFixed(2)} MPa = ${s1.toFixed(3)} MPa`);
      S.push(`Deviator Stress (Δσ) = σ₁ - σ₃ = ${s1.toFixed(3)} - ${sigma3.toFixed(2)} = ${dev.toFixed(3)} MPa`);
    }

    if (testType==='SHR') {
      const tau = shearArea > 0 ? (maxPressure * 1000) / shearArea : 0;
      const sig_n = shearArea > 0 ? (normalLoad * 1000) / shearArea : 0;
      const phi_deg = sig_n ? Math.atan(tau / sig_n) * 180 / Math.PI : 0;
      R.push({ cat:'Shear Strength', items:[
        {l:'Peak Shear Stress', s:'τₚ', v:tau.toFixed(3), u:'MPa', p:true},
        {l:'Normal Stress', s:'σₙ', v:sig_n.toFixed(3), u:'MPa'},
        {l:'Friction Angle', s:'φ', v:phi_deg.toFixed(2), u:'°'},
      ]});
      S.push(`Peak Shear Stress (τ) = P_shear (${maxPressure.toFixed(2)} kN) / Area (${shearArea.toFixed(1)} mm²) = ${tau.toFixed(3)} MPa`);
      S.push(`Normal Stress (σₙ) = P_normal (${normalLoad.toFixed(2)} kN) / Area (${shearArea.toFixed(1)} mm²) = ${sig_n.toFixed(3)} MPa`);
    }

    if (testType==='IHI') {
      const P = maxPressure || 0;
      const h = +dims.penetration_depth || 0;
      const ihi = h ? (P / h) : 0;
      R.push({ cat:'Indentation Hardness', items:[
        {l:'Peak Load', s:'P', v:P.toFixed(2), u:'kN'},
        {l:'Penetration Depth', s:'h', v:h.toFixed(2), u:'mm'},
        {l:'Hardness Index', s:'IHI', v:ihi.toFixed(2), u:'kN/mm', p:true},
      ]});
      S.push(`Peak Load (P) = ${P.toFixed(2)} kN`);
      S.push(`Penetration Depth (h) = ${h.toFixed(2)} mm`);
      S.push(`IHI = P / h = ${ihi.toFixed(2)} kN/mm`);
    }

    if (testType === 'BPS') {
      const Pd = +dims.punch_diameter || 20;
      const t = +dims.thickness || 10;
      const Ap = PI * Pd * t;
      const ibps = Ap ? (maxPressure * 1000) / Ap : 0;
      const sf = D ? Math.pow(50 / D, 0.45) : 0;
      R.push({ cat: 'Block Punch Strength', items: [
        { l: 'Punch Shear Area', s: 'Aₚ', v: Ap.toFixed(2), u: 'mm²' },
        { l: 'Uncorrected IBPS', s: 'IBPS', v: ibps.toFixed(3), u: 'MPa' },
        { l: 'Size Factor', s: 'F', v: sf.toFixed(4), u: '—' },
        { l: 'Corrected IBPS', s: 'IBPS*', v: (ibps * sf).toFixed(3), u: 'MPa', p: true },
      ]});
    }

    if (testType === 'FRT') {
      const B = +dims.thickness || 22, W = +dims.height || 25, a = +dims.notch_length || 12.5;
      const aW = W ? a / W : 0;
      const faw = W ? 2.9*(aW**0.5) - 4.6*(aW**1.5) + 21.8*(aW**2.5) - 37.6*(aW**3.5) + 38.7*(aW**4.5) : 0;
      const sqrtW_m = Math.sqrt(W / 1000);
      const B_m = B / 1000;
      const KIc = (B_m && sqrtW_m) ? (((maxPressure * 1000) / (B_m * sqrtW_m)) * faw) / 1e6 : 0;
      R.push({ cat: 'Fracture Toughness Results', items: [
        { l: 'a/W Ratio', s: 'a/W', v: aW.toFixed(4), u: '—' },
        { l: 'Geometry Factor', s: 'f(a/W)', v: faw.toFixed(4), u: '—' },
        { l: 'Fracture Toughness KIc', s: 'KIc', v: KIc.toFixed(4), u: 'MPa·m⁰·⁵', p: true },
      ]});
      S.push(`a/W = ${a}/${W} = ${aW.toFixed(4)}`);
      S.push(`KIc = (${maxPressure.toFixed(2)} × 1000) / (${B_m} × √${W/1000}) × ${faw.toFixed(4)} = ${KIc.toFixed(4)} MPa·m⁰·⁵`);
    }

    if (testType === 'SWL') {
      const L0 = H;
      const dlc = stresses.length ? +(stresses[stresses.length - 1] || 0) : +(dims.delta_l_comp || 0);
      const ecs = L0 ? (dlc / L0) * 100 : 0;
      R.push({ cat: 'Swelling Results', items: [
        { l: 'Height L₀', s: 'L₀', v: L0.toFixed(1), u: 'mm' },
        { l: 'Compensated Swelling Strain', s: 'εcs', v: ecs.toFixed(4), u: '%', p: true },
      ]});
      S.push(`εcs = ΔL / L₀ × 100 = ${ecs.toFixed(4)} %`);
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
        <div className="form-grid" style={{ gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))', alignItems: 'flex-end' }}>
          <div className="form-group"><label>Test Method</label>
            <select value={testType} onChange={e=>{setTestType(e.target.value);setResults(null);setDims({});}}>
              {TEST_CONFIGS.map(t=><option key={t.key} value={t.key}>{t.key} — {t.name}</option>)}
            </select></div>
          {config?.fields.filter(f => CALC_INPUTS.includes(f.k)).map(f => (
            <div className="form-group" key={f.k}>
              <label>{f.l} {f.u ? `(${f.u})` : ''}</label>
              <input type="number" value={dims[f.k] || ''} onChange={e=>setDims(p=>({...p, [f.k]: e.target.value}))} placeholder={f.ph || ''}/>
            </div>
          ))}
        </div>
        <div style={{display:'flex', justifyContent:'flex-end', gap:'8px', marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--border)'}}>
          <input ref={fileRef} type="file" accept=".csv,.txt,.tsv" onChange={handleFile} style={{display:'none'}}/>
          <button className="btn btn-accent btn-icon" onClick={()=>fileRef.current.click()} style={{ padding: '8px 16px' }}>{Icon.upload}<span>Upload Data</span></button>
          <button className="btn btn-primary btn-icon" onClick={runCalc} style={{ padding: '8px 16px', background: 'var(--green)', borderColor: 'var(--green)' }}>{Icon.calc}<span>Calculate</span></button>
        </div>
      </div>

      {config&&<div className="formula-bar" style={{margin:'24px 0 16px'}}>{config.formula}</div>}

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

      {parsed&&parsed.rows.length>1&&(
        <div className="section" style={{ marginTop: 20 }}>
          <div className="section-header"><h3><span className="section-icon">{Icon.chart}</span> Live Data Preview</h3></div>
          <div className="section-body">
            <StressStrainChart data={parsed.rows} testType={testType} rawCols={config.rawCols} />
          </div>
        </div>
      )}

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

      {testType === 'TXC' && (
        <div className="section fade-in" style={{ marginBottom: 16 }}>
          <div className="section-header">
            <h3><span className="section-icon">{Icon.trending}</span> Mohr-Coulomb Multiple Failure State Analysis</h3>
          </div>
          <div className="section-body">
            <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 16 }}>
              Enter multiple pairs of Confining Pressure (σ₃) and Peak Axial Stress (σ₁) to calculate the rock's Cohesion (c) and Friction Angle (φ) using linear regression.
            </p>
            <div className="mc-table-wrap" style={{ marginBottom: 16 }}>
              <table className="raw-table" style={{ width: '100%', maxWidth: 500 }}>
                <thead>
                  <tr>
                    <th>Confining Pressure σ₃ (MPa)</th>
                    <th>Peak Axial Stress σ₁ (MPa)</th>
                    <th style={{ width: 40 }}></th>
                  </tr>
                </thead>
                <tbody>
                  {mcData.map((d, i) => (
                    <tr key={i}>
                      <td style={{ padding: 4 }}><input type="number" value={d.s3 === '' ? '' : d.s3} onChange={e => {
                        const v = e.target.value;
                        const nd = [...mcData]; nd[i].s3 = v; setMcData(nd);
                      }} style={{ width: '100%', padding: '6px' }} /></td>
                      <td style={{ padding: 4 }}><input type="number" value={d.s1 === '' ? '' : d.s1} onChange={e => {
                        const v = e.target.value;
                        const nd = [...mcData]; nd[i].s1 = v; setMcData(nd);
                      }} style={{ width: '100%', padding: '6px' }} /></td>
                      <td style={{ padding: 4, textAlign: 'center' }}>
                        <button className="btn btn-icon" onClick={() => {
                          const nd = [...mcData]; nd.splice(i, 1); setMcData(nd);
                        }} style={{ color: 'var(--red)' }}>{Icon.trash}</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <button className="btn btn-sm" style={{ marginTop: 8 }} onClick={() => setMcData([...mcData, { s3: '', s1: '' }])}>
                + Add Data Point
              </button>
            </div>
            {mcData.filter(d => d.s3 !== '' && d.s1 !== '').length >= 2 && (
              <MohrCoulombChart data={mcData.filter(d => d.s3 !== '' && d.s1 !== '').map(d => ({s3: +d.s3, s1: +d.s1}))} />
            )}
          </div>
        </div>
      )}

      {results && (
        <div style={{ marginTop: 16, display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
          <button className="btn btn-primary" onClick={() => {
             api.createSpecimen(testType, {
               specimen_no: `CALC-${Date.now().toString().slice(-4)}`,
               fields: dims,
               results: results
             }).then(() => alert('Saved to Specimen Database!')).catch(console.error);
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
