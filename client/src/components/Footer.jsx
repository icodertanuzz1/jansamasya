import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-navy-900 text-slate-300 border-t border-navy-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <div className="flex items-center gap-2 text-white font-bold text-base mb-2">
              <ShieldCheck className="w-5 h-5 text-civic-teal" />
              <span>JanSamasya</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Your Voice. Your Location. Your Accountability. Built on Local Government Directory (LGD)
              standards with verified pilot coverage in Uttar Pradesh (Meerut District).
            </p>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-2">Platform</h4>
            <ul className="space-y-1.5 text-xs">
              <li><Link to="/explore" className="hover:text-teal-300">Public Grievance Explorer</Link></li>
              <li><Link to="/map" className="hover:text-teal-300">Interactive India Civic Map</Link></li>
              <li><Link to="/report" className="hover:text-teal-300">Report Civic Issue</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-2">Official Portals Reference</h4>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li>LGD Directory: lgdirectory.gov.in</li>
              <li>CPGRAMS: pgportal.gov.in</li>
              <li>UP Jansunwai (IGRS): jansunwai.up.nic.in</li>
              <li>Meerut District: meerut.nic.in</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-navy-800 mt-6 pt-4 flex flex-col sm:flex-row justify-between text-xs text-slate-500 gap-2">
          <span>JanSamasya Civic Technology Platform (Independent Open-Data Architecture)</span>
          <span>Data Attribution: Government Open Data License – India (GODL) / Official Portals</span>
        </div>
      </div>
    </footer>
  );
}
