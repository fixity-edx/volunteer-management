import React, { useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";
import { clearToken, getUser } from "../lib/auth";
import Button from "../components/Button";
import Input from "../components/Input";
import Textarea from "../components/Textarea";
import Toast from "../components/Toast";
import VolunteerCard from "../components/VolunteerCard";
import { LogOut, Plus, Search, Sparkles, BarChart3 } from "lucide-react";

function GlassBG(){
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden">
      <div className="absolute -top-32 -left-32 h-[420px] w-[420px] rounded-full bg-indigo-600/30 blur-3xl" />
      <div className="absolute top-40 -right-24 h-[360px] w-[360px] rounded-full bg-fuchsia-600/20 blur-3xl" />
      <div className="absolute -bottom-40 left-1/3 h-[480px] w-[480px] rounded-full bg-cyan-500/20 blur-3xl" />
    </div>
  )
}

function Modal({ open, title, children, onClose }){
  if(!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative w-full max-w-2xl rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-glass overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="text-lg font-semibold">{title}</div>
          <button onClick={onClose} className="text-slate-300 hover:text-white">✕</button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}

export default function Dashboard(){
  const user = getUser();
  const isAdmin = user?.role === "admin";

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const [toast, setToast] = useState(null);
  const notify = (title, message="") => {
    setToast({ title, message });
    setTimeout(() => setToast(null), 3200);
  };

  const [search, setSearch] = useState("");
  const filtered = useMemo(() => {
    if(!search.trim()) return items;
    const q = search.toLowerCase();
    return items.filter(v =>
      (v.user?.name || "").toLowerCase().includes(q) ||
      (v.user?.email || "").toLowerCase().includes(q) ||
      (v.eventName || "").toLowerCase().includes(q) ||
      (v.assignedRole || "").toLowerCase().includes(q) ||
      (v.skills || []).join(",").toLowerCase().includes(q)
    );
  }, [items, search]);

  const stats = useMemo(() => {
    const total = items.length;
    const roles = new Map();
    items.forEach(x => {
      const r = x.assignedRole || "Unassigned";
      roles.set(r, (roles.get(r)||0)+1);
    });
    return { total, roles: Array.from(roles.entries()).slice(0,3) };
  }, [items]);

  const fetchItems = async () => {
    try{
      setLoading(true);
      const res = await api.get("/volunteers");
      setItems(res.data);
    }catch(err){
      notify("Error", err?.response?.data?.message || err.message);
    }finally{
      setLoading(false);
    }
  };

  useEffect(() => { fetchItems(); }, []);

  const logout = async () => {
    try{ await api.post("/auth/logout", {}); }catch{}
    clearToken();
    window.location.href = "/login";
  };

  // volunteer registration
  const [openForm, setOpenForm] = useState(false);
  const [form, setForm] = useState({
    eventName: "",
    skills: "",
    availability: "Full Day",
    profile: "",
  });

  const register = async (e) => {
    e.preventDefault();
    try{
      await api.post("/volunteers", {
        eventName: form.eventName,
        skills: form.skills,
        availability: form.availability,
        profile: form.profile,
      });
      notify("Registered", "Volunteer registration submitted.");
      setOpenForm(false);
      setForm({ eventName:"", skills:"", availability:"Full Day", profile:"" });
      fetchItems();
    }catch(err){
      notify("Error", err?.response?.data?.message || err.message);
    }
  };

  // admin actions
  const remove = async (item) => {
    if(!confirm("Remove this volunteer?")) return;
    try{
      await api.delete(`/volunteers/${item._id}`);
      notify("Removed", "Volunteer removed.");
      fetchItems();
    }catch(err){
      notify("Error", err?.response?.data?.message || err.message);
    }
  };

  const updateRole = async (item, role) => {
    try{
      await api.put(`/volunteers/${item._id}/role`, { assignedRole: role });
      notify("Updated", "Role assigned/updated.");
      fetchItems();
    }catch(err){
      notify("Error", err?.response?.data?.message || err.message);
    }
  };

  const aiSuggest = async (item) => {
    try{
      notify("AI Running...", "Groq is recommending roles.");
      await api.post(`/volunteers/${item._id}/ai-recommend`, {});
      fetchItems();
      notify("Done", "Role recommendations updated.");
    }catch(err){
      notify("Error", err?.response?.data?.message || err.message);
    }
  };

  return (
    <div className="min-h-screen">
      <GlassBG />

      <div className="relative max-w-6xl mx-auto px-4 py-10">
        <div className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-glass p-6 md:p-8">
          <div className="flex items-start justify-between gap-4 flex-col md:flex-row">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-sm text-slate-200">
                <Sparkles size={16} />
                Volunteer Management
              </div>
              <h1 className="text-3xl md:text-4xl font-extrabold mt-3 tracking-tight">
                College Event Volunteer Portal
              </h1>
              <p className="text-slate-300 mt-2">
                Logged in as <span className="font-semibold">{user?.name}</span> ({user?.role})
              </p>
            </div>

            <div className="flex gap-2">
              {!isAdmin ? <Button onClick={() => setOpenForm(true)}><Plus size={18}/> Register</Button> : null}
              <Button variant="secondary" onClick={logout}><LogOut size={18}/> Logout</Button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2">
              <div className="relative">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name, skills, event, role..."
                  className="w-full rounded-2xl border border-white/10 bg-slate-950/40 pl-11 pr-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500/60"
                />
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3 flex items-center gap-2">
              <BarChart3 size={18} className="text-indigo-300" />
              <span className="text-sm text-slate-200">Total: {stats.total} • {stats.roles.map(([r,c])=>`${r}:${c}`).join(" • ")}</span>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-4">
          {loading ? <div className="text-slate-300">Loading…</div> : null}
          {filtered.length === 0 ? <div className="text-slate-400">No volunteers found.</div> : null}

          {filtered.map(item => (
            <VolunteerCard
              key={item._id}
              item={item}
              isAdmin={isAdmin}
              onRemove={remove}
              onUpdateRole={updateRole}
              onAISuggest={aiSuggest}
            />
          ))}
        </div>

        <div className="text-center text-xs text-slate-500 mt-10">
          RBAC: Volunteers register. Admin assigns roles with AI recommendations.
        </div>
      </div>

      {/* Register Modal */}
      <Modal open={openForm} title="Register as Volunteer" onClose={() => setOpenForm(false)}>
        <form onSubmit={register} className="grid gap-4">
          <Input label="Event Name" required value={form.eventName} onChange={(e)=>setForm(f=>({...f,eventName:e.target.value}))} placeholder="Tech Fest 2026" />
          <Input label="Skills (comma separated)" value={form.skills} onChange={(e)=>setForm(f=>({...f,skills:e.target.value}))} placeholder="Anchoring, Stage management, Photography" />
          <label className="block">
            <div className="text-sm text-slate-300 mb-1">Availability</div>
            <select
              value={form.availability}
              onChange={(e)=>setForm(f=>({...f,availability:e.target.value}))}
              className="w-full rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500/60"
            >
              <option>Full Day</option>
              <option>Morning Only</option>
              <option>Afternoon Only</option>
              <option>Evening Only</option>
            </select>
          </label>
          <Textarea label="Profile (optional)" value={form.profile} onChange={(e)=>setForm(f=>({...f,profile:e.target.value}))} placeholder="Tell about yourself briefly..." />

          <div className="flex justify-end gap-2 mt-2">
            <Button type="button" variant="secondary" onClick={()=>setOpenForm(false)}>Cancel</Button>
            <Button type="submit">Submit</Button>
          </div>
        </form>
      </Modal>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
