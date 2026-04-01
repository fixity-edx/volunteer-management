import React from "react";
import { Trash2, Sparkles, UserCheck } from "lucide-react";

function Pill({ children }){
  return <span className="px-2 py-1 rounded-full text-xs bg-white/10 border border-white/10">{children}</span>
}

export default function VolunteerCard({ item, isAdmin=false, onRemove, onUpdateRole, onAISuggest }){
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-glass p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-lg font-bold">{item.user?.name}</div>
          <div className="text-xs text-slate-400 mt-1">
            {item.user?.email} • Skills: {(item.skills||[]).join(", ") || "-"}
          </div>
        </div>
        <div className="flex gap-2 flex-wrap justify-end">
          <Pill>Event: {item.eventName}</Pill>
          <Pill>Role: {item.assignedRole || "Not Assigned"}</Pill>
        </div>
      </div>

      {item.aiSuggestedRoles?.length ? (
        <div className="mt-4 rounded-2xl border border-white/10 bg-slate-950/40 p-4">
          <div className="text-xs text-slate-400 inline-flex items-center gap-1"><Sparkles size={14}/> AI Suggested Roles</div>
          <div className="text-sm mt-2 text-slate-200">{item.aiSuggestedRoles.join(", ")}</div>
        </div>
      ) : null}

      {isAdmin ? (
        <div className="mt-4 flex flex-wrap gap-2 justify-end">
          <button onClick={() => onAISuggest?.(item)} className="px-4 py-2 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 font-semibold inline-flex items-center gap-2">
            <Sparkles size={16}/> AI Recommend
          </button>
          <button onClick={() => {
            const role = prompt("Enter role to assign (e.g., Registration Desk):", item.assignedRole || "");
            if(role) onUpdateRole?.(item, role);
          }} className="px-4 py-2 rounded-2xl bg-indigo-500 hover:bg-indigo-400 font-semibold inline-flex items-center gap-2">
            <UserCheck size={16}/> Assign/Update Role
          </button>
          <button onClick={() => onRemove?.(item)} className="px-4 py-2 rounded-2xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/30 font-semibold text-rose-100 inline-flex items-center gap-2">
            <Trash2 size={16}/> Remove
          </button>
        </div>
      ) : null}
    </div>
  );
}
