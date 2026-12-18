import { useState, useEffect } from 'react';
import { CheckCircle2, UserCircle } from 'lucide-react';
import api, { getApiErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import LocationSelector from '../components/LocationSelector';

export default function ProfilePage() {
  const { user, refreshUser, toggleLanguage } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [preferredLanguage, setPreferredLanguage] = useState(user?.preferredLanguage || 'en');
  const [savedLocation, setSavedLocation] = useState({ areaType: 'URBAN' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
      setPreferredLanguage(user.preferredLanguage || 'en');
      if (user.savedLocation) {
        setSavedLocation({
          areaType: user.savedLocation.areaType || 'URBAN',
          state: user.savedLocation.state?._id || user.savedLocation.state || '',
          district: user.savedLocation.district?._id || user.savedLocation.district || '',
          urbanLocalBody: user.savedLocation.urbanLocalBody?._id || user.savedLocation.urbanLocalBody || '',
          ward: user.savedLocation.ward?._id || user.savedLocation.ward || '',
          subDistrict: user.savedLocation.subDistrict?._id || user.savedLocation.subDistrict || '',
          block: user.savedLocation.block?._id || user.savedLocation.block || '',
          gramPanchayat: user.savedLocation.gramPanchayat?._id || user.savedLocation.gramPanchayat || '',
          village: user.savedLocation.village?._id || user.savedLocation.village || '',
          pinCode: user.savedLocation.pinCode || ''
        });
      }
    }
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      await api.patch('/auth/profile', {
        name,
        phone,
        preferredLanguage,
        savedLocation
      });
      await toggleLanguage(preferredLanguage);
      await refreshUser();
      setMessage('Profile & default administrative location updated.');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="flex items-center gap-3 mb-4">
          <UserCircle className="w-8 h-8 text-civic-teal" />
          <div>
            <h1 className="text-xl font-bold text-navy-900">Account & Location Profile</h1>
            <p className="text-xs text-slate-500">Role: {user?.role} • {user?.email}</p>
          </div>
        </div>

        {message && (
          <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{message}</span>
          </div>
        )}
        {error && <div className="mb-4 p-3 rounded-lg bg-rose-50 text-rose-700 text-xs">{error}</div>}

        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Phone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Preferred Language</label>
              <select
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="en">English</option>
                <option value="hi">हिंदी (Hindi)</option>
              </select>
            </div>
          </div>

          <LocationSelector value={savedLocation} onChange={setSavedLocation} showGpsAndPin />

          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-lg bg-navy-800 hover:bg-navy-900 text-white text-sm font-semibold"
          >
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </div>
    </div>
  );
}
