import { useEffect, useState, useRef } from "react";
import axios from "axios";
import Plotly from "plotly.js-dist";
import "./App.css";

const API = "http://127.0.0.1:8000";

const DOMAINS = [
  { id: "electricity", label: "Electricity Grid" },
  { id: "water", label: "Water Utility" },
  { id: "network", label: "Network / IT" },
  { id: "industrial", label: "Industrial Plant" },
];

const SCENARIOS = {
  normal: {
    Air_temperature: 298.5,
    Process_temperature: 308.8,
    Rotational_speed: 1550,
    Torque: 42,
    Tool_wear: 20,
  },
  high_torque: {
    Air_temperature: 302.5,
    Process_temperature: 310.2,
    Rotational_speed: 1450,
    Torque: 68,
    Tool_wear: 120,
  },
  critical_wear: {
    Air_temperature: 304.0,
    Process_temperature: 312.0,
    Rotational_speed: 1380,
    Torque: 58,
    Tool_wear: 235,
  },
};

const DEVICES = {
  electricity: [
    { id: "E-001", name: "Transformer A1", location: "Substation North", risk: "HIGH", score: 0.92, scenario: "high_torque" },
    { id: "E-002", name: "Generator B2", location: "Substation East", risk: "MEDIUM", score: 0.55, scenario: "critical_wear" },
    { id: "E-003", name: "Motor C3", location: "Pump House 2", risk: "LOW", score: 0.12, scenario: "normal" },
    { id: "E-004", name: "Switchgear D4", location: "Substation South", risk: "LOW", score: 0.08, scenario: "normal" },
  ],
  water: [
    { id: "W-001", name: "Pump Station 1", location: "North Intake", risk: "HIGH", score: 0.88, scenario: "high_torque" },
    { id: "W-002", name: "Main Pipeline", location: "Central Distribution", risk: "MEDIUM", score: 0.48, scenario: "critical_wear" },
    { id: "W-003", name: "Treatment Unit", location: "Plant B", risk: "LOW", score: 0.15, scenario: "normal" },
    { id: "W-004", name: "Reservoir Valve", location: "South Zone", risk: "LOW", score: 0.09, scenario: "normal" },
  ],
  network: [
    { id: "N-001", name: "Core Router R1", location: "Data Center A", risk: "HIGH", score: 0.85, scenario: "high_torque" },
    { id: "N-002", name: "Edge Switch S2", location: "Branch Office", risk: "MEDIUM", score: 0.52, scenario: "critical_wear" },
    { id: "N-003", name: "Access Point A3", location: "Floor 3", risk: "LOW", score: 0.10, scenario: "normal" },
    { id: "N-004", name: "Firewall F4", location: "DMZ", risk: "LOW", score: 0.07, scenario: "normal" },
  ],
  industrial: [
    { id: "I-001", name: "CNC Machine 1", location: "Line A", risk: "HIGH", score: 0.90, scenario: "high_torque" },
    { id: "I-002", name: "Conveyor Belt 2", location: "Packaging", risk: "MEDIUM", score: 0.50, scenario: "critical_wear" },
    { id: "I-003", name: "Robotic Arm 3", location: "Assembly", risk: "LOW", score: 0.14, scenario: "normal" },
    { id: "I-004", name: "Compressor 4", location: "Utility", risk: "LOW", score: 0.06, scenario: "normal" },
  ],
};

const RISK_COLOR = {
  HIGH: "#f43f5e",
  MEDIUM: "#f59e0b",
  LOW: "#10b981",
};

function ShapChart({ shapData }) {
  const chartRef = useRef(null);

  useEffect(() => {
    if (!chartRef.current || shapData.length === 0) return;

    Plotly.newPlot(
      chartRef.current,
      [
        {
          type: "bar",
          orientation: "h",
          y: shapData.map(([k]) => k),
          x: shapData.map(([, v]) => v),
          marker: {
            color: shapData.map(([, v]) => (v >= 0 ? "#f43f5e" : "#38bdf8")),
          },
          text: shapData.map(([, v]) => v.toFixed(2)),
          textposition: "auto",
        },
      ],
      {
        height: 300,
        margin: { l: 140, r: 20, t: 10, b: 30 },
        paper_bgcolor: "rgba(0,0,0,0)",
        plot_bgcolor: "rgba(0,0,0,0)",
        font: { color: "#cbd5e1", size: 11 },
        xaxis: { gridcolor: "#1e293b", zerolinecolor: "#334155" },
        yaxis: { gridcolor: "#1e293b" },
      },
      { displayModeBar: false }
    );

    return () => {
      if (chartRef.current) Plotly.purge(chartRef.current);
    };
  }, [shapData]);

  return <div ref={chartRef} style={{ width: "100%" }} />;
}

export default function App() {
  const [domain, setDomain] = useState("electricity");
  const [selected, setSelected] = useState(DEVICES.electricity[0]);
  const [params, setParams] = useState(SCENARIOS.high_torque);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [time, setTime] = useState(new Date().toLocaleTimeString());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date().toLocaleTimeString()), 1000);
    return () => clearInterval(t);
  }, []);

  async function predict(p, dom) {
    setLoading(true);
    try {
      const res = await axios.post(`${API}/api/predict/${dom}`, p);
      setResult(res.data);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }

  useEffect(() => {
    predict(params, domain);
  }, [params, domain]);

  function switchDomain(d) {
    setDomain(d);
    const first = DEVICES[d][0];
    setSelected(first);
    setParams(SCENARIOS[first.scenario] || SCENARIOS.normal);
  }

  function selectDevice(dev) {
    setSelected(dev);
    const p = SCENARIOS[dev.scenario] || SCENARIOS.normal;
    setParams(p);
  }

  function updateParam(key, value) {
    setParams((prev) => ({ ...prev, [key]: Number(value) }));
  }

  function applyScenario(name) {
    setParams(SCENARIOS[name]);
  }

  const shapData = result
    ? Object.entries(result.shap).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
    : [];

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-dot" />
          <div>
            <h1>INFRA<span>GUARD</span> AI</h1>
            <p>Predictive Infrastructure Failure Intelligence</p>
          </div>
        </div>

        <nav className="domains">
          {DOMAINS.map((d) => (
            <button
              key={d.id}
              className={`domain-btn ${domain === d.id ? "active" : ""}`}
              onClick={() => switchDomain(d.id)}
            >
              {d.label}
            </button>
          ))}
        </nav>

        <div className="status">
          <span className="live-dot" />
          <span>LIVE · {time}</span>
        </div>
      </header>

      <main className="layout">
        <aside className="fleet">
          <h2>Monitored Assets</h2>
          <p className="muted">
            {DOMAINS.find((d) => d.id === domain)?.label} · {DEVICES[domain].length} active
          </p>
          {DEVICES[domain].map((dev) => (
            <div
              key={dev.id}
              className={`device-card ${selected.id === dev.id ? "selected" : ""}`}
              onClick={() => selectDevice(dev)}
            >
              <div className="device-top">
                <span className="device-name">{dev.name}</span>
                <span
                  className="badge"
                  style={{
                    background: RISK_COLOR[dev.risk] + "22",
                    color: RISK_COLOR[dev.risk],
                    borderColor: RISK_COLOR[dev.risk] + "55",
                  }}
                >
                  {dev.risk}
                </span>
              </div>
              <div className="muted small">
                {dev.location} · {dev.id}
              </div>
              <div className="bar-track">
                <div
                  className="bar-fill"
                  style={{
                    width: `${dev.score * 100}%`,
                    background: RISK_COLOR[dev.risk],
                  }}
                />
              </div>
            </div>
          ))}
        </aside>

        <section className="workspace">
          <div className="kpis">
            <div className="kpi">
              <span className="kpi-label">Failure Risk</span>
              <span
                className="kpi-value"
                style={{ color: result ? RISK_COLOR[result.risk_level] : "#fff" }}
              >
                {result ? (result.risk_score * 100).toFixed(1) + "%" : "—"}
              </span>
            </div>
            <div className="kpi">
              <span className="kpi-label">Risk Level</span>
              <span
                className="kpi-value"
                style={{ color: result ? RISK_COLOR[result.risk_level] : "#fff" }}
              >
                {result ? result.risk_level : "—"}
              </span>
            </div>
            <div className="kpi">
              <span className="kpi-label">Model ROC-AUC</span>
              <span className="kpi-value">0.975</span>
            </div>
            <div className="kpi">
              <span className="kpi-label">Asset</span>
              <span className="kpi-value small">{selected.name}</span>
            </div>
          </div>

          <div className="grid-2">
            <div className="card">
              <div className="card-head">
                <h3>Explainable AI · SHAP Feature Contributions</h3>
                <span className="muted small">positive → pushes toward failure</span>
              </div>
              {shapData.length > 0 && <ShapChart shapData={shapData} />}
            </div>

            <div className="card">
              <div className="card-head">
                <h3>Actionable Maintenance Intelligence</h3>
                <span className="muted small">rule-guided from SHAP</span>
              </div>
              {result && (
                <>
                  <div
                    className="risk-banner"
                    style={{ borderColor: RISK_COLOR[result.risk_level] }}
                  >
                    <div>
                      <span className="muted small">PREDICTED RISK</span>
                      <h2 style={{ color: RISK_COLOR[result.risk_level] }}>
                        {result.risk_level} · {(result.risk_score * 100).toFixed(1)}%
                      </h2>
                    </div>
                    <div
                      className="pulse-ring"
                      style={{ borderColor: RISK_COLOR[result.risk_level] }}
                    />
                  </div>
                  <p className="rec-text">{result.recommendation}</p>
                  <div className="meta-row">
                    <span>Model: XGBoost + TreeSHAP</span>
                    <span>Updated: {time}</span>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <h3>Live Sensor Simulation</h3>
              <div className="presets">
                <button onClick={() => applyScenario("normal")}>Normal</button>
                <button onClick={() => applyScenario("high_torque")}>High Torque</button>
                <button onClick={() => applyScenario("critical_wear")}>Critical Wear</button>
              </div>
            </div>

            <div className="sliders">
              {[
                { key: "Air_temperature", label: "Air Temperature (K)", min: 295, max: 306, step: 0.1 },
                { key: "Process_temperature", label: "Process Temperature (K)", min: 305, max: 314, step: 0.1 },
                { key: "Rotational_speed", label: "Rotational speed (rpm)", min: 1100, max: 1800, step: 10 },
                { key: "Torque", label: "Torque (Nm)", min: 10, max: 80, step: 1 },
                { key: "Tool_wear", label: "Tool Wear (min)", min: 0, max: 250, step: 1 },
              ].map((s) => (
                <div className="slider-row" key={s.key}>
                  <label>
                    {s.label}
                    <span>{params[s.key]}</span>
                  </label>
                  <input
                    type="range"
                    min={s.min}
                    max={s.max}
                    step={s.step}
                    value={params[s.key]}
                    onChange={(e) => updateParam(s.key, e.target.value)}
                  />
                </div>
              ))}
            </div>
          </div>

          {loading && <div className="loading-pill">Running inference…</div>}
        </section>
      </main>
    </div>
  );
}