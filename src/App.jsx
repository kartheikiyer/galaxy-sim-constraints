import React, { useState, useMemo } from 'react';
import { Search, Info, AlertTriangle, ExternalLink, BookOpen, Database, Target, X, Beaker, Zap } from 'lucide-react';

// ==========================================
// 🌌 DATABASE: EASY TO MODIFY DATA STRUCTURES
// ==========================================
// To add a new simulation, simply add a new object to this array.
const SIMULATIONS_DATA = [
  {
    id: "illustristng",
    name: "IllustrisTNG",
    type: "Cosmological Hydro",
    runs: "TNG50-1 (51.7 Mpc); TNG100-1 (106.5 Mpc); TNG300-1 (302.6 Mpc); TNG-Cluster (352 massive zooms)",
    zRange: "z=127→0",
    portal: "tng-project.org/data",
    calibration: "z=0 GSMF, cosmic SFRD, BH–M★, SMHM, group gas fractions",
    caveats: "Over-quenches at log M★ ≈ 10.2–10.5. Galaxy sizes at z>1 too large in TNG100. TNG50 is minimum res for kinematics. SKIRT post-processing needed for photometry.",
    papers: "Pillepich+ 2018; Nelson+ 2019; Donnari+ 2021"
  },
  {
    id: "eagle",
    name: "EAGLE",
    type: "Cosmological Hydro",
    runs: "Ref-L0100N1504 (100 Mpc) [main]; Recal-L0025N0752 (high-res); AGNdT9",
    zRange: "z=20→0",
    portal: "icc.dur.ac.uk/Eagle/database.php",
    calibration: "z=0.1 GSMF, galaxy sizes (z=0), BH–M★",
    caveats: "Resolution-dependent SF (Ref vs Recal give different SMFs). z>1 sizes unreliable. Satellite quenching too efficient.",
    papers: "Schaye+ 2015; Crain+ 2015; McAlpine+ 2016"
  },
  {
    id: "simba",
    name: "SIMBA",
    type: "Cosmological Hydro",
    runs: "m100n1024 (100 Mpc/h) [main]; m50n512; m25n512",
    zRange: "z=249→0",
    portal: "simba.roe.ac.uk",
    calibration: "z=0 GSMF approximately (not ML-calibrated); some BH–M★",
    caveats: "Jet-mode AGN produces overly sharp quenching transition; HI gas fractions low in intermediate mass; Powderday pipeline needed for FIR/sub-mm.",
    papers: "Davé+ 2019; Davé+ 2020; Thomas+ 2021"
  },
  {
    id: "flamingo",
    name: "FLAMINGO",
    type: "Cosmological Hydro",
    runs: "L1_m8 (1 cGpc); L2p8_m9 (2.8 cGpc); 8 astrophysics + 4 cosmology variations",
    zRange: "z=0",
    portal: "flamingo.strw.leidenuniv.nl",
    calibration: "z=0 GSMF + cluster gas fractions fgas (Simultaneously ML-calibrated)",
    caveats: "Resolution too poor for individual galaxy properties. Designed for LSS/clusters/tSZ. SMF and fgas match by construction.",
    papers: "Schaye+ 2023; Kugel+ 2023"
  },
  {
    id: "astrid",
    name: "ASTRID",
    type: "Cosmological Hydro",
    runs: "250 h⁻¹ Mpc, 2×5500³ particles, baryon mass 1.3×10⁶ M☉",
    zRange: "z=99→0.5 (z=0 in progress)",
    portal: "astrid-portal.psc.edu",
    calibration: "Validated on UVLF, GSMF, sSFR (not ML-calibrated)",
    caveats: "BH dynamical friction makes it unique for SMBH mergers/wandering BHs. Best current hydro sim for JWST overmassive-BH comparisons. Still in production for z<0.5.",
    papers: "Bird+ 2022; Ni+ 2022; Ni+ 2024"
  },
  {
    id: "fire2",
    name: "FIRE-2 / FIRE-3",
    type: "Zoom-in Suite",
    runs: "m09 (UFD); m10 (dwarfs); m11 (LMC); Latte m12 (MW-mass); ELVIS (LG); HiZ; MassiveFIRE",
    zRange: "Varies (zooms)",
    portal: "flathub.flatironinstitute.org/fire",
    calibration: "Explicitly NOT tuned to any galaxy observable",
    caveats: "Resolved ISM, bursty SFHs. No AGN in fiducial FIRE-2. No clustering statistics (zooms only). Best for specific SFR distributions/burstiness.",
    papers: "Hopkins+ 2018; Wetzel+ 2023; Sun+ 2023"
  },
  {
    id: "auriga",
    name: "Auriga",
    type: "Zoom-in Suite",
    runs: "30 MW-mass halos; Augmented Auriga (Local Group extensions)",
    zRange: "z=0 (main outputs)",
    portal: "doi.org/10.17876/auriga",
    calibration: "Not tuned to galaxy scales",
    caveats: "MW disk structure, stellar halos, chemical evolution, r-process. Isolated MW selection bias. No cosmic rays in fiducial.",
    papers: "Grand+ 2017; Grand+ 2024"
  },
  {
    id: "foggie",
    name: "FOGGIE",
    type: "Zoom-in Suite",
    runs: "6 MW-mass halos with forced-refinement in the CGM",
    zRange: "Varies",
    portal: "foggie.science",
    calibration: "Not tuned for galaxy properties",
    caveats: "CGM gold standard. Small-scale structure of CGM gas, absorption-line statistics. Galaxy properties are lower-res than FIRE.",
    papers: "Peeples+ 2019; Simons+ 2020; Lochhaas+ 2023"
  },
  {
    id: "emosaics",
    name: "E-MOSAICS",
    type: "Zoom-in Suite",
    runs: "25 MW-mass zoom-ins (EAGLE physics + GC model)",
    zRange: "Varies",
    portal: "Via Pfeffer/Kruijssen group",
    calibration: "EAGLE subgrid + GC model separately tuned",
    caveats: "The ONLY cosmological simulation with a full globular cluster (GC) population model. Gold standard for GC age-metallicity.",
    papers: "Pfeffer+ 2018; Kruijssen+ 2019"
  },
  {
    id: "scsam",
    name: "Santa Cruz SAM",
    type: "Semi-Analytic Model",
    runs: "Bolshoi-Planck; MTNG-DM; TNG-DM",
    zRange: "z=0-10",
    portal: "flathub.flatironinstitute.org/group/sam-forecasts",
    calibration: "z=0 SMF, cold gas fractions, quenched fractions",
    caveats: "Best SAM for high-z JWST forecasts (Yung+ series). Explicit comparison to TNG published.",
    papers: "Somerville+ 2015; Yung+ 2019; Yung+ 2024"
  },
  {
    id: "universemachine",
    name: "UniverseMachine",
    type: "Empirical Model",
    runs: "DR1 on Bolshoi-Planck and MultiDark",
    zRange: "z=0-10",
    portal: "universemachine.org",
    calibration: "Observed SMF z=0–10, SFR–M★, quenched fractions, clustering, sSFR",
    caveats: "Interpolates observational data rather than predicting from physics. Agreement with obs is circular by construction. Used to infer required SMHM/SFH shapes.",
    papers: "Behroozi+ 2019"
  },
  {
    id: "shark",
    name: "SHARK",
    type: "Semi-Analytic Model",
    runs: "SURFS N-body; MTNG-DM",
    zRange: "z=0+",
    portal: "github.com/ICRAR/shark",
    calibration: "z=0 SMF, HI MF, H₂ MF",
    caveats: "Explicit H₂-based SF; best SAM for HI/H₂/CO survey forecasts (DINGO, LADUMA, SKA).",
    papers: "Lagos+ 2018; Lagos+ 2024; Chauhan+ 2020"
  },
  {
    id: "flares",
    name: "FLARES",
    type: "Cosmological Hydro (Zoom-regions)",
    runs: "40 EAGLE-physics resimulated spherical regions at z=4.5-10",
    zRange: "z=4.5–15",
    portal: "flares-simulations.github.io",
    calibration: "EAGLE subgrid inherited (EAGLE calibration caveats apply)",
    caveats: "Best tool for high-z UV LF environmental effects. Individual galaxy properties inherit EAGLE resolution limits.",
    papers: "Lovell+ 2021; Wilkins+ 2022"
  },
  {
    id: "thesan",
    name: "THESAN",
    type: "Cosmological Hydro + RT",
    runs: "THESAN-1 (95.5 Mpc/h); THESAN-HR; TNG subgrid + AREPO-RT",
    zRange: "z=20→5.5",
    portal: "thesan-project.com",
    calibration: "TNG subgrid inherited; not separately calibrated for reionization",
    caveats: "Limited to z>5.5; designed for reionization physics. State-of-the-art for Ly-alpha emitter visibility and reionization topology.",
    papers: "Smith+ 2022; Kannan+ 2022; Garaldi+ 2022"
  }
];

// To add a new observation to match, add a new object here.
const OBSERVABLES_DATA = [
  {
    category: "Stellar Mass & Luminosity",
    name: "Stellar mass function, z=0",
    sims: ["illustristng", "eagle", "simba", "flamingo", "shark", "scsam", "universemachine"],
    caveats: "Essentially all major sims calibrate on z=0 SMF. Agreement is circular. Use z>0 predictions, passive/SF decomposition, or internal structure to test models.",
    isCalibrationTrap: true,
    papers: "Pillepich+ 2018; Davé+ 2019; Behroozi+ 2019"
  },
  {
    category: "Stellar Mass & Luminosity",
    name: "Stellar mass function, z=1–3",
    sims: ["illustristng", "eagle", "simba", "flamingo", "astrid", "shark", "scsam"],
    caveats: "TNG300 resolution marginal at M★<10¹⁰; TNG50 volume insufficient at high mass; Eddington bias in obs requires mocks.",
    isCalibrationTrap: false,
    papers: "Donnari+ 2019; Gould+ 2023"
  },
  {
    category: "Stellar Mass & Luminosity",
    name: "UV luminosity function, z=4–8",
    sims: ["flares", "astrid", "thesan", "scsam"],
    caveats: "Dust attenuation model is the dominant uncertainty at z<7; at z>7 intrinsic production dominates. FLARES provides best statistics.",
    isCalibrationTrap: false,
    papers: "Lovell+ 2021; Yung+ 2019; Wilkins+ 2023"
  },
  {
    category: "Stellar Mass & Luminosity",
    name: "UV LF, z>8 (JWST tension)",
    sims: ["fire2", "astrid", "flares", "thesan"],
    caveats: "Consensus: JWST excess likely from bursty SF + low dust. Only resolved-physics sims (FIRE) reproduce burstiness mechanism from first principles.",
    isCalibrationTrap: false,
    papers: "Sun+ 2023; Dekel+ 2023; Finkelstein+ 2023"
  },
  {
    category: "Star Formation & Quenching",
    name: "Quenched/passive fraction vs M★ and z",
    sims: ["illustristng", "eagle", "simba", "flares", "astrid", "flamingo"],
    caveats: "TNG over-quenches at log M★=10–10.5 explicitly shown by Donnari+ 2021; EAGLE over-quenches satellites; SIMBA jet-mode transition sharp.",
    isCalibrationTrap: false,
    papers: "Donnari+ 2021; Wright+ 2019; Rodríguez Montero+ 2019"
  },
  {
    category: "Star Formation & Quenching",
    name: "Specific SFR distributions / burstiness",
    sims: ["fire2", "illustristng", "auriga"],
    caveats: "FIRE is the standard for bursty SF physics. Box sims (TNG, EAGLE) smooth SFHs due to resolution and feedback implementation.",
    isCalibrationTrap: false,
    papers: "Sparre+ 2017; Iyer+ 2020; Flores Velázquez+ 2021"
  },
  {
    category: "Sizes, Morphology & Kinematics",
    name: "Size–mass relation (Re–M★), z<2",
    sims: ["illustristng", "eagle", "simba", "astrid"],
    caveats: "EAGLE sizes calibrated only at z=0. TNG100 sizes at z>1 too large. Need 3D→2D projection with PSF for fair comparison.",
    isCalibrationTrap: true, // Specifically for EAGLE/z=0
    papers: "Genel+ 2018; Furlong+ 2017; Pillepich+ 2019"
  },
  {
    category: "Sizes, Morphology & Kinematics",
    name: "High-z rest-frame optical sizes (JWST, z>3)",
    sims: ["illustristng", "flares", "astrid"],
    caveats: "Known tension: JWST finds systematically smaller sizes at z>3 than predicted by TNG50, EAGLE, FLARES. Open theoretical issue.",
    isCalibrationTrap: false,
    papers: "Costantin+ 2023; van der Wel+ 2024; Ward+ 2024"
  },
  {
    category: "Sizes, Morphology & Kinematics",
    name: "Stellar kinematics / V/σ / IFU",
    sims: ["illustristng", "auriga"],
    caveats: "TNG50 is the minimum resolution for reliable IFU-like kinematics in box sims. Horizon-AGN first reproduced slow/fast rotator split.",
    isCalibrationTrap: false,
    papers: "Pillepich+ 2019; Peschken & Łokas 2019; van de Sande+ 2019"
  },
  {
    category: "Gas, Dust & ISM",
    name: "HI mass function / ΩHI",
    sims: ["shark", "simba", "illustristng", "eagle"],
    caveats: "HI partition (GK11 vs K13 post-processing) changes predictions by ~0.3 dex; SIMBA HI fractions low at intermediate mass; TNG satellites over-stripped of HI.",
    isCalibrationTrap: true, // SHARK/DarkSage calibrate on this
    papers: "Davé+ 2020; Diemer+ 2019; Chauhan+ 2020"
  },
  {
    category: "Gas, Dust & ISM",
    name: "Dust SEDs / FIR / sub-mm properties",
    sims: ["simba", "illustristng", "fire2", "flares"],
    caveats: "Only SIMBA and FIRE track dust self-consistently. All others apply post-process dust-metallicity relations (e.g. SKIRT). Dust-to-metal ratio assumption dominates uncertainty.",
    isCalibrationTrap: false,
    papers: "Li+ 2019; Trayford+ 2020; Parsotan+ 2021"
  },
  {
    category: "Circumgalactic Medium (CGM)",
    name: "CGM column densities (OVI, HI, MgII, CIV)",
    sims: ["foggie", "fire2", "illustristng", "eagle", "simba"],
    caveats: "CGM resolution is the dominant systematic. FOGGIE forced refinement provides highest CGM resolution; standard cosmological sims severely under-resolve cold CGM phase.",
    isCalibrationTrap: false,
    papers: "Peeples+ 2019; Nelson+ 2020; Appleby+ 2021"
  },
  {
    category: "AGN & Black Holes",
    name: "BH–M★ and BH–σ relations",
    sims: ["illustristng", "simba", "astrid", "eagle", "flamingo"],
    caveats: "Most sims calibrated on local BH–M★. JWST LRD/overmassive BHs at z>4: ASTRID reproduces these best; TNG and EAGLE under-predict.",
    isCalibrationTrap: true,
    papers: "Habouzit+ 2021; Li+ 2020; Ni+ 2022"
  },
  {
    category: "Galaxy Clusters & LSS",
    name: "tSZ / thermal SZ power spectrum",
    sims: ["flamingo", "illustristng"],
    caveats: "FLAMINGO and BAHAMAS are explicitly designed for this. Baryon suppression of matter power spectrum is degenerate with cosmology without independent fgas constraint.",
    isCalibrationTrap: false,
    papers: "McCarthy+ 2018; Schaye+ 2023; Mead+ 2020"
  },
  {
    category: "Local Group & Milky Way",
    name: "Globular cluster populations",
    sims: ["emosaics"],
    caveats: "No other published cosmological simulation includes a self-consistent GC model. For GC age–metallicity, specific frequency, or mass functions, E-MOSAICS is the only choice.",
    isCalibrationTrap: false,
    papers: "Pfeffer+ 2018; Kruijssen+ 2019"
  },
  {
    category: "Reionization",
    name: "Ly-α emitter (LAE) LF & Reionization topology",
    sims: ["thesan", "flares"],
    caveats: "Ly-α RT is computationally expensive — only THESAN and SPHINX model it self-consistently. Other sims require post-processing with uncertain IGM attenuation models.",
    isCalibrationTrap: false,
    papers: "Kannan+ 2022; Rosdahl+ 2022; Garel+ 2021"
  }
];


// ==========================================
// 🚀 APPLICATION LOGIC & UI COMPONENTS
// ==========================================

export default function App() {
  const [activeTab, setActiveTab] = useState('match');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSimId, setSelectedSimId] = useState(null);

  // Filter Observables
  const filteredObservables = useMemo(() => {
    if (!searchQuery.trim()) return OBSERVABLES_DATA;
    const query = searchQuery.toLowerCase();
    return OBSERVABLES_DATA.filter(obs => 
      obs.name.toLowerCase().includes(query) || 
      obs.category.toLowerCase().includes(query) ||
      obs.caveats.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  // Filter Simulations
  const filteredSims = useMemo(() => {
    if (!searchQuery.trim()) return SIMULATIONS_DATA;
    const query = searchQuery.toLowerCase();
    return SIMULATIONS_DATA.filter(sim => 
      sim.name.toLowerCase().includes(query) || 
      sim.type.toLowerCase().includes(query) ||
      sim.caveats.toLowerCase().includes(query) ||
      sim.calibration.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  const selectedSim = SIMULATIONS_DATA.find(s => s.id === selectedSimId);

  return (
    <div className="min-h-screen bg-stone-50 text-stone-800 font-sans selection:bg-indigo-100 selection:text-indigo-900 pb-12">
      {/* Injecting Playfair Display from Google Fonts */}
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400;1,600&display=swap');
        .font-playfair { font-family: 'Playfair Display', serif; }
      `}} />
      
      {/* Header */}
      <header className="border-b border-stone-200 bg-white/90 sticky top-0 z-30 backdrop-blur-md shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)]">
        <div className="max-w-6xl mx-auto px-4 py-6 md:py-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-playfair font-bold text-stone-900 flex items-center gap-3">
                <Beaker className="text-indigo-600" size={32} strokeWidth={1.5} />
                Galaxy Simulation Reference
              </h1>
              <p className="text-stone-500 mt-2 text-sm md:text-base max-w-2xl font-light">
                A practical decision guide for matching observational samples to simulations. <span className="italic">Last updated April 2026.</span>
              </p>
            </div>
            
            <div className="flex bg-stone-100/80 p-1.5 rounded-full border border-stone-200 w-full md:w-auto overflow-x-auto shadow-sm">
              <button 
                onClick={() => setActiveTab('match')}
                className={`flex items-center gap-2 px-5 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap ${activeTab === 'match' ? 'bg-white text-indigo-700 shadow-sm border border-stone-200/50' : 'hover:bg-stone-200/50 text-stone-600'}`}
              >
                <Target size={16} strokeWidth={2} /> Match Observable
              </button>
              <button 
                onClick={() => setActiveTab('database')}
                className={`flex items-center gap-2 px-5 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap ${activeTab === 'database' ? 'bg-white text-indigo-700 shadow-sm border border-stone-200/50' : 'hover:bg-stone-200/50 text-stone-600'}`}
              >
                <Database size={16} strokeWidth={2} /> Sim Database
              </button>
              <button 
                onClick={() => setActiveTab('guide')}
                className={`flex items-center gap-2 px-5 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap ${activeTab === 'guide' ? 'bg-white text-indigo-700 shadow-sm border border-stone-200/50' : 'hover:bg-stone-200/50 text-stone-600'}`}
              >
                <BookOpen size={16} strokeWidth={2} /> Practical Guide
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-10">
        
        {/* Match Observables Tab */}
        {activeTab === 'match' && (
          <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
            
            {/* Search Bar */}
            <div className="relative max-w-3xl mx-auto">
              <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-stone-400" />
              </div>
              <input
                type="text"
                className="block w-full pl-14 pr-6 py-4 bg-white border border-stone-200 rounded-full text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-4 focus:ring-indigo-50 focus:border-indigo-300 transition-all text-lg shadow-sm"
                placeholder="What are you comparing? (e.g., mass function, CGM, sizes)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Results */}
            <div className="space-y-10">
              {filteredObservables.length === 0 ? (
                <div className="text-center py-24 bg-white rounded-3xl border border-stone-200 border-dashed shadow-sm">
                  <Search className="mx-auto h-12 w-12 text-stone-300 mb-4" strokeWidth={1} />
                  <h3 className="text-xl font-playfair font-medium text-stone-700">No matching observables found</h3>
                  <p className="text-stone-500 mt-2 font-light">Try a broader term or check the Simulation Database tab.</p>
                </div>
              ) : (
                Object.entries(
                  filteredObservables.reduce((acc, obs) => {
                    if (!acc[obs.category]) acc[obs.category] = [];
                    acc[obs.category].push(obs);
                    return acc;
                  }, {})
                ).map(([category, items]) => (
                  <div key={category} className="space-y-5">
                    <h2 className="text-2xl font-playfair font-bold text-stone-800 border-b border-stone-200 pb-3 flex items-center gap-3">
                       {category}
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {items.map((obs, idx) => (
                        <div key={idx} className="bg-white rounded-2xl border border-stone-200 p-7 hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:border-stone-300 hover:-translate-y-1 transition-all duration-300 flex flex-col h-full group relative overflow-hidden">
                          
                          <div className="flex justify-between items-start mb-4">
                            <h3 className="font-playfair font-bold text-xl text-stone-900 leading-snug group-hover:text-indigo-700 transition-colors pr-8">{obs.name}</h3>
                            {obs.isCalibrationTrap && (
                              <div title="Warning: Used for calibration" className="absolute top-6 right-6 bg-amber-50 text-amber-600 p-2 rounded-full border border-amber-200">
                                <AlertTriangle size={18} strokeWidth={2} />
                              </div>
                            )}
                          </div>
                          
                          <div className="mb-6">
                            <p className="text-[11px] text-stone-400 font-bold uppercase tracking-widest mb-3">Recommended Models</p>
                            <div className="flex flex-wrap gap-2">
                              {obs.sims.map(simId => {
                                const sim = SIMULATIONS_DATA.find(s => s.id === simId);
                                return sim ? (
                                  <button
                                    key={simId}
                                    onClick={() => setSelectedSimId(simId)}
                                    className="px-3 py-1.5 text-xs font-semibold rounded-full bg-stone-50 border border-stone-200 text-stone-600 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 transition-colors shadow-sm"
                                  >
                                    {sim.name}
                                  </button>
                                ) : (
                                  <span key={simId} className="px-3 py-1.5 text-xs font-semibold rounded-full bg-stone-50 border border-stone-200 text-stone-400">
                                    {simId}
                                  </span>
                                );
                              })}
                            </div>
                          </div>

                          <div className="mt-auto pt-5 border-t border-stone-100 space-y-4">
                            <div className="flex items-start gap-3">
                              <AlertTriangle className="text-rose-400 shrink-0 mt-0.5" size={16} strokeWidth={2.5}/>
                              <p className="text-sm text-stone-600 leading-relaxed font-light">
                                <span className="font-semibold text-stone-700">Caveat:</span> {obs.caveats}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-stone-400 font-medium bg-stone-50 p-2 rounded-lg">
                              <BookOpen size={14} className="text-stone-400" />
                              <span>{obs.papers}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Database Tab */}
        {activeTab === 'database' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="relative max-w-3xl mx-auto mb-12">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-400" />
              <input
                type="text"
                className="w-full pl-14 pr-6 py-4 bg-white border border-stone-200 rounded-full text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-4 focus:ring-indigo-50 focus:border-indigo-300 transition-all shadow-sm text-lg"
                placeholder="Filter simulations by name, type, or specific properties..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredSims.map((sim) => (
                <div key={sim.id} className="bg-white rounded-2xl border border-stone-200 p-8 flex flex-col hover:shadow-lg hover:border-stone-300 hover:-translate-y-1 transition-all duration-300 cursor-pointer group" onClick={() => setSelectedSimId(sim.id)}>
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-2xl font-playfair font-bold text-stone-900 group-hover:text-indigo-700 transition-colors">{sim.name}</h3>
                    <span className="px-3 py-1 text-[10px] uppercase tracking-widest font-bold rounded-full bg-stone-100 text-stone-500 border border-stone-200 whitespace-nowrap">
                      {sim.type}
                    </span>
                  </div>
                  <p className="text-sm text-stone-500 mb-6 font-medium leading-relaxed bg-stone-50 p-3 rounded-xl border border-stone-100">{sim.runs}</p>
                  
                  <div className="space-y-3 mt-auto text-sm text-stone-600 font-light">
                    <p className="flex items-center gap-2"><span className="font-semibold text-stone-800">Z-Range:</span> {sim.zRange}</p>
                    <p className="line-clamp-2"><span className="font-semibold text-stone-800">Calib:</span> {sim.calibration}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Guide Tab */}
        {activeTab === 'guide' && (
          <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 text-stone-800">
            
            <section className="bg-white rounded-3xl p-8 md:p-10 border border-stone-200 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-10">
                <AlertTriangle size={120} />
              </div>
              <div className="flex items-center gap-4 mb-6 relative z-10">
                <div className="p-3 bg-amber-50 rounded-xl">
                  <AlertTriangle className="text-amber-600 h-6 w-6" strokeWidth={2} />
                </div>
                <h2 className="text-3xl font-playfair font-bold text-stone-900">The Calibration Trap</h2>
              </div>
              <p className="mb-6 text-stone-600 leading-relaxed font-light text-lg relative z-10">
                Many tensions that look like "successful reproduction" are circular. Before claiming agreement, check if your observable was used to tune the simulation:
              </p>
              <ul className="space-y-4 relative z-10">
                <li className="flex items-start gap-3 bg-stone-50 p-4 rounded-xl border border-stone-100">
                  <div className="h-2 w-2 rounded-full bg-amber-400 mt-2 shrink-0"></div>
                  <div><strong className="text-stone-900 font-semibold">IllustrisTNG:</strong> <span className="text-stone-600">z=0 GSMF, cosmic SFRD, BH–M★ at z=0</span></div>
                </li>
                <li className="flex items-start gap-3 bg-stone-50 p-4 rounded-xl border border-stone-100">
                  <div className="h-2 w-2 rounded-full bg-amber-400 mt-2 shrink-0"></div>
                  <div><strong className="text-stone-900 font-semibold">EAGLE:</strong> <span className="text-stone-600">z=0.1 GSMF, galaxy sizes at z=0, BH–M★ at z=0</span></div>
                </li>
                <li className="flex items-start gap-3 bg-stone-50 p-4 rounded-xl border border-stone-100">
                  <div className="h-2 w-2 rounded-full bg-amber-400 mt-2 shrink-0"></div>
                  <div><strong className="text-stone-900 font-semibold">FLAMINGO:</strong> <span className="text-stone-600">z=0 GSMF + cluster fgas (ML-calibrated simultaneously)</span></div>
                </li>
                <li className="flex items-start gap-3 bg-stone-50 p-4 rounded-xl border border-stone-100">
                  <div className="h-2 w-2 rounded-full bg-amber-400 mt-2 shrink-0"></div>
                  <div><strong className="text-stone-900 font-semibold">BAHAMAS:</strong> <span className="text-stone-600">z=0 GSMF + cluster hot gas fractions</span></div>
                </li>
                <li className="flex items-start gap-3 bg-stone-50 p-4 rounded-xl border border-stone-100">
                  <div className="h-2 w-2 rounded-full bg-amber-400 mt-2 shrink-0"></div>
                  <div><strong className="text-stone-900 font-semibold">UniverseMachine:</strong> <span className="text-stone-600">Essentially all observed stellar statistics across z=0–10</span></div>
                </li>
              </ul>
            </section>

            <section className="bg-white rounded-3xl p-8 md:p-10 border border-stone-200 shadow-sm relative overflow-hidden">
               <div className="absolute top-0 right-0 p-8 opacity-[0.03]">
                <Zap size={120} />
              </div>
              <div className="flex items-center gap-4 mb-8 relative z-10">
                 <div className="p-3 bg-rose-50 rounded-xl">
                  <Zap className="text-rose-500 h-6 w-6" strokeWidth={2} />
                </div>
                <h2 className="text-3xl font-playfair font-bold text-stone-900">Known Tensions (2025-2026)</h2>
              </div>
              <div className="space-y-6 relative z-10">
                <div className="pl-5 border-l-2 border-rose-200">
                  <h4 className="font-bold text-stone-800 text-lg">1. JWST UV LF at z&gt;10</h4>
                  <p className="text-stone-600 mt-2 font-light leading-relaxed">Observed abundance is above essentially all cosmological box predictions. Consensus points towards bursty SF (FIRE physics) + possibly non-standard IMF or low dust.</p>
                </div>
                <div className="pl-5 border-l-2 border-rose-200">
                  <h4 className="font-bold text-stone-800 text-lg">2. JWST Compact Sizes at z&gt;3</h4>
                  <p className="text-stone-600 mt-2 font-light leading-relaxed">Observed galaxies are systematically smaller than TNG50, FLARES, and EAGLE predict. Open theoretical issue.</p>
                </div>
                <div className="pl-5 border-l-2 border-rose-200">
                  <h4 className="font-bold text-stone-800 text-lg">3. JWST Overmassive BHs at z&gt;4 (LRDs)</h4>
                  <p className="text-stone-600 mt-2 font-light leading-relaxed">Observed M_BH/M★ ~ 0.01–0.1. ASTRID partially reproduces this due to dynamic friction implementations; TNG and EAGLE do not.</p>
                </div>
                <div className="pl-5 border-l-2 border-rose-200">
                  <h4 className="font-bold text-stone-800 text-lg">4. TNG Green Valley Deficit</h4>
                  <p className="text-stone-600 mt-2 font-light leading-relaxed">TNG over-quenches specifically at log M★ = 10.0–10.5. Explicitly confirmed by Donnari+ 2021.</p>
                </div>
                <div className="pl-5 border-l-2 border-rose-200">
                  <h4 className="font-bold text-stone-800 text-lg">5. CGM Missing Baryons / Cold Gas</h4>
                  <p className="text-stone-600 mt-2 font-light leading-relaxed">Cold CGM gas depends critically on resolution. FOGGIE shows most cosmological sims massively under-resolve the cold phase.</p>
                </div>
              </div>
            </section>

            <section className="bg-white rounded-3xl p-8 md:p-10 border border-stone-200 shadow-sm">
              <div className="flex items-center gap-4 mb-6">
                <div className="p-3 bg-sky-50 rounded-xl">
                  <Info className="text-sky-600 h-6 w-6" strokeWidth={2} />
                </div>
                <h2 className="text-3xl font-playfair font-bold text-stone-900">How to Modify This Tool</h2>
              </div>
              <p className="text-stone-600 mb-6 font-light leading-relaxed">This tool is designed to be easily extensible without complex coding. If hosted on GitHub Pages, researchers can propose additions via standard Pull Requests.</p>
              <div className="bg-stone-50 p-6 rounded-2xl font-mono text-sm text-indigo-800 border border-stone-200 overflow-x-auto shadow-inner">
                <p className="text-stone-400 mb-2 font-medium">1. Open App.jsx in the repository.</p>
                <p className="text-stone-400 mb-2 font-medium">2. Locate the SIMULATIONS_DATA or OBSERVABLES_DATA arrays.</p>
                <p className="text-stone-400 mb-3 font-medium">3. Add a new block matching the format:</p>
                {`{
  id: "new_sim_id",
  name: "New Simulation",
  type: "Cosmological Hydro",
  // ... other fields
}`}
              </div>
            </section>

          </div>
        )}

      </main>

      {/* Simulation Detail Modal */}
      {selectedSim && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-stone-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-stone-50 rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] border border-stone-200">
            
            <div className="flex justify-between items-start p-8 border-b border-stone-200 bg-white">
              <div>
                <span className="px-3 py-1 text-[10px] font-bold tracking-widest uppercase rounded-full bg-stone-100 text-stone-500 mb-4 inline-block border border-stone-200">
                  {selectedSim.type}
                </span>
                <h2 className="text-3xl font-playfair font-bold text-stone-900 leading-tight">{selectedSim.name}</h2>
              </div>
              <button 
                onClick={() => setSelectedSimId(null)}
                className="p-2.5 bg-stone-50 hover:bg-stone-100 border border-stone-200 rounded-full text-stone-400 hover:text-stone-600 transition-colors"
              >
                <X size={20} strokeWidth={2.5} />
              </button>
            </div>
            
            <div className="p-8 overflow-y-auto space-y-8 flex-1">
              <div>
                <h4 className="text-xs text-stone-400 font-bold uppercase tracking-widest mb-3 flex items-center gap-2">
                  <Database size={14} className="text-indigo-400"/> Key Runs & Resolution
                </h4>
                <p className="text-stone-800 font-medium text-[15px] leading-relaxed bg-white p-4 rounded-xl border border-stone-200 shadow-sm">{selectedSim.runs}</p>
              </div>

              <div className="bg-amber-50/50 border border-amber-200 rounded-2xl p-5 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-amber-400"></div>
                <h4 className="text-xs text-amber-600 font-bold uppercase tracking-widest mb-3 flex items-center gap-2">
                  <Target size={14}/> Calibration Targets
                </h4>
                <p className="text-amber-900 font-medium text-[15px]">{selectedSim.calibration}</p>
              </div>

              <div>
                <h4 className="text-xs text-rose-400 font-bold uppercase tracking-widest mb-3 flex items-center gap-2">
                  <AlertTriangle size={14}/> Major Caveats
                </h4>
                <p className="text-stone-600 text-[15px] leading-relaxed font-light">{selectedSim.caveats}</p>
              </div>

              <div className="grid grid-cols-2 gap-6 border-t border-stone-200 pt-8">
                <div>
                  <h4 className="text-xs text-stone-400 font-bold uppercase tracking-widest mb-2">Redshift Range</h4>
                  <p className="text-[15px] font-semibold text-stone-800">{selectedSim.zRange}</p>
                </div>
                <div>
                  <h4 className="text-xs text-stone-400 font-bold uppercase tracking-widest mb-2">Key Papers</h4>
                  <p className="text-[15px] font-semibold text-stone-800">{selectedSim.papers}</p>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-stone-200 bg-stone-100/50 flex justify-end">
              <a 
                href={`https://${selectedSim.portal}`} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
              >
                Access Data Portal <ExternalLink size={18} />
              </a>
            </div>
            
          </div>
        </div>
      )}

    </div>
  );
}