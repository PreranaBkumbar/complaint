import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  Share2, 
  FileText, 
  Sparkles, 
  MapPin, 
  Clock, 
  Droplets, 
  Phone, 
  Mail, 
  CheckCircle2, 
  ArrowRight,
  Maximize2,
  AlertTriangle
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { cn } from '../lib/utils';
import { useEffect, useState } from 'react';
import { issueService } from '../services/issueService';
import { Issue } from '../types';
import { useApp } from '../App';

export default function ComplaintDetailPage() {
  const { id } = useParams();
  const { role } = useApp();
  const navigate = useNavigate();
  const [issue, setIssue] = useState<Issue | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (id) {
      issueService.getIssue(id).then(data => {
        setIssue(data);
        setLoading(false);
      });
    }
  }, [id]);

  const handleUpdateStatus = async (newStatus: Issue['status']) => {
    if (!issue || !id) return;
    setUpdating(true);
    try {
      await issueService.updateIssue(id, { status: newStatus });
      setIssue({ ...issue, status: newStatus });
    } catch (error) {
      console.error('Failed to update status:', error);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!issue) {
    return (
      <div className="min-h-screen flex items-center justify-center text-on-surface-variant font-bold">
        Issue not found.
      </div>
    );
  }

  const timeline = [
    { status: 'Submitted', time: issue.timestamp, desc: `Complaint registered by ${issue.authorName}.`, completed: true },
    { status: 'Verified', time: 'AI Triage', desc: 'System Cross-referencing complete.', completed: true },
    { status: 'Assigned', time: issue.status !== 'pending' ? 'Active' : 'Pending', desc: issue.status === 'pending' ? 'Awaiting assignment' : 'Department: Operations RRU-4.', completed: issue.status !== 'pending', active: issue.status === 'assigned' },
    { status: 'Resolved', time: issue.status === 'resolved' ? 'Complete' : 'Pending', desc: issue.status === 'resolved' ? 'Resolution confirmed' : 'Awaiting completion', completed: issue.status === 'resolved', active: issue.status === 'resolved' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      {/* Header Navigation */}
      <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
           <button 
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors font-black text-[10px] uppercase tracking-widest mb-4 group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Hub
          </button>
          <span className="text-[10px] font-black text-on-surface-variant uppercase tracking-widest block mb-2 opacity-60">Case ID: {issue.id}</span>
          <h1 className="text-4xl font-extrabold tracking-tight text-primary mb-3 font-display">{issue.title}</h1>
          <div className="flex items-center gap-2 text-on-surface-variant font-bold text-sm">
            <MapPin className="w-4 h-4" />
            {issue.location}
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          {role === 'admin' && (
            <div className="flex bg-surface-container rounded-xl p-1 border border-outline-variant/30">
              {(['assigned', 'resolved', 'critical'] as const).map((s) => (
                <button
                  key={s}
                  disabled={updating}
                  onClick={() => handleUpdateStatus(s)}
                  className={cn(
                    "px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                    issue.status === s 
                      ? (s === 'critical' ? 'bg-error text-white shadow-md' : 'bg-primary text-white shadow-md')
                      : 'text-on-surface-variant hover:bg-surface-container-high'
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
          <button className="h-12 px-6 bg-white border border-outline-variant/50 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-surface-container transition-all shadow-sm">
            <Share2 className="w-4 h-4" />
            Share Case
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Triage & Content */}
        <div className="lg:col-span-8 space-y-8">
          {/* AI Triage Box */}
          <motion.section 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-primary-container text-white p-10 rounded-2xl shadow-xl relative overflow-hidden group"
          >
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-8">
                <div className="p-2 bg-secondary-container/20 rounded-lg">
                  <Sparkles className="w-6 h-6 text-secondary-container fill-secondary-container" />
                </div>
                <h3 className="text-2xl font-bold tracking-tight">AI Analysis & Triage</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
                <div className="bg-white/5 p-5 rounded-xl border border-white/10 backdrop-blur-sm group-hover:bg-white/10 transition-colors">
                  <p className="text-[10px] font-black text-on-primary-container uppercase tracking-widest mb-2 opacity-60">Status</p>
                  <div className="flex items-center gap-2">
                    <span className={cn(
                      "w-2 h-2 rounded-full ring-2",
                      issue.status === 'resolved' ? "bg-secondary ring-secondary/30" : 
                      issue.status === 'critical' ? "bg-error ring-error/30 animate-pulse" : "bg-primary ring-primary/30"
                    )}></span>
                    <span className="font-extrabold text-lg uppercase tracking-tight">{issue.status}</span>
                  </div>
                </div>
                <div className="bg-white/5 p-5 rounded-xl border border-white/10 backdrop-blur-sm group-hover:bg-white/10 transition-colors">
                  <p className="text-[10px] font-black text-on-primary-container uppercase tracking-widest mb-2 opacity-60">Category</p>
                  <span className="font-extrabold text-lg uppercase tracking-tight capitalize">{issue.category}</span>
                </div>
                <div className="bg-white/5 p-5 rounded-xl border border-white/10 backdrop-blur-sm group-hover:bg-white/10 transition-colors">
                  <p className="text-[10px] font-black text-on-primary-container uppercase tracking-widest mb-2 opacity-60">Report Time</p>
                  <div className="flex items-center gap-2 font-display font-black text-lg">
                    <Clock className="w-5 h-5 text-secondary-container" />
                    {issue.timestamp}
                  </div>
                </div>
              </div>

              <div className="bg-secondary-container/5 rounded-2xl p-6 border border-secondary-container/20 shadow-inner">
                 <p className="text-sm leading-relaxed text-on-primary-container">
                  <strong className="text-secondary-container font-black uppercase tracking-wider text-[10px] block mb-2 opacity-80">System Insight:</strong>
                  High-pressure leak detected in main arterial line. Potential for localized flooding and significant pressure drop for 450+ households. Urgent dispatch of hydraulic crew recommended. AI detected high semantic similarity with 2 other local reports.
                </p>
              </div>
            </div>
            {/* Visual background details */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-secondary-container/5 rounded-full blur-[100px] -mr-32 -mt-32 transition-transform duration-1000 group-hover:scale-150"></div>
          </motion.section>

          {/* Assigned Department */}
          <section className="bg-white p-8 rounded-2xl border border-outline-variant/30 shadow-sm relative overflow-hidden">
            <h3 className="text-xl font-bold tracking-tight mb-8">Assigned Department</h3>
            <div className="flex flex-col md:flex-row gap-8 items-start">
              <div className="w-24 h-24 rounded-2xl bg-surface-container-high flex items-center justify-center text-secondary shadow-inner flex-shrink-0">
                <Droplets className="w-12 h-12" />
              </div>
              <div className="flex-1 space-y-6">
                <div>
                  <h4 className="text-xl font-extrabold text-primary mb-1">Public Works - Water Management</h4>
                  <p className="text-on-surface-variant font-bold text-sm">Rapid Response Unit #4 (Hydraulic Services)</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-center gap-4 p-4 bg-surface-container-low rounded-xl border border-outline-variant/10 shadow-sm font-bold">
                    <Phone className="w-5 h-5 text-on-surface-variant/40" />
                    <div>
                      <p className="text-[9px] uppercase tracking-widest text-on-surface-variant/60">Dept Line</p>
                      <p className="text-sm text-primary">+1 (555) 012-4492</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 p-4 bg-surface-container-low rounded-xl border border-outline-variant/10 shadow-sm font-bold">
                    <Mail className="w-5 h-5 text-on-surface-variant/40" />
                    <div>
                      <p className="text-[9px] uppercase tracking-widest text-on-surface-variant/60">Dispatch</p>
                      <p className="text-sm text-primary">water.ops@city.gov</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Submission Details */}
          <section className="bg-white p-8 rounded-2xl border border-outline-variant/30 shadow-sm">
            <h3 className="text-xl font-bold tracking-tight mb-6">Original Submission</h3>
            <p className="text-lg font-medium text-on-surface leading-loose mb-10 italic border-l-4 border-surface-container pl-6">
              "{issue.summary}"
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="aspect-square rounded-2xl overflow-hidden border border-outline-variant/30 shadow-sm relative group">
                <img 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDYWx7leIYv8ZivKS8duYH2KoAetrq92GXksS0JGsBDG3o0Tzhv5UukGmZpD18UsJ2Mf0493ZmE8dLn51mKo5exn3Fb1N8H6pu5eZ5yYWUC8z_Q_FRR75fdtkHc0Q1sGDtmmnNG1WQA_ib-am9IO03WVYObgSQtbm5oplw0bjg5jpi1WeCRsloLAgIL_-6Q-EicQkpbg8_9aq6VP4ojz8AsgglEXCT0gM71LDFGM6k5ziYk8Pdkxux7WsDzBCk4XrowXFBRmHZjgikT" 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                  alt="Evidence 1"
                />
                <button className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Maximize2 className="text-white w-8 h-8" />
                </button>
              </div>
              <div className="aspect-square rounded-2xl overflow-hidden border border-outline-variant/30 shadow-sm relative group">
                <img 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuBA-3k_dszlGGcDBjZQCdM281wibpxpKuhhaax5ootveB2dbIl56zwTxP72-ow9LfkLoUQk0C6u5nmle50ZLW83mckoLKtLq9KFRtaaRzwki_Ju_NgfeRpSCmBPvPtP1AZsyzYJQjQh8_TBFiA4abTOzMbvaSLrvFkWIFU_9UoO6er03nXOzJMF3jMZ-Igzlle8apuz7oIz3gYerb9G6wb9dHnzXB8EzRjWOKT_OTIO4fUOr_UgpV-3MBsrp1tMD77oCJR_z08VU18M" 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                  alt="Evidence 2"
                />
                 <button className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Maximize2 className="text-white w-8 h-8" />
                </button>
              </div>
              <div className="aspect-square rounded-2xl bg-surface-container-low border border-dashed border-outline-variant flex items-center justify-center group cursor-pointer hover:bg-surface-container transition-colors">
                <span className="text-xs font-black uppercase tracking-widest text-on-surface-variant opacity-60 group-hover:opacity-100 transition-opacity">+2 More</span>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Timeline & Map */}
        <aside className="lg:col-span-4 space-y-8">
          <section className="bg-white p-8 rounded-2xl border border-outline-variant/30 shadow-sm">
            <h3 className="text-lg font-bold tracking-tight mb-10">Progress Timeline</h3>
            <div className="space-y-10 relative">
              <div className="absolute left-[19px] top-6 bottom-6 w-0.5 bg-surface-container"></div>
              {timeline.map((step, idx) => (
                <div key={step.status} className="relative flex items-start gap-4">
                  <div className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center z-10 transition-all shadow-sm",
                    step.completed ? "bg-secondary text-white" : "bg-surface-container-high text-on-surface-variant opacity-50",
                    step.active && "ring-8 ring-primary/5 bg-primary text-white"
                  )}>
                    {step.completed ? <CheckCircle2 className="w-5 h-5" /> : idx === 2 ? <Droplets className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
                  </div>
                  <div>
                    <h4 className={cn("font-bold text-base leading-none mb-1", step.active ? "text-primary" : "text-on-surface")}>{step.status}</h4>
                    <p className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant/50 mb-2">{step.time}</p>
                    <p className="text-xs text-on-surface-variant font-medium leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Mini Live Map */}
          <div className="bg-white rounded-2xl border border-outline-variant/30 shadow-sm overflow-hidden group">
            <div className="p-8 border-b border-surface-container/50">
              <h3 className="text-lg font-bold tracking-tight mb-1">Live Map</h3>
              <p className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant opacity-60">Asset #W-29402 Location</p>
            </div>
            <div className="h-64 relative bg-surface-container overflow-hidden">
               <img 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCNPpzKG0icsHc_GUN-6rywflj7DyXBN7iti2m0gAspZlgS341qQuRnsGRI7Nt5C2kc8diPAVKtgEsFTZeBNBv4xGBU1dUg_VXYK0Dc-xdNAY_BMEqe5K7hXC7CLvVu5oNKlBIeFgj9Ho2avzndvKtZPSeomqUlxE5I56nkeefJcrSktPQEBvg5S103k1tJBVj60fELM2BwtEM5cc0szKG4jh_foqBxQ1KTzVAq6xfzLALeIkr5MQSH8Sc4V9XlSqhasKLRF4quF-8M" 
                className="w-full h-full object-cover transition-transform duration-2000 group-hover:scale-105" 
                alt="Map Background"
              />
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                 <div className="relative">
                  <div className="absolute inset-0 bg-error/30 rounded-full animate-ping"></div>
                  <MapPin className="w-10 h-10 text-error fill-current drop-shadow-xl relative z-10" />
                </div>
              </div>
              <div className="absolute bottom-4 right-4 bg-white/95 backdrop-blur-sm px-4 py-2 rounded-xl shadow-xl border border-outline-variant/30 flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-secondary shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
                <span className="text-[10px] font-black uppercase tracking-tight text-primary">Crew En Route</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
