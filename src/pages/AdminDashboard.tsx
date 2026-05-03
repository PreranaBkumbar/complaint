import { motion } from 'framer-motion';
import { 
  FolderOpen, 
  AlertCircle, 
  Clock, 
  Search, 
  Filter, 
  ArrowRight, 
  TrendingUp,
  HardHat,
  ShieldAlert,
  Trash2,
  MapPin,
  Maximize2,
  Eye
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';
import { useEffect, useState } from 'react';
import { issueService } from '../services/issueService';
import { Issue } from '../types';
import { useApp } from '../App';

export default function AdminDashboard() {
  const { switchRole } = useApp();
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = issueService.subscribeToIssues((data) => {
      setIssues(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const totalOpen = issues.filter(i => i.status !== 'resolved').length;
  const criticalCount = issues.filter(i => i.status === 'critical').length;
  const pendingCount = issues.filter(i => i.status === 'pending').length;

  const stats: { label: string; value: string; icon: any; color: string; change?: string; subtitle?: string; trend?: string; unit?: string }[] = [
    { label: 'Total Open', value: totalOpen.toString(), change: '+0%', icon: FolderOpen, trend: 'neutral', color: 'text-primary' },
    { label: 'Critical Cases', value: criticalCount.toString(), subtitle: 'Priority Action Required', icon: AlertCircle, trend: 'critical', color: 'text-error' },
    { label: 'Pending Review', value: pendingCount.toString(), subtitle: 'New reports to triage', icon: Clock, trend: 'pending', color: 'text-secondary' },
  ];

  const priorityQueue = issues.filter(i => i.status === 'critical' || i.status === 'pending').slice(0, 5);

  const departments = [
    { name: 'Public Works', value: 94, icon: HardHat, color: 'bg-secondary' },
    { name: 'Law Enforcement', value: 88, icon: ShieldAlert, color: 'bg-on-tertiary-container' },
    { name: 'Waste Mgmt', value: 72, icon: Trash2, color: 'bg-error' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-10">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight mb-2">Authority Command Center</h1>
          <p className="text-on-surface-variant font-medium text-lg">Real-time oversight of municipal operations and citizen escalations.</p>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
          <button 
            onClick={() => switchRole('citizen')}
            className="flex items-center gap-2 h-12 px-6 bg-primary text-white border border-primary rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-primary/90 transition-all shadow-lg active:scale-95"
          >
            <Eye className="w-4 h-4" />
            Citizen View
          </button>
          <div className="relative w-full sm:w-80 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-outline w-5 h-5 group-focus-within:text-primary transition-colors" />
            <input 
              type="text" 
              placeholder="Search cases, assets, locations..."
              className="w-full pl-12 pr-4 h-12 bg-white border border-outline-variant/50 rounded-2xl focus:ring-2 focus:ring-primary/10 focus:border-primary outline-none transition-all shadow-sm font-medium"
            />
          </div>
          <button className="flex items-center gap-2 h-12 px-6 bg-surface-container-high border border-outline-variant/30 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-surface-container-highest transition-all shadow-sm">
            <Filter className="w-4 h-4" />
            Filters
          </button>
        </div>
      </div>

      {/* Hero Stats Bento */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {stats.map((stat, idx) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            key={stat.label}
            className="bg-white p-8 rounded-2xl border border-outline-variant/30 shadow-sm group hover:shadow-md transition-all cursor-default"
          >
            <div className="flex justify-between items-start mb-6">
              <div className="p-3 bg-surface-container rounded-xl group-hover:bg-surface-container-high transition-colors">
                <stat.icon className={cn("w-6 h-6", stat.color)} />
              </div>
              {stat.change && (
                <span className="text-[10px] font-black bg-secondary/10 text-secondary px-2.5 py-1.5 rounded-lg uppercase tracking-tight">
                  {stat.change}
                </span>
              )}
              {stat.trend === 'critical' && (
                <span className="text-[10px] font-black bg-error/10 text-error px-2.5 py-1.5 rounded-lg uppercase tracking-tight">
                  CRITICAL
                </span>
              )}
            </div>
            <h3 className="text-[10px] font-black text-on-surface-variant uppercase tracking-widest mb-1 opacity-60">{stat.label}</h3>
            <div className="flex items-baseline gap-1">
              <p className="text-4xl font-display font-extrabold">{stat.value}</p>
              {stat.unit && <span className="text-lg font-bold text-on-surface-variant">{stat.unit}</span>}
            </div>
            {stat.subtitle && (
              <p className="text-xs font-bold text-on-surface-variant mt-4 flex items-center gap-1.5 opacity-80 italic">
                {stat.trend === 'down' ? <TrendingUp className="w-4 h-4 rotate-180 text-secondary" /> : <Clock className="w-4 h-4" />}
                {stat.subtitle}
              </p>
            )}
            {!stat.subtitle && !stat.unit && (
               <div className="w-full bg-surface-container h-1.5 mt-6 rounded-full overflow-hidden">
                <div className="bg-primary h-full transition-all duration-1000" style={{ width: '72%' }}></div>
              </div>
            )}
          </motion.div>
        ))}

        {/* Category Load Visualization Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-1 md:col-span-2 bg-primary-container text-white p-8 rounded-2xl shadow-xl relative overflow-hidden group"
        >
          <div className="relative z-10 h-full flex flex-col justify-between">
            <h3 className="text-xl font-bold tracking-tight mb-6">Category Load</h3>
            <div className="space-y-6">
              {[
                { label: 'Infrastructure', val: 45, color: 'bg-secondary-container' },
                { label: 'Public Safety', val: 32, color: 'bg-on-tertiary-container' },
                { label: 'Sanitation', val: 18, color: 'bg-surface-variant' },
              ].map((cat) => (
                <div key={cat.label} className="space-y-2">
                  <div className="flex justify-between text-xs font-black uppercase tracking-widest opacity-80">
                    <span>{cat.label}</span>
                    <span>{cat.val}%</span>
                  </div>
                  <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden shadow-inner">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${cat.val}%` }}
                      transition={{ duration: 1.5, delay: 0.5 }}
                      className={cn("h-full rounded-full shadow-[0_0_8px_rgba(255,255,255,0.2)]", cat.color)} 
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="absolute -right-16 -bottom-16 w-56 h-56 bg-secondary-container/10 rounded-full blur-3xl group-hover:scale-125 transition-transform duration-1000"></div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Priority Queue */}
        <section className="lg:col-span-2 bg-white rounded-2xl border border-outline-variant/30 shadow-sm overflow-hidden flex flex-col">
          <div className="px-8 py-6 border-b border-surface-container flex justify-between items-center bg-slate-50/30">
            <h2 className="text-2xl font-bold tracking-tight">Priority Queue</h2>
            <span className="bg-error-container/50 text-on-error-container px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-error-container">
              12 CRITICAL
            </span>
          </div>
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left">
              <thead className="bg-surface-container-low/50 text-[10px] font-black uppercase tracking-widest text-on-surface-variant border-b border-surface-container">
                <tr>
                  <th className="px-8 py-5">Case ID</th>
                  <th className="px-8 py-5">Subject</th>
                  <th className="px-8 py-5">Status</th>
                  <th className="px-8 py-5">Escalation</th>
                  <th className="px-8 py-5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container">
                {priorityQueue.map((item) => (
                  <tr key={item.id} className="hover:bg-surface-container-low/30 transition-colors group">
                    <td className="px-8 py-6 font-display font-black text-primary">{item.id}</td>
                    <td className="px-8 py-6">
                      <div className="font-bold text-on-surface text-base mb-1">{item.title}</div>
                      <div className="text-xs font-bold text-on-surface-variant/60 uppercase tracking-tight">
                        {item.location.split(',')[0]} • {item.category}
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className={cn(
                        "inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border",
                        item.status === 'critical' ? "bg-error/10 text-error border-error/20" : 
                        item.status === 'assigned' ? "bg-on-tertiary-container/10 text-on-tertiary-container border-on-tertiary-container/10" :
                        "bg-secondary/10 text-secondary border-secondary/20"
                      )}>
                        {item.status}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-xs font-bold text-on-surface-variant opacity-70">
                      {item.id === 'CIV-9402' ? '12m ago' : '45m ago'}
                    </td>
                    <td className="px-8 py-6">
                      <Link 
                        to={`/admin/detail/${item.id}`}
                        className="text-on-tertiary-container hover:underline font-black text-xs uppercase tracking-widest flex items-center gap-1 group/btn transition-all"
                      >
                        Review
                        <ArrowRight className="w-3 h-3 group-hover/btn:translate-x-1 transition-transform" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-6 bg-surface-container-low/30 border-t border-surface-container">
            <button className="w-full py-4 text-on-tertiary-container font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-white rounded-xl transition-all shadow-sm border border-outline-variant/20 group">
              View Full Queue
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </section>

        {/* Sidebar Performance */}
        <div className="space-y-8">
          <section className="bg-white p-8 rounded-2xl border border-outline-variant/30 shadow-sm">
            <h2 className="text-lg font-bold tracking-tight mb-8">Department Performance</h2>
            <div className="space-y-8">
              {departments.map((dept) => (
                <div key={dept.name} className="flex items-center gap-5 group">
                  <div className="w-14 h-14 rounded-2xl bg-surface-container-low border border-outline-variant/20 flex items-center justify-center text-primary group-hover:scale-110 transition-transform shadow-inner">
                    <dept.icon className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-end mb-2">
                      <span className="font-bold text-sm">{dept.name}</span>
                      <span className="text-lg font-display font-black text-on-surface">{dept.value}%</span>
                    </div>
                    <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden shadow-inner">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${dept.value}%` }}
                        transition={{ duration: 1, delay: 0.8 }}
                        className={cn("h-full rounded-full shadow-[0_0_8px_rgba(0,0,0,0.1)]", dept.color)} 
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Map Insight */}
          <section className="bg-white rounded-2xl border border-outline-variant/30 shadow-sm overflow-hidden group">
            <div className="p-8">
              <h2 className="text-lg font-bold tracking-tight mb-1">Regional Hotspots</h2>
              <p className="text-xs font-bold text-on-surface-variant uppercase tracking-widest opacity-60">Active reporting density by zone.</p>
            </div>
            <div className="h-48 relative bg-surface-container-highest overflow-hidden">
              <img 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDNUhQpu0R8D7b8O-aVJEDAOSvVq_aOdHXu0bmLfjmIE_90Ohe7dLDohEy2KnP6kWOfb8s0r0b9j1c0s7XdNBAAiAnV7EULdQVLjY4No2oouJN0XSHHBnSWCkvnTpgI0atcKR_od5a79yOC15Nrlob5_Tr98xQ8suh3xrqi8iMqn0lZbvX_BAq1qE_2pVU-CgFDVYV9YE9pbCwLC4ReiETJKs8PfgL843GQW1MzFsOKtHkb8cb65TadzoFDFlTkgRb-Ykz70SaQ37j-" 
                className="w-full h-full object-cover transition-transform duration-2000 group-hover:scale-110 opacity-80" 
              />
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="relative">
                  <div className="absolute inset-0 bg-error/40 rounded-full animate-ping"></div>
                  <div className="w-16 h-16 rounded-full bg-error/20 border-4 border-error/50 backdrop-blur-sm flex items-center justify-center relative z-10 shadow-[0_0_20px_rgba(186,26,26,0.3)]">
                    <MapPin className="w-6 h-6 text-error fill-current" />
                  </div>
                </div>
              </div>
              <button className="absolute top-4 right-4 bg-white/90 backdrop-blur-md p-2.5 rounded-xl shadow-xl border border-outline-variant/30 opacity-0 group-hover:opacity-100 transition-opacity">
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
