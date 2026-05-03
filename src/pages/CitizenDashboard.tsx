import { motion } from 'framer-motion';
import { PlusCircle, Search, TrafficCone, Lightbulb, MapPin, ChevronRight, Activity, Clock, CheckCircle2, UserCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';
import { useEffect, useState } from 'react';
import { issueService } from '../services/issueService';
import { Issue } from '../types';
import { useApp } from '../App';

export default function CitizenDashboard() {
  const { user } = useApp();
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = issueService.subscribeToIssues((data) => {
      setIssues(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const recentActivity = issues.slice(0, 4);
  const inProgressCount = issues.filter(i => (i.status === 'assigned' || i.status === 'pending')).length;
  const resolvedCount = issues.filter(i => i.status === 'resolved').length;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:py-12">
      <header className="mb-10">
        <motion.h1 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-3xl md:text-4xl font-extrabold tracking-tight"
        >
          Welcome back, {user?.name?.split(' ')[0] || 'Citizen'}
        </motion.h1>
        <p className="text-lg text-on-surface-variant mt-2">Here is what is happening in your neighborhood today.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Feed */}
        <div className="lg:col-span-8 space-y-8">
          {/* Quick Actions */}
          <section className="bg-white border border-outline-variant/50 rounded-2xl p-6 shadow-sm overflow-hidden relative group">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">Quick Actions</h2>
                <p className="text-sm text-on-surface-variant">Notice something that needs attention?</p>
              </div>
              <Link 
                to="/report"
                className="h-12 px-8 bg-primary-container text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:brightness-110 active:scale-95 transition-all shadow-lg"
              >
                <PlusCircle className="w-5 h-5 text-secondary-container" />
                Report New Issue
              </Link>
            </div>
            {/* Visual accent */}
            <div className="absolute top-0 right-0 w-32 h-full bg-secondary-container/5 -skew-x-12 translate-x-8 group-hover:translate-x-4 transition-transform duration-500"></div>
          </section>

          {/* Stats Summary */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-white border border-outline-variant/30 rounded-2xl p-6 shadow-sm flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-surface-container flex items-center justify-center text-primary shadow-inner">
                <Clock className="w-7 h-7" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">Ongoing Reports</p>
                <p className="text-3xl font-display font-extrabold">{inProgressCount.toString().padStart(2, '0')}</p>
              </div>
            </div>
            
            <div className="bg-white border border-outline-variant/30 rounded-2xl p-6 shadow-sm flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-surface-container-highest/50 flex items-center justify-center text-on-tertiary-container shadow-inner">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">Total Resolved</p>
                <p className="text-3xl font-display font-extrabold">{resolvedCount.toString().padStart(2, '0')}</p>
              </div>
            </div>
          </section>

          {/* Map Section */}
          <section className="bg-white border border-outline-variant/30 rounded-2xl overflow-hidden shadow-sm h-64 relative group">
            <img 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCZq5Ms3b1WHFSckWXAWkCQKFFP96rZElm4STpFHRAvf4HxG-jbXwqGG2emMDj1L9XW52dMSuk0VSVvTFTQfToG1Xmjn167a6T4K1lJ9AuQp7NSna9LWrt4Htv_sngdjEHJaa4okoCRuVg_VdnPa6If1i5o42ODe9UC8j7K-Qi6wtzANFpaOlskXP-l5FZFsiLusLiuOKmdlCl-PLnRflbAfLUwBA7kn1RB5E86B1uDEJJpDgTFfeI5d3DO8GSDD9PApTycB4STzhNN" 
              alt="City Map View" 
              className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
            />
            <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-4 py-2 rounded-xl border border-outline-variant/30 shadow-xl">
               <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary">
                <MapPin className="w-4 h-4" /> Map View: Active Reports
               </span>
            </div>
            <div className="absolute inset-x-0 bottom-0 p-8 bg-gradient-to-t from-black/20 to-transparent pointer-events-none"></div>
          </section>
        </div>

        {/* Sidebar Activity */}
        <div className="lg:col-span-4">
          <section className="bg-white border border-outline-variant/50 rounded-2xl shadow-sm flex flex-col h-full overflow-hidden">
            <div className="p-6 border-b border-surface-container">
              <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
                <Activity className="w-5 h-5 text-secondary" /> Recent Activity
              </h2>
            </div>
            
            <div className="p-6 space-y-8 flex-1">
              {recentActivity.map((issue, idx) => (
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  key={issue.id} 
                  className="flex gap-4 relative"
                >
                  <div className="flex flex-col items-center">
                    <div className={cn(
                      "w-2 h-2 rounded-full mt-2 ring-4 ring-white relative z-10",
                      issue.status === 'resolved' ? "bg-secondary shadow-[0_0_8px_rgba(16,185,129,0.5)]" : 
                      issue.status === 'critical' ? "bg-error animate-pulse" : "bg-primary"
                    )} />
                    {idx !== recentActivity.length - 1 && (
                      <div className="w-px h-full bg-surface-container-high absolute top-4 left-1"></div>
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="text-sm font-bold leading-none">{issue.title}</h4>
                      <span className={cn(
                        "px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider border",
                        issue.status === 'resolved' ? "bg-secondary/10 text-secondary border-secondary/20" :
                        issue.status === 'assigned' ? "bg-surface-container-highest text-on-tertiary-container border-outline-variant/30" :
                        "bg-surface-container text-on-surface-variant border-outline-variant/30"
                      )}>
                        {issue.status}
                      </span>
                    </div>
                    <p className="text-xs text-on-surface-variant font-medium">{issue.location}</p>
                    <p className="text-[10px] text-outline mt-2 font-bold uppercase tracking-widest">{issue.timestamp}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="mt-auto p-4 border-t border-surface-container bg-surface-container-low/30">
              <button className="w-full py-3 text-sm font-bold text-primary hover:underline flex items-center justify-center gap-2 group">
                View All Activity
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
