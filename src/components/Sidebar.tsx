"use client";

import type { Space } from "@/types";

type Props = { space: Space; onChange: (space: Space) => void; personalCount: number; teamCount: number };

export default function Sidebar({ space, onChange, personalCount, teamCount }: Props) {
  return (
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark">✳</span><span>plan<span className="brand-light">wise</span></span></div>
      <p className="nav-caption">WORKSPACE</p>
      <button className={`nav-item ${space === "personal" ? "active" : ""}`} onClick={() => onChange("personal")}>
        <span className="nav-icon">◉</span><span>Personal</span><span className="nav-count">{personalCount}</span>
      </button>
      <button className={`nav-item ${space === "team" ? "active" : ""}`} onClick={() => onChange("team")}>
        <span className="nav-icon">♧</span><span>Team space</span><span className="nav-count">{teamCount}</span>
      </button>
      <div className="sidebar-bottom">
        <div className="help-card"><span className="help-icon">✦</span><strong>Make room for great work.</strong><p>Keep your priorities clear and your team moving.</p></div>
        <div className="profile"><div className="avatar">Y</div><div><strong>Your workspace</strong><small>Free plan</small></div><span className="profile-dots">•••</span></div>
      </div>
    </aside>
  );
}
