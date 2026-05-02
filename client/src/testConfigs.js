const PI = Math.PI;
export const TEST_CONFIGS = [
  { key:'UCS', name:'Uniaxial Compressive Strength', color:'#4f9cf9',
    formula:'σc = P / A₀   where A₀ = π(D/2)²',
    fields:[
      {k:'diameter',l:'Diameter (D)',u:'mm',t:'number', ph:'54.0'},
      {k:'height',l:'Height',u:'mm',t:'number', ph:'135.0'},
      {k:'ends_flatness',l:'Ends Flatness',u:'mm',t:'number', ph:'0.01'},
      {k:'sides_smoothness',l:'Sides Smoothness',u:'mm',t:'number', ph:'0.03'},
      {k:'water_content',l:'Water Content',u:'%',t:'number', ph:'0.35'},
      {k:'saturation_degree',l:'Saturation Degree',u:'%',t:'number', ph:'45'},
            {k:'loading_orientation', l:'Loading Orientation', u:'°', t:'number', ph:'90'},
      {k:'loading_rate',l:'Loading Rate',u:'MPa/s',t:'number', ph:'0.5'},
      {k:'max_load',l:'Max Load (P)',u:'kN',t:'number', ph:'250'},
      {k:'axial_strain_fail',l:'Axial Strain at Failure',u:'mm/mm ×10⁻³',t:'number', ph:'3.5'},
      {k:'lateral_strain_fail',l:'Lateral Strain at Failure',u:'mm/mm ×10⁻³',t:'number', ph:'1.2'},
      {k:'youngs_modulus',l:"Young's Modulus (E)",u:'GPa',t:'number', ph:'45.0'},
      {k:'poissons_ratio',l:"Poisson's Ratio (ν)",u:'—',t:'number', ph:'0.25'},
      {k:'modulus_method',l:'Modulus Method',u:'—',t:'select',opts:['Tangent Modulus','Average Modulus','Secant Modulus']},
      {k:'axial_level',l:'Axial Level',u:'%',t:'number', ph:'50'},
      {k:'failure_type',l:'Failure Type',u:'—',t:'select',opts:['Shear','Axial Cleavage','Other']},
      {k:'test_duration',l:'Test Duration',u:'hours',t:'number', ph:'0.5'},
      {k:'test_date',l:'Test Date',u:'—',t:'date'},
    ],
    calc(f){
      const D=+f.diameter||0, P=+f.max_load||0;
      const A0=PI*(D/2)**2; // mm^2
      const ucs=A0?((P*1000)/A0):0; // P in kN -> P*1000 N. A0 in mm^2 -> A0*10^-6 m^2. N/m^2 = Pa. *10^-6 = MPa. Wait, P(kN)*1000/A0(mm^2) = MPa. Correct.
      return {A0:+A0.toFixed(2), ucs:+ucs.toFixed(3)};
    },
    primary:{k:'ucs',l:'Compressive Strength',u:'MPa'},
    resultLabels: {
      'A0':  {name:'Initial Area',           symbol:'A_0'},
      'ucs': {name:'Compressive Strength',    symbol:'σ_c'},
    },
    rawCols:['Time (s)','Pressure (kN)','Axial Strain (×10⁻⁵)','Lateral Strain (×10⁻⁵)','Stress (MPa)'],
  },
  { key:'CSS', name:'Complete Stress-Strain Curve', color:'#00c9a7',
    formula:'εᵥ = εₐ + 2εd   |   εc = ΔC/C₀ = Δd/d₀',
    fields:[
      {k:'diameter',l:'Diameter (D)',u:'mm',t:'number', ph:'54.0'},
      {k:'height',l:'Height',u:'mm',t:'number', ph:'135.0'},
      {k:'water_content',l:'Water Content',u:'%',t:'number', ph:'0.40'},
      {k:'saturation_degree',l:'Saturation Degree',u:'%',t:'number', ph:'50'},
            {k:'loading_orientation', l:'Loading Orientation', u:'°', t:'number', ph:'90'},
      {k:'loading_rate',l:'Loading Rate',u:'MPa/s',t:'number', ph:'0.5'},
      {k:'max_load',l:'Max Load (P)',u:'kN',t:'number', ph:'280'},
      {k:'axial_strain',l:'Axial Strain (εₐ)',u:'mm/mm ×10⁻³',t:'number', ph:'4.0'},
      {k:'diametric_strain',l:'Diametric Strain (εd)',u:'mm/mm ×10⁻³',t:'number', ph:'1.5'},
      {k:'circumferential_strain',l:'Circumferential Strain (εc)',u:'mm/mm ×10⁻³',t:'number', ph:'1.5'},
      {k:'youngs_modulus',l:"Young's Modulus (E)",u:'GPa',t:'number', ph:'42.0'},
      {k:'poissons_ratio',l:"Poisson's Ratio (ν)",u:'—',t:'number', ph:'0.28'},
      {k:'modulus_method',l:'Modulus Method',u:'—',t:'select',opts:['Tangent','Average','Secant']},
      {k:'axial_level',l:'Axial Level',u:'%',t:'number', ph:'50'},
      {k:'failure_type',l:'Failure Type',u:'—',t:'select',opts:['Shear','Axial Cleavage','Other']},
      {k:'specimen_behaviour',l:'Specimen Behaviour',u:'—',t:'select',opts:['Ductile','Brittle']},
      {k:'test_duration',l:'Test Duration',u:'hours',t:'number', ph:'0.75'},
      {k:'test_date',l:'Test Date',u:'—',t:'date'},
    ],
    calc(f){
      const D=+f.diameter||0, P=+f.max_load||0, ea=+f.axial_strain||0, ed=+f.diametric_strain||0;
      const A0=PI*(D/2)**2;
      const ucs=A0?((P*1000)/A0):0;
      const ev=ea+2*ed;
      const nu=ea?Math.abs(ed/ea):0;
      return {A0:+A0.toFixed(2), ucs:+ucs.toFixed(3), volumetric_strain:+ev.toFixed(4), poissons_ratio:+nu.toFixed(3)};
    },
    primary:{k:'ucs',l:'Compressive Strength',u:'MPa'},
    resultLabels: {
      'A0':               {name:'Initial Area',           symbol:'A_0'},
      'ucs':              {name:'Compressive Strength',    symbol:'σ_c'},
      'volumetric_strain': {name:'Volumetric Strain',      symbol:'ε_v'},
      'poissons_ratio':   {name:"Poisson's Ratio",        symbol:'ν'},
    },
    rawCols:['Time (s)','Pressure (kN)','Axial Strain (×10⁻⁵)','Lateral Strain (×10⁻⁵)','Stress (MPa)'],
  },
  { key:'YMP', name:"Young's Modulus & Poisson's Ratio", color:'#3ecf8e',
    formula:'E = Δσ / Δεₐ   |   ν = |Δεd / Δεₐ|',
    fields:[
      {k:'diameter',l:'Diameter (D)',u:'mm',t:'number', ph:'54.0'},
      {k:'height',l:'Height',u:'mm',t:'number', ph:'135.0'},
      {k:'stress_1', l:'Stress σ₁ (lower)',  u:'MPa', t:'number', ph:'10.0'},
      {k:'stress_2', l:'Stress σ₂ (upper)',  u:'MPa', t:'number', ph:'40.0'},
      {k:'loading_orientation', l:'Loading Orientation', u:'°', t:'number', ph:'90'},
      {k:'axial_strain_1',   l:'Axial Strain ε₁',   u:'mm/mm', t:'number', ph:'0.0005'},
      {k:'axial_strain_2',   l:'Axial Strain ε₂',   u:'mm/mm', t:'number', ph:'0.0020'},
      {k:'lateral_strain_1', l:'Lateral Strain ε₁', u:'mm/mm', t:'number', ph:'0.0002'},
      {k:'lateral_strain_2', l:'Lateral Strain ε₂', u:'mm/mm', t:'number', ph:'0.0007'},
    ],
    calc(f){
      const ds = +f.stress_2 - +f.stress_1;
      const dea = +f.axial_strain_2 - +f.axial_strain_1;
      const del = +f.lateral_strain_2 - +f.lateral_strain_1;
      const E = dea ? (ds / dea) / 1000 : 0;    // GPa
      const nu = dea ? Math.abs(del / dea) : 0;
      return { E: +E.toFixed(3), nu: +nu.toFixed(4) };
    },
    primary: { k:'E', l:"Young's Modulus", u:'GPa' },
    resultLabels: {
      'E': {name:"Young's Modulus", symbol:'E'},
      'nu': {name:"Poisson's Ratio", symbol:'ν'},
    },
    rawCols:['Time (s)','Pressure (kN)','Axial Strain (×10⁻⁵)','Lateral Strain (×10⁻⁵)','Stress (MPa)'],
  },
  { key:'TXC', name:'Triaxial Compression', color:'#7b5ea7',
    formula:'σ₁ = P/A₀ + σ₃   |   τ = c + σ·tan(φ)',
    fields:[
      {k:'diameter',l:'Diameter (D)',u:'mm',t:'number', ph:'54.0'},
      {k:'height',l:'Height',u:'mm',t:'number', ph:'108.0'},
      {k:'confining_pressure',l:'Confining Pressure (σ₃)',u:'MPa',t:'number', ph:'10.0'},
      {k:'max_load',l:'Axial Load at Failure (P)',u:'kN',t:'number', ph:'420'},
      {k:'water_content',l:'Water Content',u:'%',t:'number', ph:'0.50'},
      {k:'saturation_degree',l:'Saturation Degree',u:'%',t:'number', ph:'60'},
            {k:'loading_orientation', l:'Loading Orientation', u:'°', t:'number', ph:'90'},
      {k:'loading_rate',l:'Loading Rate',u:'MPa/s',t:'number', ph:'0.5'},
      {k:'friction_angle',l:'Friction Angle (φ)',u:'°',t:'number', ph:'35'},
      {k:'cohesion',l:'Cohesion (c)',u:'MPa',t:'number', ph:'12.0'},
      {k:'test_type_txc',l:'Test Type',u:'—',t:'select',opts:['Individual','Multiple Failure State','Continuous Failure State']},
      {k:'failure_type',l:'Failure Type',u:'—',t:'select',opts:['Shear','Axial Cleavage','Other']},
      {k:'test_duration',l:'Test Duration',u:'hours',t:'number', ph:'1.0'},
      {k:'test_date',l:'Test Date',u:'—',t:'date'},
    ],
    calc(f){
      const D=+f.diameter||0, P=+f.max_load||0, s3=+f.confining_pressure||0;
      const phi=+f.friction_angle||0, c=+f.cohesion||0;
      const A0=PI*(D/2)**2;
      const s1=A0?((P*1000)/A0)+s3:0;
      const dev=s1-s3;
      const tau=c+s3*Math.tan(phi*PI/180);
      return {A0:+A0.toFixed(2), sigma1:+s1.toFixed(3), deviatoric:+dev.toFixed(3), tau:+tau.toFixed(3)};
    },
    primary:{k:'sigma1',l:'Major Principal Stress',u:'MPa'},
    resultLabels: {
      'A0':        {name:'Initial Area',           symbol:'A_0'},
      'sigma1':    {name:'Major Principal Stress',  symbol:'σ_1'},
      'deviatoric':{name:'Deviatoric Stress',       symbol:'Δσ'},
      'tau':       {name:'Shear Stress',            symbol:'τ'},
    },
    rawCols:['Time (s)','Pressure (kN)','Axial Strain (×10⁻⁵)','Lateral Strain (×10⁻⁵)','Stress (MPa)'],
  },
  { key:'PLT', name:'Point Load Strength Index', color:'#f6a623',
    formula:'Iₛ = P/Dₑ²   |   F = (Dₑ/50)⁰·⁴⁵   |   Iₛ₍₅₀₎ = Iₛ×F   |   UCS ≈ 24×Iₛ₍₅₀₎',
    fields:[
      {k:'diameter',l:'Diameter (D)',u:'mm',t:'number', ph:'54.0'},
      {k:'de',l:'Equivalent Diameter (Dₑ)',u:'mm',t:'number', ph:'54.0'},
      {k:'width',l:'Width (W)',u:'mm',t:'number', ph:'50.0'},
      {k:'failure_load',l:'Failure Load (P)',u:'kN',t:'number', ph:'12.5'},
      {k:'test_type_plt',l:'Test Type',u:'—',t:'select',opts:['Diametral','Axial','Block','Irregular Lump']},
      {k:'anisotropic',l:'Anisotropic Rock',u:'—',t:'select',opts:['Yes','No']},
      {k:'water_content',l:'Water Content',u:'%',t:'number', ph:'0.30'},
      {k:'loading_orientation', l:'Loading Orientation', u:'°', t:'number', ph:'90'},
      {k:'test_date',l:'Test Date',u:'—',t:'date'},
    ],
    calc(f){
      const D=+f.diameter||0, De_input=+f.de||0, P=+f.failure_load||0, W=+f.width||0;
      let De = De_input;
      if (!De && W && D) {
        // For non-diametral, De^2 = 4A/pi where A = W*D
        De = Math.sqrt(4 * (W * D) / PI);
      }
      const Is=De?(P*1000)/(De*De):0;
      const F=De?Math.pow(De/50,0.45):0;
      const Is50=Is*F;
      const estUCS=24*Is50;
      return {Is:+Is.toFixed(4), F:+F.toFixed(4), Is50:+Is50.toFixed(4), estimated_UCS:+estUCS.toFixed(3)};
    },
    primary:{k:'Is50',l:'Corrected Point Load Index',u:'MPa'},
    resultLabels: {
      'Is':            {name:'Uncorrected Index',       symbol:'I_s'},
      'F':             {name:'Size Correction Factor',  symbol:'F'},
      'Is50':          {name:'Corrected Index',          symbol:'I_s(50)'},
      'estimated_UCS': {name:'Estimated UCS',            symbol:'σ_c'},
    },
    rawCols:['Time (s)','Load (kN)','De (mm)','Is (MPa)','Is(50) (MPa)'],
  },
  { key:'TST', name:'Tensile Strength (Brazilian Disc)', color:'#3ecf8e',
    formula:'σₜ = 2P / (π · D · t)',
    fields:[
      {k:'diameter',l:'Diameter (D)',u:'mm',t:'number', ph:'54.0'},
      {k:'thickness',l:'Thickness (t)',u:'mm',t:'number', ph:'27.0'},
      {k:'failure_load',l:'Failure Load (P)',u:'kN',t:'number', ph:'18.0'},
      {k:'water_content',l:'Water Content',u:'%',t:'number', ph:'0.25'},
      {k:'saturation_degree',l:'Saturation Degree',u:'%',t:'number', ph:'40'},
            {k:'loading_orientation', l:'Loading Orientation', u:'°', t:'number', ph:'90'},
      {k:'loading_rate',l:'Loading Rate',u:'kN/s',t:'number', ph:'0.2'},
      {k:'failure_mode',l:'Failure Mode',u:'—',t:'select',opts:['Central split','Shear','Other']},
      {k:'test_duration',l:'Test Duration',u:'hours',t:'number', ph:'0.25'},
      {k:'test_date',l:'Test Date',u:'—',t:'date'},
    ],
    calc(f){
      const D=+f.diameter||0, t=+f.thickness||0, P=+f.failure_load||0;
      const st=(D&&t)?((2*P*1000)/(PI*D*t)):0;
      return {sigma_t:+st.toFixed(3)};
    },
    primary:{k:'sigma_t',l:'Tensile Strength',u:'MPa'},
    resultLabels: {
      'sigma_t': {name:'Tensile Strength', symbol:'σ_t'},
    },
    rawCols:['Time (s)','Pressure (kN)','Axial Strain (×10⁻⁵)','Lateral Strain (×10⁻⁵)','Stress (MPa)'],
  },
  { key:'SHR', name:'Shear Strength', color:'#f66',
    formula:'σₙ = N/A   |   τ = V/A   |   φ = arctan(τ/σₙ)',
    fields:[
      {k:'shear_area',l:'Shear Area (A)',u:'mm²',t:'number', ph:'2290.0'},
      {k:'normal_load',l:'Normal Load (N)',u:'kN',t:'number', ph:'5.0'},
      {k:'peak_shear_load',l:'Peak Shear Load (V)',u:'kN',t:'number', ph:'8.5'},
      {k:'residual_shear_load',l:'Residual Shear Load',u:'kN',t:'number', ph:'3.0'},
      {k:'normal_displacement',l:'Normal Displacement',u:'mm',t:'number', ph:'0.15'},
      {k:'shear_displacement',l:'Shear Displacement',u:'mm',t:'number', ph:'2.5'},
      {k:'consolidation',l:'Consolidation done',u:'—',t:'select',opts:['Yes','No']},
      {k:'loading_orientation', l:'Loading Orientation', u:'°', t:'number', ph:'90'},
      {k:'test_duration', l:'Test Duration', u:'hours', t:'number', ph:'1.0'},
      {k:'test_date',l:'Test Date',u:'—',t:'date'},
    ],
    calc(f){
      const A=+f.shear_area||0, N=+f.normal_load||0, V=+f.peak_shear_load||0, Vr=+f.residual_shear_load||0;
      const sn=A?(N*1000)/A:0;
      const tp=A?(V*1000)/A:0;
      const tr=A?(Vr*1000)/A:0;
      const phi=sn?Math.atan(tp/sn)*(180/PI):0;
      return {sigma_n:+sn.toFixed(3), tau_peak:+tp.toFixed(3), tau_residual:+tr.toFixed(3), phi:+phi.toFixed(2)};
    },
    primary:{k:'tau_peak',l:'Peak Shear Stress',u:'MPa'},
    resultLabels: {
      'sigma_n':     {name:'Normal Stress',           symbol:'σ_n'},
      'tau_peak':    {name:'Peak Shear Stress',       symbol:'τ_p'},
      'tau_residual':{name:'Residual Shear Stress',   symbol:'τ_r'},
      'phi':         {name:'Friction Angle',           symbol:'φ'},
    },
    rawCols:['Time (s)','Normal Disp (mm)','Shear Disp (mm)','Normal Stress (MPa)','Shear Stress (MPa)'],
  },
  { key:'IHI', name:'Indentation Hardness Index', color:'#e879f9',
    formula:'IHI = Pₚₑₐₖ / hₚₑₙ',
    fields:[
      {k:'diameter',l:'Diameter',u:'mm',t:'number', ph:'54.0'},
      {k:'height',l:'Height',u:'mm',t:'number', ph:'40.0'},
      {k:'peak_load',l:'Peak Load',u:'kN',t:'number', ph:'5.0'},
      {k:'penetration_depth',l:'Penetration Depth',u:'mm',t:'number', ph:'0.8'},
      {k:'water_content',l:'Water Content',u:'%',t:'number', ph:'0.20'},
      {k:'saturation_degree',l:'Saturation Degree',u:'%',t:'number', ph:'35'},
            {k:'loading_orientation', l:'Loading Orientation', u:'°', t:'number', ph:'90'},
      {k:'loading_rate',l:'Loading Rate',u:'kN/s',t:'number', ph:'0.1'},
      {k:'failure_mode',l:'Failure Mode',u:'—',t:'select',opts:['Crushing','Chipping','Other']},
      {k:'test_duration',l:'Test Duration',u:'hours',t:'number', ph:'0.3'},
      {k:'test_date',l:'Test Date',u:'—',t:'date'},
    ],
    calc(f){
      const P=+f.peak_load||0, h=+f.penetration_depth||0;
      const ihi=h?(P/h):0;
      return {IHI:+ihi.toFixed(4)};
    },
    primary:{k:'IHI',l:'Indentation Hardness Index',u:'kN/mm'},
    resultLabels: {
      'IHI': {name:'Indentation Hardness Index', symbol:'IHI'},
    },
    rawCols:['Time (s)','Load (kN)','Penetration Depth (mm)','IHI (kN/mm)'],
  },
  { key:'BPS', name:'Block Punch Strength Index', color:'#facc15',
    formula:'IBPS = P / (π·Dp·t)   |   IBPS* = IBPS × F',
    fields:[
      {k:'diameter',l:'Diameter (D)',u:'mm',t:'number', ph:'54.0'},
      {k:'thickness',l:'Thickness (t)',u:'mm',t:'number', ph:'10.0'},
      {k:'failure_load',l:'Failure Load (P)',u:'kN',t:'number', ph:'15.0'},
      {k:'punch_diameter',l:'Punch Diameter (Dp)',u:'mm',t:'number', ph:'20.0'},
      {k:'water_content',l:'Water Content',u:'%',t:'number', ph:'0.30'},
      {k:'loading_direction',l:'Loading Direction',u:'—',t:'select',opts:['Strongest','Weakest','Other']},
      {k:'loading_orientation', l:'Loading Orientation', u:'°', t:'number', ph:'90'},
      {k:'test_date',l:'Test Date',u:'—',t:'date'},
    ],
    calc(f){
      const D=+f.diameter||0, t=+f.thickness||0, P=+f.failure_load||0, Pd=+f.punch_diameter||0;
      const Ap=PI*Pd*t; // Shear area of the punch plug
      const ibps=Ap?(P*1000)/Ap:0;
      const sf=D?Math.pow(50/D,0.45):0;
      const corrected=ibps*sf;
      return {A_punch:+Ap.toFixed(2), IBPS_uncorrected:+ibps.toFixed(3), size_factor:+sf.toFixed(4), IBPS_corrected:+corrected.toFixed(3)};
    },
    primary:{k:'IBPS_corrected',l:'Corrected IBPS',u:'MPa'},
    resultLabels: {
      'A_punch':          {name:'Punch Area',              symbol:'A_p'},
      'IBPS_uncorrected': {name:'Uncorrected IBPS',        symbol:'IBPS'},
      'size_factor':      {name:'Size Correction Factor',  symbol:'F'},
      'IBPS_corrected':   {name:'Corrected IBPS',          symbol:'IBPS*'},
    },
    rawCols:['Time (s)','Load (kN)','Displacement (mm)','Punch Stress (MPa)'],
  },
  { key:'SWL', name:'Swelling Rock Test', color:'#6ee7b7',
    formula:'εcs = ΔL/L₀ (compensated)   |   εₙₛ = ΔL/L₀ (non-compensated)',
    fields:[
      {k:'diameter',l:'Diameter',u:'mm',t:'number', ph:'54.0'},
      {k:'height',l:'Height (L₀)',u:'mm',t:'number', ph:'25.0'},
      {k:'delta_l_comp',l:'ΔL compensated',u:'mm',t:'number', ph:'0.35'},
      {k:'delta_l_noncomp',l:'ΔL non-compensated',u:'mm',t:'number', ph:'0.50'},
      {k:'applied_axial_stress',l:'Applied Axial Stress',u:'MPa',t:'number', ph:'0.0'},
      {k:'water_content_before',l:'Water Content (before)',u:'%',t:'number', ph:'2.5'},
      {k:'water_content_after',l:'Water Content (after)',u:'%',t:'number', ph:'5.8'},
      {k:'saturation_before',l:'Saturation (before)',u:'%',t:'number', ph:'30'},
      {k:'saturation_after',l:'Saturation (after)',u:'%',t:'number', ph:'95'},
      {k:'grain_density',l:'Grain Density',u:'g/cm³',t:'number', ph:'2.65'},
      {k:'test_temperature',l:'Test Temperature',u:'°C',t:'number', ph:'22'},
      {k:'immersion_water',l:'Immersion Water Type',u:'',t:'text', ph:'Distilled water'},
      {k:'seating_load',l:'Seating Load',u:'kN',t:'number', ph:'0.01'},
      {k:'loading_orientation', l:'Loading Orientation', u:'°', t:'number', ph:'90'},
      {k:'test_date',l:'Test Date',u:'—',t:'date'},
    ],
    calc(f){
      const D=+f.diameter||0, L0=+f.height||0;
      const dlc=+f.delta_l_comp||0, dln=+f.delta_l_noncomp||0;
      const A=PI*(D/2)**2;
      const ecs=L0?(dlc/L0)*100:0;
      const ens=L0?(dln/L0)*100:0;
      return {A:+A.toFixed(2), epsilon_cs:+ecs.toFixed(4), epsilon_ns:+ens.toFixed(4)};
    },
    primary:{k:'epsilon_cs',l:'Compensated Strain',u:'%'},
    resultLabels: {
      'A':          {name:'Area',                    symbol:'A'},
      'epsilon_cs': {name:'Compensated Strain',      symbol:'ε_cs'},
      'epsilon_ns': {name:'Non-compensated Strain',  symbol:'ε_ns'},
    },
    rawCols:['Time (s)','Strain Value (×10⁻⁵)'],
  },
  { key:'FRT', name:'Fracture Toughness', color:'#f97316',
    formula:'KIc = (Pmax / (B × √W)) × f(a/W)',
    fields:[
      {k:'diameter',l:'Diameter (D)',u:'mm',t:'number', ph:'54.0'},
      {k:'height',l:'Height (W)',u:'mm',t:'number', ph:'25.0'},
      {k:'thickness',l:'Thickness (B)',u:'mm',t:'number', ph:'22.0'},
      {k:'notch_length',l:'Notch Length (a)',u:'mm',t:'number', ph:'12.5'},
      {k:'max_load',l:'Max Load (Pmax)',u:'kN',t:'number', ph:'4.5'},
      {k:'load_at_eval',l:'Load at Evaluation Point',u:'kN',t:'number', ph:'4.2'},
            {k:'loading_orientation', l:'Loading Orientation', u:'°', t:'number', ph:'90'},
      {k:'loading_rate',l:'Loading Rate',u:'kN/s',t:'number', ph:'0.1'},
      {k:'youngs_modulus',l:"Young's Modulus (E)",u:'GPa',t:'number', ph:'45.0'},
      {k:'poissons_ratio',l:"Poisson's Ratio (ν)",u:'—',t:'number', ph:'0.25'},
      {k:'water_content',l:'Water Content',u:'%',t:'number', ph:'0.30'},
      {k:'saturation_degree',l:'Saturation Degree',u:'%',t:'number', ph:'40'},
      {k:'test_date',l:'Test Date',u:'—',t:'date'},
      {k:'work_of_fracture', l:'Work of Fracture (Wf)', u:'N·m', t:'number', ph:'0.045'},
    ],
    calc(f){
      const B=+f.thickness||0, W=+f.height||0, a=+f.notch_length||0, Pmax=+f.max_load||0;
      const aW=W?a/W:0;
      // ISRM geometry correction factor for short rod / chevron bend
      const faw = W ? 2.9*(aW**0.5) - 4.6*(aW**1.5) + 21.8*(aW**2.5) - 37.6*(aW**3.5) + 38.7*(aW**4.5) : 0;
      const sqrtW_m = Math.sqrt(W/1000); // convert mm to m
      const B_m = B / 1000; // convert mm to m
      const KIc = (B_m && sqrtW_m) ? (((Pmax*1000) / (B_m * sqrtW_m)) * faw) / 1e6 : 0; // MPa.m^0.5
      const Wf = +f.work_of_fracture || 0;
      return {a_over_W:+aW.toFixed(4), f_aW:+faw.toFixed(4), KIc:+KIc.toFixed(4), Wf:+Wf.toFixed(4)};
    },
    primary:{k:'KIc',l:'Fracture Toughness',u:'MPa·m⁰·⁵'},
    resultLabels: {
      'a_over_W': {name:'Notch Ratio',          symbol:'a/W'},
      'f_aW':     {name:'Geometry Factor',       symbol:'f(a/W)'},
      'KIc':      {name:'Fracture Toughness',    symbol:'K_Ic'},
      'Wf':       {name:'Work of Fracture',      symbol:'W_f'},
    },
    rawCols:['Time (s)','Load (kN)','CMOD (mm)','Displacement (mm)'],
  },
];

export function getTestConfig(key) {
  return TEST_CONFIGS.find(t => t.key === key);
}
