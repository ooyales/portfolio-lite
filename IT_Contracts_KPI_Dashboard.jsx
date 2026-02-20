import { useState, useEffect, useRef } from "react";

// ── Sample Data ──
const CONTRACTS = [
  { id: "FA8501-24-C-0001", portfolio: "Cloud Migration", appn: "RDT&E", type: "Services", vehicle: "Enterprise", obligated: 18500000, planned: 17000000, awardDate: "2024-11-15", plannedAward: "2024-10-01", expDate: "2026-09-30", competitive: "Y", vendor: "Booz Allen Hamilton", legacy: 0, odc: 0, sb: 0 },
  { id: "FA8501-24-C-0002", portfolio: "ERP Sustainment", appn: "O&M", type: "Services", vehicle: "Enterprise", obligated: 42000000, planned: 40000000, awardDate: "2024-10-20", plannedAward: "2024-10-15", expDate: "2025-04-30", competitive: "Y", vendor: "Accenture Federal", legacy: 1, odc: 0, sb: 0 },
  { id: "FA8501-24-C-0003", portfolio: "Cybersecurity", appn: "RDT&E", type: "Services", vehicle: "Open Market", obligated: 12800000, planned: 14000000, awardDate: "2025-01-10", plannedAward: "2024-12-01", expDate: "2027-03-31", competitive: "Y", vendor: "Raytheon", legacy: 0, odc: 0, sb: 0 },
  { id: "FA8501-24-C-0004", portfolio: "Network Ops", appn: "O&M", type: "Services", vehicle: "Enterprise", obligated: 31500000, planned: 30000000, awardDate: "2024-10-05", plannedAward: "2024-10-01", expDate: "2025-09-30", competitive: "Y", vendor: "GDIT", legacy: 1, odc: 0, sb: 0 },
  { id: "FA8501-24-C-0005", portfolio: "Data Center", appn: "O&M", type: "HW-SW", vehicle: "Enterprise", obligated: 22000000, planned: 20000000, awardDate: "2024-11-01", plannedAward: "2024-10-15", expDate: "2025-06-30", competitive: "Y", vendor: "Dell Federal", legacy: 1, odc: 1, sb: 0 },
  { id: "FA8501-24-C-0006", portfolio: "Cloud Migration", appn: "PDW", type: "HW-SW", vehicle: "Enterprise", obligated: 8900000, planned: 9500000, awardDate: "2024-12-01", plannedAward: "2024-12-01", expDate: "2026-12-31", competitive: "Y", vendor: "AWS GovCloud", legacy: 0, odc: 1, sb: 0 },
  { id: "FA8501-24-C-0007", portfolio: "ERP Sustainment", appn: "O&M", type: "Services", vehicle: "Single Award", obligated: 15200000, planned: 14000000, awardDate: "2025-02-01", plannedAward: "2024-11-15", expDate: "2025-08-31", competitive: "N", vendor: "Oracle Federal", legacy: 1, odc: 0, sb: 0 },
  { id: "FA8501-24-C-0008", portfolio: "Cybersecurity", appn: "O&M", type: "Services", vehicle: "Open Market", obligated: 9800000, planned: 10000000, awardDate: "2024-10-30", plannedAward: "2024-11-01", expDate: "2026-10-31", competitive: "Limited", vendor: "CrowdStrike Gov", legacy: 0, odc: 0, sb: 1 },
  { id: "FA8501-24-C-0009", portfolio: "End User Services", appn: "O&M", type: "Services", vehicle: "Enterprise", obligated: 19500000, planned: 19000000, awardDate: "2024-10-10", plannedAward: "2024-10-01", expDate: "2025-09-30", competitive: "Y", vendor: "Leidos", legacy: 0, odc: 0, sb: 0 },
  { id: "FA8501-24-C-0010", portfolio: "Network Ops", appn: "O&M", type: "HW-SW", vehicle: "Enterprise", obligated: 7600000, planned: 8000000, awardDate: "2024-12-15", plannedAward: "2024-12-01", expDate: "2025-12-31", competitive: "Y", vendor: "Cisco Systems", legacy: 0, odc: 1, sb: 0 },
  { id: "FA8501-24-C-0011", portfolio: "AI/ML Platform", appn: "RDT&E", type: "Services", vehicle: "Open Market", obligated: 6200000, planned: 5000000, awardDate: "2025-01-20", plannedAward: "2025-01-01", expDate: "2027-01-31", competitive: "Y", vendor: "Palantir", legacy: 0, odc: 0, sb: 0 },
  { id: "FA8501-24-C-0012", portfolio: "Data Center", appn: "O&M", type: "Services", vehicle: "Single Award", obligated: 11300000, planned: 11000000, awardDate: "2024-10-25", plannedAward: "2024-10-15", expDate: "2025-03-15", competitive: "N", vendor: "Iron Mountain Gov", legacy: 1, odc: 0, sb: 1 },
  { id: "FA8501-24-C-0013", portfolio: "Cloud Migration", appn: "RDT&E", type: "HW-SW", vehicle: "Enterprise", obligated: 4500000, planned: 5000000, awardDate: "2025-01-05", plannedAward: "2025-01-01", expDate: "2026-06-30", competitive: "Y", vendor: "Microsoft Federal", legacy: 0, odc: 1, sb: 0 },
  { id: "FA8501-24-C-0014", portfolio: "ERP Sustainment", appn: "O&M", type: "HW-SW", vehicle: "Enterprise", obligated: 3800000, planned: 4000000, awardDate: "2024-11-20", plannedAward: "2024-11-15", expDate: "2025-11-30", competitive: "Y", vendor: "SAP NS2", legacy: 1, odc: 1, sb: 0 },
  { id: "FA8501-24-C-0015", portfolio: "End User Services", appn: "PDW", type: "HW-SW", vehicle: "Enterprise", obligated: 5600000, planned: 6000000, awardDate: "2024-12-10", plannedAward: "2024-12-01", expDate: "2026-03-31", competitive: "Y", vendor: "HP Federal", legacy: 0, odc: 1, sb: 1 },
];

const TOTAL_IT_SPEND = 285000000;
const FY_PROGRESS = 0.375; // ~4.5 months into FY25 (Oct-Feb)
const TARGETS = { omTarget: 0.70, vendorThreshold: 0.20, portfolioThreshold: 0.25, overrunThreshold: 0.10, expiringMonths: 12, rdteTarget: 0.20 };

// ── Calculation Engine ──
function computeAll(contracts) {
  const totalObl = contracts.reduce((s, c) => s + c.obligated, 0);
  const totalPlan = contracts.reduce((s, c) => s + c.planned, 0);
  const variance = totalObl - totalPlan;
  const variancePct = totalPlan ? variance / totalPlan : 0;
  const contractsPctIT = totalObl / TOTAL_IT_SPEND;

  // Portfolio grouping
  const byPortfolio = {};
  contracts.forEach(c => {
    if (!byPortfolio[c.portfolio]) byPortfolio[c.portfolio] = { obligated: 0, planned: 0, count: 0, legacy: 0 };
    byPortfolio[c.portfolio].obligated += c.obligated;
    byPortfolio[c.portfolio].planned += c.planned;
    byPortfolio[c.portfolio].count++;
    if (c.legacy) byPortfolio[c.portfolio].legacy++;
  });
  const sortedPortfolios = Object.entries(byPortfolio).sort((a, b) => b[1].obligated - a[1].obligated);
  const top5Sum = sortedPortfolios.slice(0, 5).reduce((s, [, v]) => s + v.obligated, 0);
  const top5Pct = totalObl ? top5Sum / totalObl : 0;

  // Appropriation
  const byAppn = {};
  contracts.forEach(c => {
    if (!byAppn[c.appn]) byAppn[c.appn] = { obligated: 0, planned: 0 };
    byAppn[c.appn].obligated += c.obligated;
    byAppn[c.appn].planned += c.planned;
  });
  const omPct = totalObl ? (byAppn["O&M"]?.obligated || 0) / totalObl : 0;
  const rdtePct = totalObl ? (byAppn["RDT&E"]?.obligated || 0) / totalObl : 0;
  const pdwPct = totalObl ? (byAppn["PDW"]?.obligated || 0) / totalObl : 0;
  const omVsTarget = omPct - TARGETS.omTarget;

  // Contract mix
  const serviceObl = contracts.filter(c => c.odc === 0).reduce((s, c) => s + c.obligated, 0);
  const servicesPct = totalObl ? serviceObl / totalObl : 0;
  const entObl = contracts.filter(c => c.vehicle === "Enterprise").reduce((s, c) => s + c.obligated, 0);
  const entPct = totalObl ? entObl / totalObl : 0;
  const avgValue = contracts.length ? totalObl / contracts.length : 0;
  const sbObl = contracts.filter(c => c.sb).reduce((s, c) => s + c.obligated, 0);
  const sbPct = totalObl ? sbObl / totalObl : 0;

  // Performance
  const withinBudget = contracts.filter(c => c.obligated <= c.planned).length;
  const withinBudgetPct = contracts.length ? withinBudget / contracts.length : 0;
  const oblRate = totalPlan ? totalObl / totalPlan : 0;
  const overruns = contracts.filter(c => c.planned > 0 && (c.obligated - c.planned) / c.planned > TARGETS.overrunThreshold).length;

  // Execution by appn
  const omExec = byAppn["O&M"]?.planned ? byAppn["O&M"].obligated / byAppn["O&M"].planned : 0;
  const rdteExec = byAppn["RDT&E"]?.planned ? byAppn["RDT&E"].obligated / byAppn["RDT&E"].planned : 0;
  const pdwExec = byAppn["PDW"]?.planned ? byAppn["PDW"].obligated / byAppn["PDW"].planned : 0;
  const lapseRisk = (omExec < FY_PROGRESS - 0.10 || rdteExec < FY_PROGRESS - 0.15) ? "AT RISK" : "ON TRACK";

  // On-time
  const withDates = contracts.filter(c => c.awardDate && c.plannedAward);
  const onTime = withDates.filter(c => c.awardDate <= c.plannedAward).length;
  const onTimePct = withDates.length ? onTime / withDates.length : 0;
  const avgCycle = withDates.length ? withDates.reduce((s, c) => {
    const d1 = new Date(c.plannedAward), d2 = new Date(c.awardDate);
    return s + Math.abs((d2 - d1) / 86400000);
  }, 0) / withDates.length : 0;

  // Risk - vendor concentration
  const byVendor = {};
  contracts.forEach(c => {
    if (!byVendor[c.vendor]) byVendor[c.vendor] = 0;
    byVendor[c.vendor] += c.obligated;
  });
  const sortedVendors = Object.entries(byVendor).sort((a, b) => b[1] - a[1]);
  const topVendorPct = totalObl && sortedVendors.length ? sortedVendors[0][1] / totalObl : 0;
  const vendorFlag = topVendorPct > TARGETS.vendorThreshold ? "ALERT" : "OK";

  // Non-competitive
  const nonCompObl = contracts.filter(c => c.competitive === "N" || c.competitive === "Limited").reduce((s, c) => s + c.obligated, 0);
  const nonCompPct = totalObl ? nonCompObl / totalObl : 0;

  // Expiring
  const now = new Date();
  const expCutoff = new Date(now);
  expCutoff.setMonth(expCutoff.getMonth() + TARGETS.expiringMonths);
  const expiringObl = contracts.filter(c => new Date(c.expDate) <= expCutoff).reduce((s, c) => s + c.obligated, 0);
  const expiringPct = totalObl ? expiringObl / totalObl : 0;

  // Legacy
  const legacyObl = contracts.filter(c => c.legacy).reduce((s, c) => s + c.obligated, 0);
  const legacyPct = totalObl ? legacyObl / totalObl : 0;
  const omLegacyObl = contracts.filter(c => c.appn === "O&M" && c.legacy).reduce((s, c) => s + c.obligated, 0);
  const omLegacyPct = totalObl ? omLegacyObl / totalObl : 0;

  // Portfolio concentration
  const maxPortPct = sortedPortfolios.length ? sortedPortfolios[0][1].obligated / totalObl : 0;
  const portfolioFlag = maxPortPct > TARGETS.portfolioThreshold ? "ALERT" : "OK";

  return {
    totalObl, totalPlan, variance, variancePct, contractsPctIT, top5Pct,
    omPct, rdtePct, pdwPct, omVsTarget,
    servicesPct, entPct, avgValue, sbPct,
    withinBudgetPct, oblRate, overruns,
    omExec, rdteExec, pdwExec, lapseRisk,
    onTimePct, avgCycle,
    nonCompPct, topVendorPct, vendorFlag, expiringPct,
    legacyPct, omLegacyPct, maxPortPct, portfolioFlag,
    sortedPortfolios, sortedVendors, byAppn, byVendor,
    topVendorName: sortedVendors.length ? sortedVendors[0][0] : "N/A",
  };
}

// ── Formatters ──
const fmtM = (v) => `$${(v / 1e6).toFixed(1)}M`;
const fmtK = (v) => `$${(v / 1e3).toFixed(0)}K`;
const fmtPct = (v) => `${(v * 100).toFixed(1)}%`;
const fmtPctSign = (v) => `${v >= 0 ? "+" : ""}${(v * 100).toFixed(1)}%`;
const fmtDays = (v) => `${v.toFixed(0)} days`;
const fmtNum = (v) => v.toLocaleString();

// ── Status logic ──
function statusColor(value, type) {
  if (type === "higher-better") return value >= 0.90 ? "#0d9448" : value >= 0.75 ? "#c08800" : "#c0392b";
  if (type === "lower-better") return value < 0.15 ? "#0d9448" : value <= 0.25 ? "#c08800" : "#c0392b";
  if (type === "variance") { const abs = Math.abs(value); return abs <= 0.05 ? "#0d9448" : abs <= 0.10 ? "#c08800" : "#c0392b"; }
  if (type === "flag") return value === "OK" || value === "ON TRACK" || value === "WITHIN TARGET" ? "#0d9448" : "#c0392b";
  return "#2563eb";
}

// ── Micro bar chart ──
function MicroBar({ data, maxVal, color = "#3b82f6", height = 6 }) {
  const max = maxVal || Math.max(...data.map(d => d.value));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 3, width: "100%" }}>
      {data.slice(0, 5).map((d, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ fontSize: 9, color: "#7a8a9e", width: 80, textAlign: "right", flexShrink: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{d.label}</span>
          <div style={{ flex: 1, background: "#1a2332", borderRadius: 2, height, overflow: "hidden" }}>
            <div style={{ width: `${max ? (d.value / max) * 100 : 0}%`, height: "100%", background: color, borderRadius: 2, transition: "width 0.8s ease" }} />
          </div>
          <span style={{ fontSize: 9, color: "#94a3b8", width: 50, textAlign: "right", flexShrink: 0 }}>{fmtM(d.value)}</span>
        </div>
      ))}
    </div>
  );
}

// ── Donut ──
function MiniDonut({ segments, size = 56 }) {
  const total = segments.reduce((s, seg) => s + seg.value, 0);
  let cum = 0;
  const r = size / 2 - 4, cx = size / 2, cy = size / 2;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {segments.map((seg, i) => {
        const startAngle = (cum / total) * 2 * Math.PI - Math.PI / 2;
        cum += seg.value;
        const endAngle = (cum / total) * 2 * Math.PI - Math.PI / 2;
        const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
        const x1 = cx + r * Math.cos(startAngle), y1 = cy + r * Math.sin(startAngle);
        const x2 = cx + r * Math.cos(endAngle), y2 = cy + r * Math.sin(endAngle);
        const ir = r * 0.55;
        const x3 = cx + ir * Math.cos(endAngle), y3 = cy + ir * Math.sin(endAngle);
        const x4 = cx + ir * Math.cos(startAngle), y4 = cy + ir * Math.sin(startAngle);
        return <path key={i} d={`M${x1},${y1} A${r},${r} 0 ${largeArc} 1 ${x2},${y2} L${x3},${y3} A${ir},${ir} 0 ${largeArc} 0 ${x4},${y4} Z`} fill={seg.color} opacity={0.9} />;
      })}
    </svg>
  );
}

// ── Tile Component ──
function KPITile({ row, col, title, primary, primaryColor, subKPIs, onDrill, data }) {
  const [hovered, setHovered] = useState(false);
  const rowColors = { Cost: "#3b82f6", Performance: "#0d9448", Risk: "#c0392b" };
  const accent = rowColors[row] || "#3b82f6";

  return (
    <div
      onClick={() => onDrill({ row, col, title, primary, subKPIs, data })}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: "relative", cursor: "pointer",
        background: hovered ? "rgba(30,58,90,0.95)" : "rgba(20,40,65,0.85)",
        border: `1px solid ${hovered ? accent : "rgba(100,140,180,0.2)"}`,
        borderRadius: 10, padding: "16px 18px 14px",
        transition: "all 0.25s ease",
        transform: hovered ? "translateY(-2px)" : "none",
        boxShadow: hovered ? `0 8px 24px rgba(0,0,0,0.4), 0 0 0 1px ${accent}40` : "0 2px 8px rgba(0,0,0,0.2)",
        display: "flex", flexDirection: "column", gap: 8, minHeight: 180,
        overflow: "hidden"
      }}
    >
      {/* Row indicator stripe */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${accent}, transparent)` }} />

      {/* Title */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5, color: "#7a8a9e" }}>{title}</span>
        <span style={{ fontSize: 8, color: accent, opacity: hovered ? 1 : 0, transition: "opacity 0.2s" }}>DRILL ▸</span>
      </div>

      {/* Primary KPI */}
      <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
        <span style={{ fontSize: 28, fontWeight: 800, color: primaryColor || "#e2e8f0", letterSpacing: -0.5, lineHeight: 1 }}>{primary.value}</span>
        {primary.badge && (
          <span style={{
            fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 4,
            background: `${primary.badgeColor || accent}18`, color: primary.badgeColor || accent,
          }}>{primary.badge}</span>
        )}
      </div>
      {primary.label && <span style={{ fontSize: 10, color: "#7a8a9e", marginTop: -4 }}>{primary.label}</span>}

      {/* Sub-KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px 12px", marginTop: "auto" }}>
        {subKPIs.map((kpi, i) => (
          <div key={i} style={{ display: "flex", flexDirection: "column", gap: 1 }}>
            <span style={{ fontSize: 9, color: "#5a6a7e", textTransform: "uppercase", letterSpacing: 0.5 }}>{kpi.label}</span>
            <span style={{ fontSize: 14, fontWeight: 700, color: kpi.color || "#cbd5e1" }}>{kpi.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Drill-Through Detail Panel ──
function DrillThrough({ tile, metrics, onClose }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => { requestAnimationFrame(() => setVisible(true)); }, []);

  const handleClose = () => { setVisible(false); setTimeout(onClose, 250); };

  const rowColors = { Cost: "#3b82f6", Performance: "#0d9448", Risk: "#c0392b" };
  const accent = rowColors[tile.row] || "#3b82f6";

  // Build detail content based on tile
  let detailTable = null;
  let chartContent = null;

  if (tile.col === "Portfolio") {
    const portfolioData = metrics.sortedPortfolios;
    detailTable = (
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
        <thead>
          <tr>{["Portfolio", "Obligated", "Planned", "Variance", "% of Total", "Contracts"].map(h => (
            <th key={h} style={{ textAlign: "left", padding: "8px 10px", borderBottom: "1px solid #2a3a4e", color: "#7a8a9e", fontWeight: 600, fontSize: 10, textTransform: "uppercase", letterSpacing: 0.5 }}>{h}</th>
          ))}</tr>
        </thead>
        <tbody>
          {portfolioData.map(([name, d], i) => (
            <tr key={name} style={{ background: i % 2 === 0 ? "transparent" : "rgba(255,255,255,0.02)" }}>
              <td style={{ padding: "7px 10px", color: "#e2e8f0", fontWeight: 500 }}>{name}</td>
              <td style={{ padding: "7px 10px", color: "#94a3b8" }}>{fmtM(d.obligated)}</td>
              <td style={{ padding: "7px 10px", color: "#94a3b8" }}>{fmtM(d.planned)}</td>
              <td style={{ padding: "7px 10px", color: d.obligated > d.planned ? "#ef4444" : "#22c55e" }}>{fmtM(d.obligated - d.planned)}</td>
              <td style={{ padding: "7px 10px", color: "#94a3b8" }}>{fmtPct(d.obligated / metrics.totalObl)}</td>
              <td style={{ padding: "7px 10px", color: "#94a3b8" }}>{d.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
    const maxObl = portfolioData.length ? portfolioData[0][1].obligated : 1;
    chartContent = <MicroBar data={portfolioData.map(([l, v]) => ({ label: l, value: v.obligated }))} maxVal={maxObl} color={accent} height={10} />;
  } else if (tile.col === "Color of Money") {
    const appnData = Object.entries(metrics.byAppn).sort((a, b) => b[1].obligated - a[1].obligated);
    detailTable = (
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
        <thead>
          <tr>{["Appropriation", "Obligated", "Planned", "Execution %", "% of Total"].map(h => (
            <th key={h} style={{ textAlign: "left", padding: "8px 10px", borderBottom: "1px solid #2a3a4e", color: "#7a8a9e", fontWeight: 600, fontSize: 10, textTransform: "uppercase", letterSpacing: 0.5 }}>{h}</th>
          ))}</tr>
        </thead>
        <tbody>
          {appnData.map(([name, d], i) => (
            <tr key={name} style={{ background: i % 2 === 0 ? "transparent" : "rgba(255,255,255,0.02)" }}>
              <td style={{ padding: "7px 10px", color: "#e2e8f0", fontWeight: 500 }}>{name}</td>
              <td style={{ padding: "7px 10px", color: "#94a3b8" }}>{fmtM(d.obligated)}</td>
              <td style={{ padding: "7px 10px", color: "#94a3b8" }}>{fmtM(d.planned)}</td>
              <td style={{ padding: "7px 10px", color: statusColor(d.planned ? d.obligated / d.planned : 0, "higher-better") }}>{fmtPct(d.planned ? d.obligated / d.planned : 0)}</td>
              <td style={{ padding: "7px 10px", color: "#94a3b8" }}>{fmtPct(d.obligated / metrics.totalObl)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
    const colors = { "O&M": "#ef4444", "RDT&E": "#3b82f6", "PDW": "#22c55e", "WCF": "#f59e0b" };
    chartContent = (
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <MiniDonut size={80} segments={appnData.map(([name, d]) => ({ value: d.obligated, color: colors[name] || "#666" }))} />
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {appnData.map(([name, d]) => (
            <div key={name} style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 10, height: 10, borderRadius: 2, background: colors[name] || "#666" }} />
              <span style={{ fontSize: 11, color: "#94a3b8" }}>{name}: {fmtPct(d.obligated / metrics.totalObl)}</span>
            </div>
          ))}
        </div>
      </div>
    );
  } else {
    const vendorData = metrics.sortedVendors;
    detailTable = (
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
        <thead>
          <tr>{["Vendor", "Obligated", "% of Total", "Concentration"].map(h => (
            <th key={h} style={{ textAlign: "left", padding: "8px 10px", borderBottom: "1px solid #2a3a4e", color: "#7a8a9e", fontWeight: 600, fontSize: 10, textTransform: "uppercase", letterSpacing: 0.5 }}>{h}</th>
          ))}</tr>
        </thead>
        <tbody>
          {vendorData.map(([name, val], i) => {
            const pct = val / metrics.totalObl;
            return (
              <tr key={name} style={{ background: i % 2 === 0 ? "transparent" : "rgba(255,255,255,0.02)" }}>
                <td style={{ padding: "7px 10px", color: "#e2e8f0", fontWeight: 500 }}>{name}</td>
                <td style={{ padding: "7px 10px", color: "#94a3b8" }}>{fmtM(val)}</td>
                <td style={{ padding: "7px 10px", color: "#94a3b8" }}>{fmtPct(pct)}</td>
                <td style={{ padding: "7px 10px" }}>
                  <span style={{ fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 3, background: pct > TARGETS.vendorThreshold ? "#c0392b20" : "#0d944820", color: pct > TARGETS.vendorThreshold ? "#ef4444" : "#22c55e" }}>
                    {pct > TARGETS.vendorThreshold ? "HIGH" : "OK"}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    );
    const maxV = vendorData.length ? vendorData[0][1] : 1;
    chartContent = <MicroBar data={vendorData.slice(0, 8).map(([l, v]) => ({ label: l, value: v }))} maxVal={maxV} color={accent} height={10} />;
  }

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 1000,
      background: visible ? "rgba(0,0,0,0.6)" : "rgba(0,0,0,0)",
      backdropFilter: visible ? "blur(4px)" : "none",
      transition: "all 0.25s ease",
      display: "flex", justifyContent: "center", alignItems: "center",
    }} onClick={handleClose}>
      <div onClick={e => e.stopPropagation()} style={{
        width: "90%", maxWidth: 800, maxHeight: "85vh", overflowY: "auto",
        background: "linear-gradient(135deg, #0f1923 0%, #162232 100%)",
        border: `1px solid ${accent}40`, borderRadius: 14,
        padding: "28px 32px",
        transform: visible ? "translateY(0) scale(1)" : "translateY(20px) scale(0.97)",
        opacity: visible ? 1 : 0, transition: "all 0.3s ease",
        boxShadow: `0 20px 60px rgba(0,0,0,0.5), 0 0 0 1px ${accent}20`,
      }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div>
            <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5, color: accent, marginBottom: 4 }}>
              {tile.row} — {tile.col} Detail
            </div>
            <h2 style={{ fontSize: 20, fontWeight: 800, color: "#e2e8f0", margin: 0 }}>{tile.title}</h2>
          </div>
          <button onClick={handleClose} style={{
            background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 8, padding: "6px 14px", color: "#94a3b8", cursor: "pointer",
            fontSize: 12, fontWeight: 600, display: "flex", alignItems: "center", gap: 6,
          }}>
            ← Back
          </button>
        </div>

        {/* Summary cards */}
        <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap" }}>
          <div style={{ background: "rgba(255,255,255,0.04)", borderRadius: 8, padding: "10px 16px", flex: "1 1 120px" }}>
            <div style={{ fontSize: 9, color: "#5a6a7e", textTransform: "uppercase", marginBottom: 2 }}>Primary</div>
            <div style={{ fontSize: 20, fontWeight: 800, color: "#e2e8f0" }}>{tile.primary.value}</div>
          </div>
          {tile.subKPIs.slice(0, 3).map((kpi, i) => (
            <div key={i} style={{ background: "rgba(255,255,255,0.04)", borderRadius: 8, padding: "10px 16px", flex: "1 1 120px" }}>
              <div style={{ fontSize: 9, color: "#5a6a7e", textTransform: "uppercase", marginBottom: 2 }}>{kpi.label}</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: kpi.color || "#cbd5e1" }}>{kpi.value}</div>
            </div>
          ))}
        </div>

        {/* Chart */}
        {chartContent && (
          <div style={{ background: "rgba(255,255,255,0.03)", borderRadius: 10, padding: 16, marginBottom: 20 }}>
            <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, color: "#5a6a7e", marginBottom: 12 }}>Distribution</div>
            {chartContent}
          </div>
        )}

        {/* Detail table */}
        <div style={{ background: "rgba(255,255,255,0.03)", borderRadius: 10, padding: 16, overflowX: "auto" }}>
          <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, color: "#5a6a7e", marginBottom: 12 }}>Detail Breakdown</div>
          {detailTable}
        </div>

        {/* FY note */}
        <div style={{ marginTop: 16, fontSize: 10, color: "#4a5568", textAlign: "center" }}>
          FY25 Data • {fmtPct(FY_PROGRESS)} through fiscal year • Source: Contract Ledger (SharePoint)
        </div>
      </div>
    </div>
  );
}

// ── Main Dashboard ──
export default function ITContractsKPIDashboard() {
  const [drillTile, setDrillTile] = useState(null);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => { setTimeout(() => setLoaded(true), 100); }, []);

  const m = computeAll(CONTRACTS);

  const tiles = [
    // Row 1: Cost
    {
      row: "Cost", col: "Portfolio", title: "Cost — Portfolio",
      primary: { value: fmtM(m.totalObl), badge: fmtPctSign(m.variancePct) + " vs Plan", badgeColor: statusColor(m.variancePct, "variance"), label: "Total IT Contract Obligations" },
      subKPIs: [
        { label: "Contracts % of IT", value: fmtPct(m.contractsPctIT), color: "#94a3b8" },
        { label: "Top 5 Portfolios", value: fmtPct(m.top5Pct), color: statusColor(m.top5Pct, "lower-better") },
        { label: "Variance", value: fmtM(m.variance), color: statusColor(m.variancePct, "variance") },
      ]
    },
    {
      row: "Cost", col: "Color of Money", title: "Cost — Color of Money",
      primary: { value: fmtPct(m.omPct), badge: m.omVsTarget > 0 ? "Above Target" : "Within Target", badgeColor: m.omVsTarget > 0 ? "#c0392b" : "#0d9448", label: "O&M % of Total IT Contracts" },
      primaryColor: statusColor(m.omPct > TARGETS.omTarget ? 0.5 : 0.9, "higher-better"),
      subKPIs: [
        { label: "RDT&E %", value: fmtPct(m.rdtePct), color: "#3b82f6" },
        { label: "PDW/Proc %", value: fmtPct(m.pdwPct), color: "#22c55e" },
        { label: "O&M vs Target", value: fmtPctSign(m.omVsTarget), color: statusColor(m.omVsTarget > 0 ? 0.3 : 0.9, "higher-better") },
      ]
    },
    {
      row: "Cost", col: "Contract Mix", title: "Cost — Contract Mix",
      primary: { value: fmtPct(m.servicesPct), label: "Services % of Total (vs HW/SW)" },
      subKPIs: [
        { label: "Enterprise Vehicle", value: fmtPct(m.entPct), color: "#3b82f6" },
        { label: "Avg Contract Value", value: fmtK(m.avgValue), color: "#94a3b8" },
        { label: "Small Business %", value: fmtPct(m.sbPct), color: "#22c55e" },
      ]
    },
    // Row 2: Performance
    {
      row: "Performance", col: "Portfolio", title: "Perf — Portfolio",
      primary: { value: fmtPct(m.withinBudgetPct), badge: `${m.overruns} overruns`, badgeColor: m.overruns > 0 ? "#c08800" : "#0d9448", label: "% Contract $ Within Budget" },
      primaryColor: statusColor(m.withinBudgetPct, "higher-better"),
      subKPIs: [
        { label: "No Shortfalls", value: fmtPct(m.withinBudgetPct), color: statusColor(m.withinBudgetPct, "higher-better") },
        { label: "Obligation Rate", value: fmtPct(m.oblRate), color: statusColor(m.oblRate, "higher-better") },
        { label: ">10% Overrun", value: `${m.overruns} contracts`, color: m.overruns > 2 ? "#ef4444" : "#22c55e" },
      ]
    },
    {
      row: "Performance", col: "Color of Money", title: "Perf — Color of Money",
      primary: { value: fmtPct(m.omExec), badge: m.lapseRisk, badgeColor: statusColor(m.lapseRisk, "flag"), label: "O&M Planned Obligations Executed" },
      primaryColor: statusColor(m.omExec, "higher-better"),
      subKPIs: [
        { label: "RDT&E Exec", value: fmtPct(m.rdteExec), color: statusColor(m.rdteExec, "higher-better") },
        { label: "PDW Exec", value: fmtPct(m.pdwExec), color: statusColor(m.pdwExec, "higher-better") },
        { label: "Lapse Risk", value: m.lapseRisk, color: statusColor(m.lapseRisk, "flag") },
      ]
    },
    {
      row: "Performance", col: "Contract Mix", title: "Perf — Contract Mix",
      primary: { value: fmtPct(m.onTimePct), label: "% Contract Actions Awarded On-Time" },
      primaryColor: statusColor(m.onTimePct, "higher-better"),
      subKPIs: [
        { label: "Avg Cycle Time", value: fmtDays(m.avgCycle), color: "#94a3b8" },
        { label: "Bridge/Urgent", value: "Data Pending", color: "#5a6a7e" },
        { label: "Options On-Sched", value: "Data Pending", color: "#5a6a7e" },
      ]
    },
    // Row 3: Risk
    {
      row: "Risk", col: "Portfolio", title: "Risk — Portfolio",
      primary: { value: fmtPct(m.top5Pct), badge: m.portfolioFlag, badgeColor: statusColor(m.portfolioFlag, "flag"), label: "% IT $ in Top 5 Portfolios" },
      primaryColor: statusColor(m.top5Pct, "lower-better"),
      subKPIs: [
        { label: "Legacy/Sustain", value: fmtPct(m.legacyPct), color: m.legacyPct > 0.40 ? "#ef4444" : "#c08800" },
        { label: "Max Portfolio", value: fmtPct(m.maxPortPct), color: statusColor(1 - m.maxPortPct, "higher-better") },
        { label: "Concentration", value: m.portfolioFlag, color: statusColor(m.portfolioFlag, "flag") },
      ]
    },
    {
      row: "Risk", col: "Color of Money", title: "Risk — Color of Money",
      primary: { value: fmtPct(m.omLegacyPct), label: "O&M Legacy $ as % of Total" },
      primaryColor: statusColor(1 - m.omLegacyPct, "higher-better"),
      subKPIs: [
        { label: "O&M Trend", value: "3yr Data Pending", color: "#5a6a7e" },
        { label: "O&M vs Threshold", value: m.omPct > TARGETS.omTarget ? "ABOVE" : "WITHIN", color: statusColor(m.omPct > TARGETS.omTarget ? "ALERT" : "OK", "flag") },
        { label: "RDT&E at Risk", value: m.rdteExec < FY_PROGRESS - 0.10 ? "YES" : "NO", color: statusColor(m.rdteExec >= FY_PROGRESS - 0.10 ? "OK" : "ALERT", "flag") },
      ]
    },
    {
      row: "Risk", col: "Contract Mix", title: "Risk — Contract Mix",
      primary: { value: fmtPct(m.nonCompPct), badge: m.vendorFlag, badgeColor: statusColor(m.vendorFlag, "flag"), label: "% IT $ Non-Competitive/Limited" },
      primaryColor: statusColor(1 - m.nonCompPct, "higher-better"),
      subKPIs: [
        { label: "Top Vendor", value: fmtPct(m.topVendorPct), color: statusColor(1 - m.topVendorPct, "higher-better") },
        { label: "Expiring (<12mo)", value: fmtPct(m.expiringPct), color: m.expiringPct > 0.30 ? "#ef4444" : "#c08800" },
        { label: "Vendor Risk", value: m.vendorFlag, color: statusColor(m.vendorFlag, "flag") },
      ]
    },
  ];

  const rowLabels = ["Cost", "Performance", "Risk"];
  const colLabels = ["Portfolio", "Color of Money", "Contract Mix"];

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(160deg, #0a1018 0%, #0f1923 30%, #141f2e 60%, #0f1923 100%)",
      color: "#e2e8f0",
      fontFamily: "'IBM Plex Sans', 'SF Pro Display', -apple-system, sans-serif",
      padding: "24px 28px",
    }}>
      {/* Google Font import */}
      <style>{`@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500;600&display=swap');`}</style>

      {/* Header */}
      <div style={{
        display: "flex", justifyContent: "space-between", alignItems: "flex-end",
        marginBottom: 24, paddingBottom: 16,
        borderBottom: "1px solid rgba(100,140,180,0.15)",
        opacity: loaded ? 1 : 0, transform: loaded ? "none" : "translateY(-10px)",
        transition: "all 0.6s ease",
      }}>
        <div>
          <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 2, color: "#4a6a8a", marginBottom: 4 }}>
            Agency IT Leadership Dashboard
          </div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800, color: "#e2e8f0", letterSpacing: -0.3 }}>
            IT Contracts — 3×3 KPI Overview
          </h1>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{
            background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.2)",
            borderRadius: 6, padding: "6px 14px",
          }}>
            <span style={{ fontSize: 10, color: "#5a7a9e" }}>FY </span>
            <span style={{ fontSize: 13, fontWeight: 700, color: "#3b82f6" }}>2025</span>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 10, color: "#4a5a6e" }}>FY Progress</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#94a3b8" }}>{fmtPct(FY_PROGRESS)}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 10, color: "#4a5a6e" }}>Total IT Budget</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#94a3b8" }}>{fmtM(TOTAL_IT_SPEND)}</div>
          </div>
        </div>
      </div>

      {/* Column headers */}
      <div style={{ display: "grid", gridTemplateColumns: "80px 1fr 1fr 1fr", gap: 12, marginBottom: 8 }}>
        <div />
        {colLabels.map(c => (
          <div key={c} style={{ textAlign: "center", fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5, color: "#4a6a8a" }}>{c}</div>
        ))}
      </div>

      {/* 3x3 Grid */}
      {rowLabels.map((row, ri) => (
        <div key={row} style={{
          display: "grid", gridTemplateColumns: "80px 1fr 1fr 1fr", gap: 12, marginBottom: 12,
          opacity: loaded ? 1 : 0, transform: loaded ? "none" : "translateY(20px)",
          transition: `all 0.6s ease ${0.15 + ri * 0.12}s`,
        }}>
          {/* Row label */}
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "center",
            writingMode: "vertical-rl", textOrientation: "mixed", transform: "rotate(180deg)",
            fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 2,
            color: { Cost: "#3b82f6", Performance: "#0d9448", Risk: "#c0392b" }[row],
          }}>{row}</div>

          {/* Tiles */}
          {colLabels.map((col, ci) => {
            const tileIdx = ri * 3 + ci;
            const t = tiles[tileIdx];
            return <KPITile key={`${row}-${col}`} {...t} onDrill={setDrillTile} data={m} />;
          })}
        </div>
      ))}

      {/* Legend */}
      <div style={{
        display: "flex", justifyContent: "center", gap: 24, marginTop: 16, paddingTop: 16,
        borderTop: "1px solid rgba(100,140,180,0.1)",
        opacity: loaded ? 1 : 0, transition: "opacity 0.6s ease 0.8s",
      }}>
        {[
          { color: "#0d9448", label: "On Target" },
          { color: "#c08800", label: "Caution" },
          { color: "#c0392b", label: "Alert" },
          { color: "#5a6a7e", label: "Data Pending" },
        ].map(item => (
          <div key={item.label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: item.color }} />
            <span style={{ fontSize: 10, color: "#5a6a7e" }}>{item.label}</span>
          </div>
        ))}
        <span style={{ fontSize: 10, color: "#3a4a5e", marginLeft: 12 }}>Click any tile to drill through</span>
      </div>

      {/* Footer */}
      <div style={{ textAlign: "center", marginTop: 12, fontSize: 9, color: "#2a3a4a" }}>
        FOUO — For Official Use Only • Sample Data • IT Contracts 3×3 KPI Dashboard v1.0
      </div>

      {/* Drill-through overlay */}
      {drillTile && <DrillThrough tile={drillTile} metrics={m} onClose={() => setDrillTile(null)} />}
    </div>
  );
}
