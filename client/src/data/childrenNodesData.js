/* All 38 children node parameters — Table 2 from Zheng et al. (2014) */

export const CATEGORY_COLORS = {
  'Apparatus':      { bg: 'rgba(79, 156, 249, 0.08)',  border: 'rgba(79, 156, 249, 0.25)', text: '#4f9cf9',  label: 'Apparatus' },
  'Rock':           { bg: 'rgba(62, 207, 142, 0.08)',  border: 'rgba(62, 207, 142, 0.25)', text: '#3ecf8e',  label: 'Rock Information' },
  'Sample':         { bg: 'rgba(245, 158, 11, 0.08)',  border: 'rgba(245, 158, 11, 0.25)', text: '#f59e0b',  label: 'Sample Source' },
  'Specimen':       { bg: 'rgba(168, 85, 247, 0.08)',  border: 'rgba(168, 85, 247, 0.25)', text: '#a855f7',  label: 'Specimen' },
  'Process':        { bg: 'rgba(20, 184, 166, 0.08)',  border: 'rgba(20, 184, 166, 0.25)', text: '#14b8a6',  label: 'Test Process' },
  'Results':        { bg: 'rgba(239, 68, 68, 0.08)',   border: 'rgba(239, 68, 68, 0.25)',  text: '#ef4444',  label: 'Test Results' },
  'OriginalData':   { bg: 'rgba(148, 163, 184, 0.08)', border: 'rgba(148, 163, 184, 0.25)',text: '#94a3b8',  label: 'Original Testing Data' },
  'Administrative': { bg: 'rgba(251, 146, 60, 0.08)',  border: 'rgba(251, 146, 60, 0.25)', text: '#fb923c',  label: 'Administrative' },
};

export const CHILDREN_NODES = [
  // ─── Apparatus ───
  { id: 1,  category: 'Apparatus', name: 'Apparatus Type',           unit: 'String',                     description: 'Type of testing machine',                                                                                              example: 'MTS 815.04' },
  { id: 2,  category: 'Apparatus', name: 'Apparatus Name',           unit: 'String',                     description: 'Name of testing machine',                                                                                              example: 'Materials testing system' },
  { id: 3,  category: 'Apparatus', name: 'Measuring Span',           unit: 'String',                     description: 'Testing measuring span for force capacity, axial extensometer and circumferential extensometer',                         example: 'Axial force capacities 2,600 kN; Max travel range for axial extensometer: -4 to +4(mm); Max chordal travel range for circumferential extensometer: -2.5 to +12.5 mm' },
  { id: 4,  category: 'Apparatus', name: 'Calibration Information',  unit: 'String',                     description: 'Calibration accuracy for force capacity, axial extensometer and circumferential extensometer',                           example: 'Axial force: 0.5% of full scale range; max non-linearity for axial extensometer: 0.15% of range; max non-linearity for circumferential extensometer: 0.30% of range' },

  // ─── Rock Information ───
  { id: 5,  category: 'Rock', name: 'Rock Type',                     unit: 'String',                     description: 'Rock type',                                                                                                            example: 'Sandstone' },
  { id: 6,  category: 'Rock', name: 'Lithology',                     unit: 'String',                     description: 'Petrographic description including texture, fracturing, alteration, matrix, degree of weathering, structure',              example: 'Contains quartz, feldspar, mica and a small amount of accessory minerals; composited by chlorite, gypsum' },
  { id: 7,  category: 'Rock', name: 'Formation Code',                unit: 'String',                     description: 'Formation code in geologic age',                                                                                      example: 'J3 (Late Jurassic)' },
  { id: 8,  category: 'Rock', name: 'Weathering and Alteration',     unit: 'String',                     description: 'Describe the weathering and alteration condition of sample',                                                            example: 'Moderate weathering; no alteration' },

  // ─── Sample Source ───
  { id: 9,  category: 'Sample', name: 'Project Name',                unit: 'String',                     description: 'Project title',                                                                                                        example: 'Historic preservation for Longyou grottoes' },
  { id: 10, category: 'Sample', name: 'Project Site',                unit: 'String',                     description: 'Location of the project',                                                                                              example: 'Longyou' },
  { id: 11, category: 'Sample', name: 'X-coordinate',                unit: 'm, Decimal (2 fraction digits)', description: 'X-coordinate to describe the geographic location of sampling site',                                                   example: '143.76' },
  { id: 12, category: 'Sample', name: 'Y-coordinate',                unit: 'm, Decimal (2 fraction digits)', description: 'Y-coordinate to describe the geographic location of sampling site',                                                   example: '22.52' },
  { id: 13, category: 'Sample', name: 'Z-coordinate',                unit: 'm, Decimal (2 fraction digits)', description: 'Depth to top of sample',                                                                                            example: '131.42' },
  { id: 14, category: 'Sample', name: 'Drillhole ID',                unit: 'String',                     description: 'Sample unique global identifier',                                                                                      example: '327-16A' },
  { id: 15, category: 'Sample', name: 'DH Position',                 unit: 'm, Decimal (2 fraction digits)', description: 'Down-hole position of drill hole',                                                                                  example: '24.55' },
  { id: 16, category: 'Sample', name: 'Orientation',                 unit: 'String',                     description: 'Sample orientation',                                                                                                   example: 'North by West' },
  { id: 17, category: 'Sample', name: 'Sample Date',                 unit: 'yyyy-mm-dd (Date)',           description: 'Sampling date',                                                                                                        example: '2009-04-09' },
  { id: 18, category: 'Sample', name: 'Sampling Method',             unit: 'String (Enumeration)',        description: 'Sampling method — select from list',                                                                                     example: 'Drill hole sampling' },
  { id: 19, category: 'Sample', name: 'Number of Specimens',         unit: 'Integer',                     description: 'The number of specimens in this test',                                                                                 example: '5' },

  // ─── Specimen ───
  { id: 20, category: 'Specimen', name: 'Specimen Number',           unit: 'Integer',                     description: 'Specimen number',                                                                                                      example: '1' },
  { id: 21, category: 'Specimen', name: 'Diameter',                  unit: 'mm, Decimal (1 fraction digit)', description: 'Specimen diameter',                                                                                                  example: '50.0' },
  { id: 22, category: 'Specimen', name: 'Height',                    unit: 'mm, Decimal (1 fraction digit)', description: 'Specimen height',                                                                                                    example: '100.0' },
  { id: 23, category: 'Specimen', name: 'Ends Flatness',             unit: 'mm, Decimal (2 fraction digits)',description: 'The flatness deviation of ends of specimen',                                                                         example: '0.02' },
  { id: 24, category: 'Specimen', name: 'Sides Smoothness',          unit: 'mm, Decimal (2 fraction digits)',description: 'The smoothness deviation of sides of specimen',                                                                      example: '0.30' },
  { id: 25, category: 'Specimen', name: 'Water Content',             unit: '%, Decimal (1 fraction digit)', description: 'Water content of specimen at time of test',                                                                           example: '2.1' },
  { id: 26, category: 'Specimen', name: 'Saturation Degree',         unit: '%, Decimal (1 fraction digit)', description: 'Degree of saturation of specimen at time of test',                                                                    example: '2.1' },

  // ─── Test Process ───
  { id: 27, category: 'Process', name: 'Test Duration',              unit: 'Hour, Decimal (2 fraction digits)', description: 'Duration of the test',                                                                                           example: '0.15' },
  { id: 28, category: 'Process', name: 'Test Date',                  unit: 'yyyy-mm-dd (Date)',           description: 'Date when test was performed',                                                                                          example: '2010-02-01' },
  { id: 29, category: 'Process', name: 'Loading Orientation',        unit: 'deg, Decimal (1 fraction digit)', description: 'Orientation of the axis of loading with respect to specimen anisotropy',                                            example: '90.0' },
  { id: 30, category: 'Process', name: 'Loading Rate',               unit: 'MPa/s, Decimal (1 fraction digit)', description: 'Loading stress rate',                                                                                            example: '0.5' },

  // ─── Test Results ───
  { id: 31, category: 'Results', name: 'Failure Type',               unit: 'String (Enumeration)',        description: 'Mode of failure — select: Shear / Axial Cleavage / Other',                                                               example: 'Shear' },
  { id: 32, category: 'Results', name: 'UCS',                        unit: 'MPa, Decimal (1 fraction digit)', description: 'Uniaxial compressive strength',                                                                                    example: '16.8' },
  { id: 33, category: 'Results', name: "Young's Modulus",             unit: 'GPa, Decimal (1 fraction digit)', description: "Young's modulus (E)",                                                                                              example: '36.2' },
  { id: 34, category: 'Results', name: "Poisson's Ratio",            unit: 'Decimal (2 fraction digits)',  description: "Poisson's ratio (ν)",                                                                                                  example: '0.33' },
  { id: 35, category: 'Results', name: 'Modulus Method',             unit: 'String (Enumeration)',        description: "Method of determining Young's modulus — select: Tangent Modulus / Average Modulus / Secant Modulus",                       example: 'Tangent Modulus' },
  { id: 36, category: 'Results', name: 'Axial Level',                unit: '%, Decimal (1 fraction digit)', description: 'Stress level at which modulus has been measured',                                                                      example: '50.0' },

  // ─── Original Testing Data ───
  { id: 37, category: 'OriginalData', name: 'Time',                  unit: 's, Decimal (1 fraction digit)', description: 'Time in original test data',                                                                                         example: '76.5' },
  { id: 38, category: 'OriginalData', name: 'Pressure',              unit: 'kN, Decimal (4 fraction digits)',description: 'Load/Pressure in original test data',                                                                                example: '24.8802' },
  { id: 39, category: 'OriginalData', name: 'Axial Strain',          unit: '10⁻⁵ mm/mm, Decimal (4 fraction digits)', description: 'Axial strain in original test data',                                                                       example: '2.0582' },
  { id: 40, category: 'OriginalData', name: 'Lateral Strain',        unit: '10⁻⁵ mm/mm, Decimal (4 fraction digits)', description: 'Lateral strain in original test data',                                                                     example: '-4.6107' },
  { id: 41, category: 'OriginalData', name: 'Stress',                unit: 'MPa, Decimal (4 fraction digits)', description: 'Stress in original test data',                                                                                    example: '1.6785' },

  // ─── Administrative ───
  { id: 42, category: 'Administrative', name: 'Test Method',         unit: 'String',                     description: 'Full name of the ISRM Suggested Method used',                                                                          example: 'ISRM Suggested Method for the Uniaxial Compressive Strength Test of Rock Materials' },
  { id: 43, category: 'Administrative', name: 'Accrediting Body',    unit: 'String',                     description: 'Accrediting body and reference number (when appropriate)',                                                              example: 'UKAS 0000' },
  { id: 44, category: 'Administrative', name: 'Checked By',          unit: 'String',                     description: 'The checker of the tests',                                                                                             example: 'C. Einstein' },
  { id: 45, category: 'Administrative', name: 'Tested By',           unit: 'String',                     description: 'The tester of the tests',                                                                                              example: 'Tom Yao' },
  { id: 46, category: 'Administrative', name: 'Lab Name',            unit: 'String',                     description: 'Name of testing laboratory/organisation',                                                                              example: 'SKLGME' },
  { id: 47, category: 'Administrative', name: 'Email',               unit: 'String',                     description: 'Email address of responsible person',                                                                                  example: 'hongzheng@gmail.com' },
  { id: 48, category: 'Administrative', name: 'Remarks',             unit: 'String',                     description: 'Any remarks or observations about the test',                                                                           example: 'Specimen tested outside required 2.5–3.0 diameter to length ratio' },
];

export const CATEGORY_LIST = Object.keys(CATEGORY_COLORS);
