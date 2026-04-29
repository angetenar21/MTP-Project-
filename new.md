# ISRM Rock Laboratory Test Data Website — Complete Development Blueprint
### MTP Project | Mining Engineering | IIT Kharagpur
**Based on:** Zheng et al. (2014), *ISRM Suggested Method for Reporting Rock Laboratory Test Data in Electronic Format*, Rock Mech Rock Eng 47:221–254

---

## Table of Contents
1. [Project Overview](#1-project-overview)
2. [Technology Stack](#2-technology-stack)
3. [Site Architecture & Pages](#3-site-architecture--pages)
4. [Tab 1 — ISRM Test Methods Overview (Vertical Table)](#4-tab-1--isrm-test-methods-overview-vertical-table)
5. [Tab 2 — Data Structure Children Nodes (Horizontal Table)](#5-tab-2--data-structure-children-nodes-horizontal-table)
6. [Tab 3 — Test Data Input Form](#6-tab-3--test-data-input-form)
7. [Tab 4 — Calculations Engine](#7-tab-4--calculations-engine)
8. [Tab 5 — Report Output & Export](#8-tab-5--report-output--export)
9. [Tab 6 — Data Viewer / Web Display](#9-tab-6--data-viewer--web-display)
10. [Database & Data Model (XML/JSON)](#10-database--data-model-xmljson)
11. [Complete Data for Both Tables](#11-complete-data-for-both-tables)
12. [Calculation Formulas for Each Test](#12-calculation-formulas-for-each-test)
13. [File Naming Convention](#13-file-naming-convention)
14. [Deployment](#14-deployment)
15. [AI Prompt to Generate the Full Site](#15-ai-prompt-to-generate-the-full-site)

---

## 1. Project Overview

This website digitises and standardises the reporting of rock laboratory test results as described by the ISRM Suggested Method. It allows:

- Inputting rock test data through structured forms
- Storing data in a standard electronic format (XML/JSON)
- Displaying results in two key reference tables from the paper
- Running calculations as per ISRM equations
- Exporting reports in local (Excel/PDF) and web formats
- Comparing results across rock types, sites, and projects

### Core Concept from the Paper
The paper defines **three types of documents** for each test:
| Document | Extension | Purpose |
|---|---|---|
| Data Structure Document | `.xsd` | Defines the schema/structure of data |
| Data Storage Document | `.xml` | Stores the actual test data |
| Data Display Document | `.xsl` | Defines how data is displayed/rendered |

On the website, these map to: **Schema Definition → Input Form → Output Report**.

---

## 2. Technology Stack

### Recommended Stack (Simple, Deployable)
```
Frontend:   React.js (with Vite) OR plain HTML/CSS/JS
Styling:    Tailwind CSS
Tables:     TanStack Table (React Table v8) for sorting/filtering
Charts:     Chart.js or Recharts (for stress-strain curves)
Math:       math.js (for formula evaluation)
Export:     xlsx.js (Excel export), jsPDF (PDF export)
Storage:    localStorage (prototype) → Firebase / MongoDB (production)
Backend:    Node.js + Express (optional, for saving to server)
Hosting:    Vercel / Netlify (free)
```

### Folder Structure
```
isrm-rock-lab/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── TestMethodsTable.jsx       ← Tab 1 (Vertical Table)
│   │   ├── ChildrenNodesTable.jsx     ← Tab 2 (Horizontal Table)
│   │   ├── TestInputForm.jsx          ← Tab 3
│   │   ├── CalculationsPanel.jsx      ← Tab 4
│   │   ├── ReportOutput.jsx           ← Tab 5
│   │   └── DataViewer.jsx             ← Tab 6
│   ├── data/
│   │   ├── testMethods.js             ← All 10 test method definitions
│   │   ├── childrenNodes.js           ← All parameter definitions (Table 2)
│   │   └── formulas.js                ← Calculation formulas
│   ├── utils/
│   │   ├── xmlExport.js
│   │   ├── excelExport.js
│   │   └── pdfExport.js
│   ├── App.jsx
│   └── main.jsx
├── package.json
└── README.md
```

---

## 3. Site Architecture & Pages

### Navigation Tabs
```
[ Home ] [ Test Methods ] [ Parameter Reference ] [ Data Entry ] [ Calculations ] [ Report ] [ Data Viewer ]
```

### Home Page Content
- Brief introduction to ISRM Suggested Methods
- Reference to the paper (Zheng et al. 2014)
- Quick-start guide: select a test → enter data → calculate → export
- Stats cards: "10 Test Methods Supported", "40+ Parameters", "3 Export Formats"

---

## 4. Tab 1 — ISRM Test Methods Overview (Vertical Table)

### What it is
This is **Table 1 from the paper** — a vertical table where each row is one test method and columns are: Scope, Apparatus, Procedures, Calculations, Reporting of Results.

### UI Features
- Full-width responsive table
- Each row is **expandable** (click to see full details)
- **Filter buttons**: All | Strength Tests | Index Tests | Deformability | Fracture | Swelling
- **Search bar**: filter by test name or keyword
- Each row has a **"Use This Test →"** button that takes the user to Tab 3 (Data Entry) pre-filled for that test

### Column Definitions
| Column | Description |
|---|---|
| Test Method Name | Full official ISRM name |
| Scope & Introduction | Purpose, use instructions, requirements and limitations |
| Apparatus | Components and function of each system |
| Procedures | Specimen prep, calibration, loading conditions |
| Calculations | Formulas and parameters to be determined |
| Reporting of Results | Mandatory fields to report |

### All 10 Test Methods — Complete Data

#### 1. Point Load Strength Index
- **Scope:** Determines point load strength index; applicable to core, blocks, and irregular lumps; requirements and limitations on test object and apparatus
- **Apparatus:** Loading system, load measuring system, distance measuring system
- **Procedures:** Specimen selection and preparation, calibration, diametral test, axial test, block and irregular lump tests, anisotropic rock handling
- **Calculations:** Uncorrected point load strength index (Is), size correction factor, corrected Is(50), mean value calculation, point load strength anisotropy index (Ia)
- **Reporting:** Sample number, source location, rock type, nature and in situ orientation of planes of anisotropy or weakness, water content at time of test, loading directions, failure load, distance between platen contact points, uncorrected PLI, corrected PLI

#### 2. Indentation Hardness Index
- **Scope:** Determines indentation hardness index of rock materials; use instructions, requirements and limitations
- **Apparatus:** Loading system, load measuring system, penetration measuring system
- **Procedures:** Specimen preparation, storage environment, load rate, indentation process
- **Calculations:** Peak load, corresponding penetration, indentation hardness index (IH = Peak Load / Penetration)
- **Reporting:** Source of sample, lithologic description, number of specimens, orientation of loading axis, specimen diameter and height, water content and degree of saturation, test duration and load rate, mode of failure, peak load, penetration, indentation hardness index, average results

#### 3. Block Punch Strength Index
- **Scope:** Determines block punch strength index; requirements of test object and apparatus
- **Apparatus:** Punching block, base support, Ram, complete apparatus components
- **Procedures:** Specimen preparation, testing procedure
- **Calculations:** Uncorrected block punch strength index, size-corrected block punch strength index, strength index in strongest direction
- **Reporting:** Lithological description, loading axis orientation, sample number, source location, sampling depth, number of specimens, water content at time of test, date of testing, failure pattern, specimen diameter and height, failure load, corrected block punch strength index, strength index in strongest direction

#### 4. Uniaxial Compressive Strength (UCS) and Deformability
- **Scope:** Determines UCS and deformability of rock material; test purpose, use instructions, requirements and limitations
- **Apparatus:** Full apparatus: loading system, hydraulics, spherically seated platen, specimen platen, control system, strain measurement transducers, data acquisition
- **Procedures:** Specimen preparation (L/D ratio 2.5–3.0, ends flat to 0.02 mm, sides smooth to 0.3 mm), loading rate (0.5–1.0 MPa/s)
- **Calculations:** UCS (σc = P/A₀), axial strain (εₐ = Δl/l₀), diametric strain (εd = Δd/d₀), circumferential strain (εc = ΔC/C₀ = Δd/d₀), volumetric strain (εᵥ = εₐ + 2εd), Young's modulus (E), Poisson's ratio (ν)
- **Reporting:** Lithologic description, loading axis orientation, sample source, number of specimens, specimen diameter and height, water content and degree of saturation, test duration and loading rate, test date and machine type, mode of failure, any other observations, UCS value, values of applied load/stress/strain, Young's modulus, Poisson's ratio, method and stress level for modulus determination

#### 5. Strength of Rock in Triaxial Compression
- **Scope:** Determines strength of rock material in triaxial compression; test purpose, requirements of test object and apparatus
- **Apparatus:** General testing equipment, loading device, triaxial cell, device for applying confining pressure, equipment for measuring and recording
- **Procedures:** Specimen preparation, three test types: (a) Individual test, (b) Multiple failure state test, (c) Continuous failure state test
- **Calculations:** Axial stress (σ₁), peak strength, residual strength, internal friction angle (φ), cohesion (c) using Mohr-Coulomb: τ = c + σ tanφ
- **Reporting:** Source of sample, lithological description, specimen prep methods, specimen storage history and environment, loading axis orientation, water content and saturation, testing machine description, test date, specimen diameter and height, test duration and stress/displacement rates, mode of failure, confining pressure and axial strength, friction angle, cohesion, any other observations

#### 6. Shear Strength
- **Scope:** Determines shear strength of rock; test purpose, requirements of test object and apparatus
- **Apparatus:** Equipment for taking specimens, equipment for mounting specimens, testing equipment
- **Procedures:** Specimen preparation, consolidation, shearing
- **Calculations:** Peak shear strength (τₚ), residual shear strength (τᵣ), normal displacement (δₙ), shear displacement (δₛ), normal stress (σₙ), shear stress (τ); Shear strength parameters from Mohr-Coulomb
- **Reporting:** Date of testing, type of apparatus, methods of drilling and testing, geological description of intact rock/sheared surface/filling, source of sample, size of specimen, test duration, peak and residual shear strength, normal displacement, shear displacement, normal stress, shear stress, shear strength parameters

#### 7. Tensile Strength of Rock Materials
- **Scope:** Determines tensile strength; test purpose, requirements and limitations
- **Apparatus:** Components of apparatus and function of each system
- **Procedures:** Specimen preparation, storage environment, load rate; two methods: direct tensile and indirect (Brazilian) tensile
- **Calculations:** Direct: Maximum load (P), Tensile strength (σt = P/A). Indirect (Brazilian): Load at failure (F), Diameter (D), Thickness (t), Tensile strength (σt = 2F/πDt)
- **Reporting:** Lithological description, loading axis orientation, sample source, number of specimens, diameter and height, water content and saturation, test duration and load rate, test date, apparatus type, mode of failure, any other observations, tensile strength value

#### 8. Laboratory Testing of Swelling Rocks
- **Scope:** Tests swelling behaviour of argillaceous/expansive rocks; test purpose, requirements and limitations
- **Apparatus:** Components and function of each system
- **Procedures:** Sampling, storage environment, specimen preparation, loading temperature, load rate
- **Calculations:** Area of cross-section (A), axial stress (σ), compensated swelling strain (εs,comp), non-compensated swelling strain (εs,non-comp)
- **Reporting:** Unique identification of sample and each specimen, date and method of sampling, sealing and storage method, specimen preparation method, loading axis orientation, specimen dimensions, density/water content/grain density/saturation before and after test, test temperature, applied seating-load, specification of water for immersion, axial stress, axial swelling strain, total compensated swelling strain

#### 9. Complete Stress-Strain Curve for Intact Rock in Uniaxial Compression
- **Scope:** Obtains complete stress-strain curve including post-peak behaviour; test purpose, requirements
- **Apparatus:** Loading system, hydraulics, spherically seated platen, specimen platen, control system (servo-controlled), strain measurement transducers, data acquisition system
- **Procedures:** Specimen preparation, testing procedure for specimens exhibiting ductile behaviour, testing procedure for specimens exhibiting brittle behaviour
- **Calculations:** Axial strain (εₐ), diametric strain (εd), compressive stress (σ), circumferential strain (εc), Tangent Young's modulus (Et), Average Young's modulus (Eav), Secant Young's modulus (Es), Poisson's ratio (ν), volumetric strain (εᵥ)
- **Reporting:** Lithologic description, loading axis orientation, sample source, number of specimens, diameter and height, water content and saturation, test duration and load rate, test date and machine type, mode of failure, any observations, values of load/stress/strain, pre-peak Young's modulus, Poisson's ratio, modulus determination method and stress level

#### 10. Fracture Toughness
- **Scope:** Determines fracture toughness of rock; test purpose, requirements and limitations
- **Apparatus:** Specimen preparation equipment, testing machine and load fixtures, specimen alignment aids, displacement measuring equipment, recording equipment
- **Procedures:** Specimen selection and preparation, calibration, setting up, testing
- **Calculations:** Loading rate, slope values, fracture toughness (KIc), correction of fracture toughness for non-linearity, additional quantities, Young's modulus (E), Poisson's ratio (ν), total work of fracture (Wf)
- **Reporting:** Sample number, source location, rock type, nature and in situ orientation of planes of anisotropy or weakness, core axis with respect to geology and structures, storage history and environment, water content and saturation at time of testing, index properties from other tests, specimen dimensions, level of testing, appropriate loading rate, maximum load, load at evaluation point, fracture toughness value, auxiliary parameters

---

## 5. Tab 2 — Data Structure Children Nodes (Horizontal Table)

### What it is
This is **Table 2 from the paper** — a horizontal reference table describing every parameter (children node) in the data structure. It is the complete parameter dictionary for the UCS test (primary example) and can be extended for all tests.

### UI Features
- Searchable and filterable table
- Columns: Node Name | Unit/Type | Description | Example Value
- Color-coded rows by category (Apparatus, Rock, Sample, Specimen, Process, Results, Original Data, Admin)
- Clicking any row expands a detail card showing where this field appears in the data entry form

### Column Definitions
| Column | Description |
|---|---|
| Children Node Name | The field/parameter name as used in the XML data structure |
| Suggested Unit / Type | The data type and unit (String, Decimal with precision, Date, Integer, Enumeration) |
| Description | What this field records and how to fill it |
| Example | A concrete example value from the paper (Longyou Sandstone UCS test) |

### Complete Data — All Parameters (Table 2 from Paper)

#### Apparatus Section
| Children Node Name | Suggested Unit/Type | Description | Example |
|---|---|---|---|
| Apparatus Type | String | Type of testing machine | MTS 815.04 |
| Apparatus Name | String | Name of testing machine | Materials testing system |
| Measuring Span | String | Testing measuring span for force capacity, axial extensometer and circumferential extensometer | Axial force capacities 2,600 kN; Max travel range for axial extensometer: -4 to +4(mm); Max chordal travel range for circumferential extensometer: -2.5 to +12.5 mm |
| Calibration Information | String | Calibration accuracy for force capacity, axial extensometer and circumferential extensometer | Axial force: 0.5% of full scale range; max non-linearity for axial extensometer: 0.15% of range; max non-linearity for circumferential extensometer: 0.30% of range |

#### Rock Information Section
| Children Node Name | Suggested Unit/Type | Description | Example |
|---|---|---|---|
| Rock Type | String | Rock type | Sandstone |
| Lithology | String | Petrographic description including texture, fracturing, alteration, matrix, degree of weathering, structure | Contains quartz, feldspar, mica and a small amount of accessory minerals; composited by chlorite, gypsum |
| Formation Code | String | Formation code in geologic age | J3 (Late Jurassic) |
| Weathering and Alteration | String | Describe the weathering and alteration condition of sample | Moderate weathering; no alteration |

#### Sample Source Section
| Children Node Name | Suggested Unit/Type | Description | Example |
|---|---|---|---|
| Project Name | String | Project title | Historic preservation for Longyou grottoes |
| Project Site | String | Location of the project | Longyou |
| X-coordinate | m, Decimal (2 fraction digits) | X-coordinate to describe the geographic location of sampling site | 143.76 |
| Y-coordinate | m, Decimal (2 fraction digits) | Y-coordinate to describe the geographic location of sampling site | 22.52 |
| Z-coordinate | m, Decimal (2 fraction digits) | Depth to top of sample | 131.42 |
| Drillhole ID | String | Sample unique global identifier | 327-16A |
| DH Position | m, Decimal (2 fraction digits) | Down-hole position of drill hole | 24.55 |
| Orientation | String | Sample orientation | North by West |
| Sample Date | yyyy-mm-dd (Date) | Sampling date | 2009-04-09 |
| Sampling Method | String (Enumeration) | Sampling method — select from list | Drill hole sampling |
| Number of Specimens | Integer | The number of specimens in this test | 5 |

#### Specimen Section (repeated per specimen)
| Children Node Name | Suggested Unit/Type | Description | Example |
|---|---|---|---|
| Specimen Number | Integer | Specimen number | 1 |
| Diameter | mm, Decimal (1 fraction digit) | Specimen diameter | 50.0 |
| Height | mm, Decimal (1 fraction digit) | Specimen height | 100.0 |
| Ends Flatness | mm, Decimal (2 fraction digits) | The flatness deviation of ends of specimen | 0.02 |
| Sides Smoothness | mm, Decimal (2 fraction digits) | The smoothness deviation of sides of specimen | 0.30 |
| Water Content | %, Decimal (1 fraction digit) | Water content of specimen at time of test | 2.1 |
| Saturation Degree | %, Decimal (1 fraction digit) | Degree of saturation of specimen at time of test | 2.1 |

#### Test Process Section
| Children Node Name | Suggested Unit/Type | Description | Example |
|---|---|---|---|
| Test Duration | Hour, Decimal (2 fraction digits) | Duration of the test | 0.15 |
| Test Date | yyyy-mm-dd (Date) | Date when test was performed | 2010-02-01 |
| Loading Orientation | deg, Decimal (1 fraction digit) | Orientation of the axis of loading with respect to specimen anisotropy | 90.0 |
| Loading Rate | MPa/s, Decimal (1 fraction digit) | Loading stress rate | 0.5 |

#### Test Results Section
| Children Node Name | Suggested Unit/Type | Description | Example |
|---|---|---|---|
| Failure Type | String (Enumeration) | Mode of failure — select: Shear / Axial Cleavage / Other | Shear |
| UCS | MPa, Decimal (1 fraction digit) | Uniaxial compressive strength | 16.8 |
| Young's Modulus | GPa, Decimal (1 fraction digit) | Young's modulus (E) | 36.2 |
| Poisson's Ratio | Decimal (2 fraction digits) | Poisson's ratio (ν) | 0.33 |
| Modulus Method | String (Enumeration) | Method of determining Young's modulus — select: Tangent Modulus / Average Modulus / Secant Modulus | Tangent Modulus |
| Axial Level | %, Decimal (1 fraction digit) | Stress level at which modulus has been measured | 50.0 |

#### Original Testing Data Section (raw data from machine)
| Children Node Name | Suggested Unit/Type | Description | Example |
|---|---|---|---|
| Time | s, Decimal (1 fraction digit) | Time in original test data | 76.5 |
| Pressure | kN, Decimal (4 fraction digits) | Load/Pressure in original test data | 24.8802 |
| Axial Strain | 10⁻⁵ mm/mm, Decimal (4 fraction digits) | Axial strain in original test data | 2.0582 |
| Lateral Strain | 10⁻⁵ mm/mm, Decimal (4 fraction digits) | Lateral strain in original test data | -4.6107 |
| Stress | MPa, Decimal (4 fraction digits) | Stress in original test data | 1.6785 |

#### Administrative Section
| Children Node Name | Suggested Unit/Type | Description | Example |
|---|---|---|---|
| Test Method | String | Full name of the ISRM Suggested Method used | ISRM Suggested Method for the Uniaxial Compressive Strength Test of Rock Materials |
| Accrediting Body | String | Accrediting body and reference number (when appropriate) | UKAS 0000 |
| Checked By | String | The checker of the tests | C. Einstein |
| Tested By | String | The tester of the tests | Tom Yao |
| Lab Name | String | Name of testing laboratory/organisation | SKLGME |
| Email | String | Email address of responsible person | hongzheng@gmail.com |
| Remarks | String | Any remarks or observations about the test | Specimen tested outside required 2.5–3.0 diameter to length ratio |

---

## 6. Tab 3 — Test Data Input Form

### UI Layout
The form mirrors **Fig. 5 from the paper** — the "ISRM Suggested Method for UCS Test in Electronic Format" interface.

### Form Sections (in order)

#### Section A — Select Test Method
```
Dropdown: [Select ISRM Suggested Method ▼]
Options:
  - UCS and Deformability
  - Point Load Strength Index
  - Indentation Hardness Index
  - Block Punch Strength Index
  - Triaxial Compressive Strength
  - Shear Strength
  - Tensile Strength
  - Swelling Rock Test
  - Complete Stress-Strain Curve
  - Fracture Toughness
```
→ Selecting a test loads the correct form fields for that test only.

#### Section B — Apparatus Information
```
Apparatus Name:          [Text input]
Apparatus Type:          [Text input]
Measuring Span:          [Text area]
Calibration Information: [Text area]
```

#### Section C — Rock Information
```
Rock Type:                [Text input]
Lithology:                [Text area]
Formation Code:           [Text input]
Weathering & Alteration:  [Text input]
```

#### Section D — Sample Source
```
Project Name:    [Text input]
Project Site:    [Text input]
Orientation:     [Text input]
Sample Date:     [Date picker]
Sampling Method: [Dropdown: Drill hole sampling / Outcrop / Trench / Other]
Number of Specimens: [Number input]

Geographic Location:
  ○ Coordinate System    ● Drillhole Survey Notation
  [If Coordinate System selected:]
    X-coordinate (m): [Decimal]
    Y-coordinate (m): [Decimal]
    Z-coordinate (m): [Decimal]
  [If Drillhole selected:]
    Drillhole ID:          [Text]
    Down-hole position (m): [Decimal]
```

#### Section E — Per Specimen Data (repeating panel)
```
Specimen No.:        [Auto-incremented, read-only]
Height (mm):         [Decimal]
Diameter (mm):       [Decimal]
Ends Flatness (mm):  [Decimal, max 0.02 per ISRM]
Sides Smoothness(mm):[Decimal, max 0.30 per ISRM]
Water Content (%):   [Decimal]
Saturation Degree(%): [Decimal]
Test Date:           [Date picker]
Test Duration (hr):  [Decimal]
Loading Rate (MPa/s):[Decimal]
Loading Orientation (deg): [Decimal]

[Upload Failure Specimen Photo]   [Upload Stress-Strain Curve Image]

Test Results:
  UCS (MPa):           [Decimal] ← auto-calculated if original data uploaded
  Young's Modulus (GPa): [Decimal]
  Poisson's Ratio:     [Decimal]
  Modulus Method:      [Dropdown: Tangent / Average / Secant]
  Axial Level (%):     [Decimal]
  Failure Type:        [Dropdown: Shear / Axial Cleavage / Other]

[Upload Original Data File (CSV/TXT)]

[ + Add Next Specimen ]
```

#### Section F — Administrative Info
```
Tested By:       [Text]
Checked By:      [Text]
Lab Name:        [Text]
Email:           [Email input]
Test Method:     [Auto-filled based on test selected]
Accrediting Body:[Text]
Remarks:         [Text area]
```

#### Section G — Save & Output
```
File Name (auto-generated): ProjectSite_RockType_FormationCode_TestMethod.xml
  e.g.: Longyou_Sandstone_J3_UCS.xml

Output format:
  ○ Local display (Excel/PDF)    ○ Web display

[ Save & Generate Report ]
```

---

## 7. Tab 4 — Calculations Engine

### What it does
Replicates **Fig. 8 from the paper** — the calculation equations interface. User uploads raw data from testing machine; site calculates results.

### For UCS Test
```
Given:
  l₀  = original measured axial length
  d₀  = original specimen diameter
  C₀  = original circumference
  Δl  = change in measured axial length (positive = decrease)
  Δd  = change in diameter (negative = increase)
  ΔC  = change in circumference = π × Δd
  P   = compressive load
  A₀  = initial cross-sectional area = π(d₀/2)²

Calculated:
  Axial strain:          εₐ = Δl / l₀
  Diametric strain:      εd = Δd / d₀
  Circumferential strain:εc = ΔC / C₀ = Δd / d₀
  Volumetric strain:     εᵥ = εₐ + 2εd
  Compressive stress:    σ  = P / A₀
  UCS:                   σc = P_max / A₀
  Young's modulus:       E  = Δσ / Δεₐ (at chosen stress level)
  Poisson's ratio:       ν  = -εd / εₐ
```

### For Point Load Strength
```
  Uncorrected Is = P / D²
  Size correction: Is(50) = Is × F
  where F = (D/50)^0.45
  Anisotropy index Ia = Is(50)_max / Is(50)_min
```

### For Tensile Strength (Brazilian / Indirect)
```
  σt = 2F / (π × D × t)
  where F = load at failure, D = diameter, t = thickness
```

### For Triaxial Strength (Mohr-Coulomb)
```
  σ₁ = σ₃ × (1 + sinφ)/(1 - sinφ) + 2c × cosφ/(1 - sinφ)
  Cohesion c and friction angle φ from linear regression of (σ₁, σ₃) data
```

### UI Features
- Upload raw `.csv` or `.txt` file from testing machine
- System parses columns: Time | Pressure | Axial Strain | Lateral Strain | Stress
- Plots interactive stress-strain curve (Chart.js)
- Auto-calculates all parameters listed above
- Results auto-fill into Tab 3 form

---

## 8. Tab 5 — Report Output & Export

### What it does
Replicates **Fig. 9 and Fig. 10 from the paper** — displays a fully formatted report of all test results.

### Report Layout
```
Title: The Uniaxial Compressive Test of Rock Materials
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
APPARATUS INFORMATION
Apparatus Name    | Apparatus Type   | Measuring Span | Calibration Info
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ROCK INFORMATION
Rock Type | Lithology | Formation Code | Alteration & Weathering
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SAMPLE SOURCE
Project Name | Project Site | X/Y/Z or Drillhole | Orientation | Sample Date | No. of Specimens
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SPECIMEN RESULTS TABLE
Spec No | Dia | Ht | Ends | Sides | Water | Sat | Duration | Date | Loading Rate | Loading Orient | UCS | E | ν | Modulus Method | Axial Level
[one row per specimen]
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
FAILURE PICTURES + STRESS-STRAIN CURVES
[thumbnail per specimen, click to enlarge]
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Tested By | Lab | Email | Checked By | Test Method | Accrediting Body
```

### Export Buttons
```
[ Download as Excel (.xlsx) ]
[ Download as PDF ]
[ Export as XML (.xml) ]
[ Export as AGS4NZ compatible (.txt) ]
[ Copy Web Link ]
```

---

## 9. Tab 6 — Data Viewer / Web Display

### What it does
Replicates **Fig. 11 from the paper** — shows the original raw test data (time series from machine) in a paginated table.

### UI Features
- Select a saved test record from a list
- View: Results Report | Original Raw Data | Stress-Strain Chart
- Original data table: Time | Pressure (kN) | Axial Strain | Lateral Strain | Stress (MPa)
- Paginated (50 rows per page)
- Downloadable as CSV

---

## 10. Database & Data Model (XML/JSON)

### JSON Structure (mirrors the XML described in the paper)
```json
{
  "test": {
    "apparatusInformation": {
      "apparatusType": "MTS 815.04",
      "apparatusName": "Materials testing system",
      "measuringSpan": "Axial force capacities 2600 kN...",
      "calibrationInformation": "Axial force 0.5% of full scale range..."
    },
    "rockInformation": {
      "rockType": "Sandstone",
      "lithology": "Contains quartz, feldspar, mica...",
      "formationCode": "J3",
      "weatheringAndAlteration": "Moderate weathering, no alteration"
    },
    "sampleSource": {
      "projectName": "Historic preservation for Longyou grottoes",
      "projectSite": "Longyou",
      "geographicLocation": {
        "type": "drillhole",
        "drillholeID": "327-16A",
        "downHolePosition": 24.55
      },
      "orientation": "North by West",
      "sampleDate": "2009-04-09",
      "samplingMethod": "Drill hole sampling",
      "numberOfSpecimens": 5
    },
    "specimens": [
      {
        "specimenNo": 1,
        "size": {
          "diameter": 50.0,
          "height": 100.0,
          "endsFlatness": 0.02,
          "sidesSmoothness": 0.30
        },
        "waterContent": 2.1,
        "saturationDegree": 2.1,
        "testDate": "2010-02-01",
        "testDuration": 0.15,
        "loadingRate": 0.5,
        "loadingOrientation": 90.0,
        "failureType": "Shear",
        "failurePhoto": "Longyou_Sandstone_J3_Failure_Specimen_Picture_1.jpg",
        "stressStrainCurve": "Longyou_Sandstone_J3_Stress-strain_curve_1.jpg",
        "resultParameters": {
          "UCS_MPa": 17.5,
          "youngsModulus_GPa": 36.14,
          "poissonsRatio": 0.32,
          "modulusMethod": "Tangent Modulus",
          "axialLevel_percent": 50.0
        },
        "originalTestingData": [
          { "time_s": 0.0, "pressure_kN": 0.0, "axialStrain": 0.0, "lateralStrain": 0.0, "stress_MPa": 0.0 },
          { "time_s": 76.5, "pressure_kN": 24.8802, "axialStrain": 2.0582, "lateralStrain": -4.6107, "stress_MPa": 1.6785 }
        ],
        "testedBy": "Tom Yao",
        "checkedBy": "C. Einstein",
        "labName": "SKLGME",
        "email": "hongzheng@gmail.com",
        "remarks": "All data is example only"
      }
    ],
    "testMethod": "ISRM Suggested Method for the Uniaxial Compressive Strength Test of Rock Materials",
    "accreditingBody": "UKAS 0000"
  }
}
```

### File Naming Convention (from the paper)
```
Data storage file:        ProjectSite_RockType_FormationCode_TestMethod.xml
                          e.g. Longyou_Sandstone_J3_UCS.xml

Data display (results):   ProjectSite_RockType_FormationCode_TestMethod.xsl
                          e.g. Longyou_Sandstone_J3_UCS.xsl

Data display (original):  ProjectSite_RockType_FormationCode_(Original)TestMethod.xsl
                          e.g. Longyou_Sandstone_J3_(Original)UCS.xsl

AGS4NZ compatible:        ProjectSite_RockType_FormationCode_(AGS4NZ).txt
                          e.g. Longyou_Sandstone_J3_(AGS4NZ).txt
```

---

## 11. Complete Data for Both Tables

*(Already fully provided in Sections 4 and 5 above. This section summarises the counts.)*

| Table | Source in Paper | Rows | Columns |
|---|---|---|---|
| Test Methods Overview | Table 1 | 10 tests | 6 columns |
| Children Nodes Reference | Table 2 | 38 parameters | 4 columns |

---

## 12. Calculation Formulas for Each Test

```
UCS Test:
  σc = Pmax / A₀         [MPa]
  A₀ = π(d₀/2)²          [mm²]
  εₐ = Δl / l₀
  εd = Δd / d₀
  εᵥ = εₐ + 2εd
  E  = Δσ / Δεₐ          [GPa]
  ν  = |εd / εₐ|

Point Load:
  Is    = P / De²         [MPa]
  De²   = 4A/π (for non-diametral)
  Is(50)= Is × (De/50)^0.45
  Ia    = Is(50)max / Is(50)min

Block Punch:
  BPSI = F / (π × D × B)  [MPa]
  Size correction per ISRM

Tensile (Brazilian):
  σt = 2F / (π × D × t)   [MPa]

Triaxial (Mohr-Coulomb regression):
  τ = c + σn × tan(φ)
  σ₁ = 2c·cos(φ)/(1-sin(φ)) + σ₃·(1+sin(φ))/(1-sin(φ))

Shear:
  τp = peak shear force / area
  τr = residual shear force / area

Swelling Strain:
  εs,comp     = (H_final - H_initial) / H_initial  [under load]
  εs,non-comp = free swell strain

Fracture Toughness:
  KIc = (Pmax / (B × √W)) × f(a/W)   [MPa·m^0.5]
  (f(a/W) is geometry correction factor from ISRM tables)
```

---

## 13. File Naming Convention

As specified in the paper (Section 3.2 and Step 4):

```
Format:  {ProjectSite}_{RockType}_{FormationCode}_{TestMethod}.{ext}

Examples:
  Longyou_Sandstone_J3_UCS.xml               ← data storage
  Longyou_Sandstone_J3_UCS.xsl               ← display (results)
  Longyou_Sandstone_J3_(Original)UCS.xsl     ← display (raw data)
  Longyou_Sandstone_J3_(AGS4NZ).txt          ← AGS4NZ compatible output

Three keywords picked automatically from:
  GeographicLocation + RockType + FormationCode
```

---

## 14. Deployment

```
1. npm create vite@latest isrm-rock-lab -- --template react
2. cd isrm-rock-lab
3. npm install tailwindcss @tanstack/react-table chart.js xlsx jspdf mathjs
4. Build your components as described in Section 3
5. npm run build
6. Deploy to Vercel:  npx vercel --prod
   OR Netlify:        netlify deploy --prod
```

---

## 15. AI Prompt to Generate the Full Site

Paste this entire prompt into Claude, ChatGPT, or any code-generation AI:

---

```
You are a senior full-stack web developer. Build a complete single-page React website (using Vite + Tailwind CSS) for an IIT Kharagpur Mining Engineering MTP project. The site is based on the ISRM Suggested Method for Reporting Rock Laboratory Test Data in Electronic Format (Zheng et al. 2014).

The site must have a top navigation bar with these 6 tabs:

═══════════════════════════════════════════════════════════
TAB 1 — "Test Methods" (Vertical Reference Table)
═══════════════════════════════════════════════════════════
Render a full interactive HTML table with these EXACT columns:
  | Test Method Name | Scope & Introduction | Apparatus | Procedures | Calculations | Reporting of Results |

Populate it with ALL 10 of these tests with the COMPLETE data below:

1. Point Load Strength Index
   Scope: Determines point load strength index; applicable to core, blocks, and irregular lumps; requirements and limitations on test object and apparatus.
   Apparatus: Loading system, load measuring system, distance measuring system.
   Procedures: Specimen selection and preparation, calibration, diametral test, axial test, block and irregular lump tests, anisotropic rock handling.
   Calculations: Uncorrected point load strength index Is, size correction factor, corrected Is(50), mean value calculation, anisotropy index Ia.
   Reporting: Sample number, source location and rock type, nature and in situ orientation of planes of anisotropy or weakness, water content at time of test, loading directions, failure load, distance between platen contact points, uncorrected PLI, corrected PLI.

2. Indentation Hardness Index
   Scope: Determines indentation hardness index of rock materials; use instructions, requirements and limitations.
   Apparatus: Loading system, load measuring system, penetration measuring system.
   Procedures: Specimen preparation, storage environment, load rate, indentation process.
   Calculations: Peak load, corresponding penetration, indentation hardness index.
   Reporting: Source of sample, lithologic description, number of specimens tested, orientation of loading axis with respect to specimen anisotropy, specimen diameter and height, water content and degree of saturation, test duration and load rate, mode of failure, peak load, penetration, hardness index, average results for each rock sample.

3. Block Punch Strength Index
   Scope: Determines block punch strength index; requirements of test object and apparatus.
   Apparatus: Punching block, base support, Ram.
   Procedures: Specimen preparation, testing.
   Calculations: Uncorrected block punch strength index, size-corrected block punch strength index, strength index in the strongest direction.
   Reporting: Lithological description, loading axis orientation, sample number, source location, sampling depth, number of specimens, water content at time of test, date of testing, failure pattern, specimen diameter and height, failure load, corrected block punch strength index, strength index in strongest direction.

4. Uniaxial Compressive Strength (UCS) and Deformability
   Scope: Determines UCS and deformability of rock material; test purpose, use instructions, requirements and limitations.
   Apparatus: Loading system, hydraulics, spherically seated platen, specimen platen, control system, strain measurement transducers, data acquisition system.
   Procedures: Specimen preparation (L/D ratio 2.5–3.0, ends flat to 0.02mm, sides smooth to 0.3mm), loading rate 0.5–1.0 MPa/s.
   Calculations: UCS (σc = P/A₀), axial strain (εa = Δl/l₀), diametric strain (εd = Δd/d₀), volumetric strain (εv = εa + 2εd), compressive stress, Young's modulus (E = Δσ/Δεa), Poisson's ratio (ν = |εd/εa|).
   Reporting: Lithologic description, loading axis orientation, sample source, number of specimens, specimen diameter and height, water content and degree of saturation, test duration and loading rate, test date and machine type, mode of failure, any other observations, UCS value, values of applied load/stress/strain, Young's modulus, Poisson's ratio, method and stress level of modulus determination.

5. Triaxial Compressive Strength
   Scope: Determines strength of rock material in triaxial compression; test purpose, requirements.
   Apparatus: General testing equipment, loading device, triaxial cell, confining pressure device, measuring and recording equipment.
   Procedures: Specimen preparation; three test types: individual test, multiple failure state test, continuous failure state test.
   Calculations: Axial stress, peak strength, residual strength, internal friction angle (φ), cohesion (c) using Mohr-Coulomb: τ = c + σ·tan(φ).
   Reporting: Source of sample, lithological description, specimen preparation history and environment, loading axis orientation, water content and saturation, testing machine description, test date, specimen diameter and height, test duration and stress/displacement rates, mode of failure, confining pressure and axial strength, friction angle, cohesion, other observations.

6. Shear Strength
   Scope: Determines shear strength of rock; test purpose, requirements.
   Apparatus: Equipment for taking specimens of rock, equipment for mounting specimens, testing equipment.
   Procedures: Specimen preparation, consolidation, shearing.
   Calculations: Peak shear strength (τp), residual shear strength (τr), normal displacement (δn), shear displacement (δs), normal stress (σn), shear stress (τ).
   Reporting: Date of testing, type of apparatus, methods of drilling and testing, geological description of intact rock and sheared surface and filling, source of sample, size of specimen, test duration, peak and residual shear strength, normal displacement, shear displacement, normal stress, shear stress, shear strength parameters.

7. Tensile Strength (Direct and Indirect/Brazilian)
   Scope: Determines tensile strength of rock materials; test purpose, requirements and limitations.
   Apparatus: Components of apparatus and function of each system.
   Procedures: Specimen preparation, storage environment, load rate. Two methods: direct tensile and indirect Brazilian.
   Calculations: Direct: max load P, tensile strength σt = P/A. Indirect Brazilian: load at failure F, diameter D, thickness t, tensile strength σt = 2F/(πDt).
   Reporting: Lithological description, loading axis orientation, sample source, number of specimens, diameter and height, water content and saturation, test duration and load rate, test date, apparatus type, mode of failure, any other observations, tensile strength.

8. Laboratory Testing of Swelling Rocks
   Scope: Tests swelling behaviour of argillaceous rocks; test purpose, requirements and limitations.
   Apparatus: Components and function of each system.
   Procedures: Sampling, storage environment, specimen preparation, loading temperature, load rate.
   Calculations: Area of cross-section A, axial stress σ, compensated swelling strain εs,comp, non-compensated swelling strain εs,non-comp.
   Reporting: Unique identification of sample and each specimen, date and method of sampling, sealing and storage method, specimen preparation method for testing, loading axis orientation, specimen dimensions, density/water content/grain density/saturation before and after test, test temperature, applied seating-load, specification of water for immersion, axial stress, axial swelling strain, total compensated swelling strain.

9. Complete Stress-Strain Curve in Uniaxial Compression
   Scope: Obtains complete stress-strain curve including post-peak response; test purpose, requirements.
   Apparatus: Loading system, hydraulics, spherically seated platen, specimen platen, servo-control system, strain measurement transducers, data acquisition system.
   Procedures: Specimen preparation, testing procedures for specimens exhibiting ductile behaviour, testing procedures for specimens exhibiting brittle behaviour.
   Calculations: Axial strain (εa), diametric strain (εd), compressive stress (σ), circumferential strain (εc), Tangent Young's modulus (Et), Average Young's modulus (Eav), Secant Young's modulus (Es), Poisson's ratio (ν), volumetric strain (εv).
   Reporting: Lithologic description, loading axis orientation, sample source, number of specimens, specimen diameter and height, water content and saturation, test duration and load rate, test date and machine type, mode of failure, any observations, values of load/stress/strain, pre-peak Young's modulus, Poisson's ratio, modulus determination method and stress level.

10. Fracture Toughness
    Scope: Determines fracture toughness KIc of rock; test purpose, requirements and limitations.
    Apparatus: Specimen preparation equipment, testing machine and load fixtures, specimen alignment aids, displacement measuring equipment, recording equipment.
    Procedures: Specimen selection and preparation, calibration, setting up, testing.
    Calculations: Loading rate, slope values, fracture toughness KIc, correction for non-linearity, Young's modulus E, Poisson's ratio ν, total work of fracture Wf.
    Reporting: Sample number, source location, rock type, nature and in situ orientation of planes of anisotropy or weakness, core axis with respect to in situ geology and structures, storage history and environment, water content and saturation at time of testing, index properties from other tests, specimen dimensions, level of testing, appropriate loading rate, maximum load, load at evaluation point, fracture toughness value, auxiliary parameters.

UI requirements for Tab 1:
- Expandable rows (click row to expand full details)
- Filter buttons: All | Strength | Index | Deformability | Fracture | Swelling
- Search bar to filter by keyword
- Each row has a "Use This Test →" button linking to Tab 3 pre-filled for that test
- Mobile responsive

═══════════════════════════════════════════════════════════
TAB 2 — "Parameter Reference" (Horizontal Table — Table 2)
═══════════════════════════════════════════════════════════
Render a full interactive searchable table with columns:
  | Children Node Name | Suggested Unit/Type | Description | Example |

Populate with ALL of these rows, colour-coded by section:

APPARATUS (blue rows):
  Apparatus Type | String | Type of testing machine | MTS 815.04
  Apparatus Name | String | Name of testing machine | Materials testing system
  Measuring Span | String | Testing measuring span for force capacity, axial extensometer and circumferential extensometer | Axial force capacities 2600 kN; Max travel range for axial extensometer: -4 to +4mm; Max chordal travel range for circumferential extensometer: -2.5 to +12.5mm
  Calibration Information | String | Calibration accuracy for force capacity, axial extensometer and circumferential extensometer | Axial force: 0.5% of full scale range; max non-linearity for axial extensometer: 0.15% of range; max non-linearity for circumferential extensometer: 0.30% of range

ROCK INFORMATION (green rows):
  Rock Type | String | Rock type | Sandstone
  Lithology | String | Petrographic description including texture, fracturing, alteration, matrix, degree of weathering, structure | Contains quartz, feldspar, mica and a small amount of accessory minerals; composited by chlorite, gypsum
  Formation Code | String | Formation code in geologic age | J3 (Late Jurassic)
  Weathering and Alteration | String | Describe the weathering and alteration condition of sample | Moderate weathering; no alteration

SAMPLE SOURCE (amber rows):
  Project Name | String | Project title | Historic preservation for Longyou grottoes
  Project Site | String | Location of the project | Longyou
  X-coordinate | m, Decimal (2dp) | X-coordinate of geographic location of sampling site | 143.76
  Y-coordinate | m, Decimal (2dp) | Y-coordinate of geographic location of sampling site | 22.52
  Z-coordinate | m, Decimal (2dp) | Depth to top of sample | 131.42
  Drillhole ID | String | Sample unique global identifier | 327-16A
  DH Position | m, Decimal (2dp) | Down-hole position of drill hole | 24.55
  Orientation | String | Sample orientation | North by West
  Sample Date | yyyy-mm-dd | Sampling date | 2009-04-09
  Sampling Method | String (Enumeration) | Sampling method | Drill hole sampling
  Number of Specimens | Integer | The number of specimens in test | 5

SPECIMEN (purple rows):
  Specimen Number | Integer | Specimen number | 1
  Diameter | mm, Decimal (1dp) | Specimen diameter | 50.0
  Height | mm, Decimal (1dp) | Specimen height | 100.0
  Ends Flatness | mm, Decimal (2dp) | Flatness deviation of ends of specimen | 0.02
  Sides Smoothness | mm, Decimal (2dp) | Smoothness deviation of sides of specimen | 0.30
  Water Content | %, Decimal (1dp) | Water content of specimen at time of test | 2.1
  Saturation Degree | %, Decimal (1dp) | Degree of saturation of specimen at time of test | 2.1

TEST PROCESS (teal rows):
  Test Duration | Hour, Decimal (2dp) | Duration of the test | 0.15
  Test Date | yyyy-mm-dd | Date when test was performed | 2010-02-01
  Loading Orientation | deg, Decimal (1dp) | Orientation of loading axis with respect to specimen anisotropy | 90.0
  Loading Rate | MPa/s, Decimal (1dp) | Loading stress rate | 0.5

TEST RESULTS (red rows):
  Failure Type | String (Enumeration: Shear / Axial Cleavage / Other) | Mode of failure | Shear
  UCS | MPa, Decimal (1dp) | Uniaxial compressive strength | 16.8
  Young's Modulus | GPa, Decimal (1dp) | Young's modulus E | 36.2
  Poisson's Ratio | Decimal (2dp) | Poisson's ratio ν | 0.33
  Modulus Method | String (Enumeration: Tangent Modulus / Average Modulus / Secant Modulus) | Method of determining Young's modulus | Tangent Modulus
  Axial Level | %, Decimal (1dp) | Stress level at which modulus has been measured | 50.0

ORIGINAL TESTING DATA (gray rows):
  Time | s, Decimal (1dp) | Time in original test data | 76.5
  Pressure | kN, Decimal (4dp) | Load in original test data | 24.8802
  Axial Strain | 10⁻⁵ mm/mm, Decimal (4dp) | Axial strain in original test data | 2.0582
  Lateral Strain | 10⁻⁵ mm/mm, Decimal (4dp) | Lateral strain in original test data | -4.6107
  Stress | MPa, Decimal (4dp) | Stress in original test data | 1.6785

ADMINISTRATIVE (orange rows):
  Test Method | String | Full name of ISRM Suggested Method used | ISRM Suggested Method for the Uniaxial Compressive Strength Test of Rock Materials
  Accrediting Body | String | Accrediting body and reference number | UKAS 0000
  Checked By | String | The checker of the tests | C. Einstein
  Tested By | String | The tester of the tests | Tom Yao
  Lab Name | String | Name of testing laboratory or organisation | SKLGME
  Email | String | Email address of responsible person | hongzheng@gmail.com
  Remarks | String | Any remarks or observations | Specimen tested outside required 2.5–3.0 diameter to length ratio

UI requirements for Tab 2:
- Search bar to filter by node name or description
- Filter by section/category using colour-coded pills
- Clicking a row shows a detail card with full description

═══════════════════════════════════════════════════════════
TAB 3 — "Data Entry" (Input Form)
═══════════════════════════════════════════════════════════
A structured multi-section form that mirrors Fig. 5 from the paper.
Sections: Select Test → Apparatus Info → Rock Info → Sample Source → Per-Specimen Data (repeating) → Admin Info → Save & Export.
- Selecting a test method auto-adjusts which result fields appear (e.g. UCS shows UCS/E/ν/Modulus Method; Triaxial adds confining pressure and friction angle)
- Geographic location toggles between Coordinate System and Drillhole Survey Notation
- Each specimen has an "Add Next Specimen" button
- Each specimen allows uploading a failure photo and stress-strain curve image
- File name auto-generates as ProjectSite_RockType_FormationCode_TestMethod.xml
- Save button stores data to localStorage and shows success toast

═══════════════════════════════════════════════════════════
TAB 4 — "Calculations" (Equations Engine)
═══════════════════════════════════════════════════════════
Mirrors Fig. 8 from the paper.
- Upload raw CSV/TXT file from testing machine (columns: Time, Pressure, Axial Strain, Lateral Strain)
- Parse and display raw data table
- Run calculations:
    εa = Δl / l₀
    εd = Δd / d₀
    εv = εa + 2εd
    σ  = P / A₀  where A₀ = π(d₀/2)²
    E  = Δσ / Δεa
    ν  = |εd / εa|
    σt = 2F / (πDt)  [Brazilian]
    Is(50) = Is × (De/50)^0.45  [Point Load]
- Plot stress-strain curve using Chart.js with axial strain and lateral strain on x-axis and stress on y-axis
- Results auto-populate Tab 3 form fields

═══════════════════════════════════════════════════════════
TAB 5 — "Report" (Output Display)
═══════════════════════════════════════════════════════════
Mirrors Fig. 9 and Fig. 10 from the paper.
- Displays a formatted tabular report of all entered test results
- Shows failure photos and stress-strain curves alongside specimen rows
- Export buttons: Download Excel (.xlsx) | Download PDF | Export XML | Export AGS4NZ (.txt)

═══════════════════════════════════════════════════════════
TAB 6 — "Data Viewer" (Raw Data Display)
═══════════════════════════════════════════════════════════
Mirrors Fig. 11 from the paper.
- Select from saved test records
- Shows original raw data table (Time | Pressure | Axial Strain | Lateral Strain | Stress) paginated 50 rows per page
- Download as CSV button

General requirements:
- Tailwind CSS for styling
- Fully responsive (mobile + desktop)
- Dark mode toggle in header
- All data stored in localStorage for prototype
- React with functional components and hooks
- No backend required for prototype version

Generate the complete code for all 6 tabs with all the data pre-populated exactly as specified above.
```

---

*End of Blueprint — ISRM Rock Lab Test Website | IIT Kharagpur MTP*