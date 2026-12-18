import { useEffect, useState } from 'react';
import { MapPin, Navigation, Search, CheckCircle2, AlertCircle } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { pickLocalized, t } from '../utils/i18n';

function SearchableSelect({ label, value, onChange, options, placeholder, disabled, lang, renderExtra }) {
  const [query, setQuery] = useState('');
  const filtered = query.trim()
    ? options.filter((o) => {
        const text = `${o.nameEn || ''} ${o.nameHi || ''} ${o.lgdCode || ''} ${o.wardNumber || ''}`.toLowerCase();
        return text.includes(query.trim().toLowerCase());
      })
    : options;

  return (
    <div>
      <label className="block text-xs font-semibold text-navy-900 mb-1">{label}</label>
      {options.length > 8 && (
        <div className="relative mb-1.5">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${label.toLowerCase()}...`}
            disabled={disabled}
            className="w-full pl-8 pr-2.5 py-1.5 text-xs border border-slate-200 rounded-md bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-civic-teal"
          />
        </div>
      )}
      <select
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-civic-teal disabled:bg-slate-100 disabled:text-slate-400"
      >
        <option value="">{placeholder}</option>
        {filtered.map((opt) => {
          const labelText = opt.wardNumber
            ? `Ward ${opt.wardNumber} – ${pickLocalized(opt, lang)}`
            : pickLocalized(opt, lang);
          const lgdTag = opt.lgdCode ? ` [LGD: ${opt.lgdCode}]` : '';
          return (
            <option key={opt._id} value={opt._id}>
              {labelText}
              {renderExtra ? renderExtra(opt) : ''}
              {lgdTag}
            </option>
          );
        })}
      </select>
    </div>
  );
}

/**
 * Reusable dynamic India Administrative Location Selector backed by MongoDB LGD APIs.
 */
export default function LocationSelector({
  value,
  onChange,
  showGpsAndPin = true,
  allowReset = true
}) {
  const { lang } = useAuth();
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [ulbs, setUlbs] = useState([]);
  const [wards, setWards] = useState([]);
  const [subDistricts, setSubDistricts] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const [gramPanchayats, setGramPanchayats] = useState([]);
  const [villages, setVillages] = useState([]);

  const [gpsStatus, setGpsStatus] = useState('');
  const [pinStatus, setPinStatus] = useState(null);

  const loc = value || { areaType: 'URBAN' };

  const patch = (updates) => {
    onChange({ ...loc, ...updates });
  };

  useEffect(() => {
    api.get('/locations/states').then((res) => setStates(res.data.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (!loc.state) {
      setDistricts([]);
      return;
    }
    api
      .get(`/locations/districts?stateId=${loc.state}`)
      .then((res) => setDistricts(res.data.data || []))
      .catch(() => setDistricts([]));
  }, [loc.state]);

  useEffect(() => {
    if (!loc.district) {
      setUlbs([]);
      setSubDistricts([]);
      setBlocks([]);
      return;
    }
    if (loc.areaType === 'URBAN') {
      api
        .get(`/locations/urban-local-bodies?districtId=${loc.district}`)
        .then((res) => setUlbs(res.data.data || []))
        .catch(() => setUlbs([]));
    } else {
      api
        .get(`/locations/subdistricts?districtId=${loc.district}`)
        .then((res) => setSubDistricts(res.data.data || []))
        .catch(() => setSubDistricts([]));
      api
        .get(`/locations/blocks?districtId=${loc.district}${loc.subDistrict ? `&subDistrictId=${loc.subDistrict}` : ''}`)
        .then((res) => setBlocks(res.data.data || []))
        .catch(() => setBlocks([]));
    }
  }, [loc.district, loc.areaType, loc.subDistrict]);

  useEffect(() => {
    if (!loc.urbanLocalBody || loc.areaType !== 'URBAN') {
      setWards([]);
      return;
    }
    api
      .get(`/locations/wards?ulbId=${loc.urbanLocalBody}`)
      .then((res) => setWards(res.data.data || []))
      .catch(() => setWards([]));
  }, [loc.urbanLocalBody, loc.areaType]);

  useEffect(() => {
    if (!loc.block || loc.areaType !== 'RURAL') {
      setGramPanchayats([]);
      return;
    }
    api
      .get(`/locations/gram-panchayats?blockId=${loc.block}`)
      .then((res) => setGramPanchayats(res.data.data || []))
      .catch(() => setGramPanchayats([]));
  }, [loc.block, loc.areaType]);

  useEffect(() => {
    if (!loc.gramPanchayat || loc.areaType !== 'RURAL') {
      setVillages([]);
      return;
    }
    api
      .get(`/locations/villages?gramPanchayatId=${loc.gramPanchayat}`)
      .then((res) => setVillages(res.data.data || []))
      .catch(() => setVillages([]));
  }, [loc.gramPanchayat, loc.areaType]);

  const handleDetectGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus('Geolocation is not supported by your browser.');
      return;
    }
    setGpsStatus('Requesting location permission...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        patch({
          latitude: Number(pos.coords.latitude.toFixed(6)),
          longitude: Number(pos.coords.longitude.toFixed(6)),
          locationSource: 'GPS',
          locationVerified: true
        });
        setGpsStatus(`GPS locked: ${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`);
      },
      (err) => {
        setGpsStatus(`GPS denied or unavailable (${err.message}). Select location on the map instead.`);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleVerifyPin = async () => {
    if (!loc.pinCode) return;
    try {
      const { data } = await api.get(`/locations/verify?pinCode=${encodeURIComponent(loc.pinCode)}`);
      setPinStatus(data.data);
      if (data.data.pinCodeValid) {
        patch({ locationVerified: true });
      }
    } catch {
      setPinStatus({ pinCodeValid: false });
    }
  };

  return (
    <div className="space-y-4 bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-civic-teal" />
          <h3 className="text-sm font-bold text-navy-900">Administrative Location (LGD Engine)</h3>
        </div>
        {allowReset && (
          <button
            type="button"
            onClick={() =>
              onChange({
                areaType: 'URBAN',
                state: '',
                district: '',
                urbanLocalBody: '',
                ward: '',
                locality: '',
                subDistrict: '',
                block: '',
                gramPanchayat: '',
                village: '',
                habitation: '',
                pinCode: '',
                address: loc.address || '',
                landmark: loc.landmark || '',
                latitude: loc.latitude || 28.9845,
                longitude: loc.longitude || 77.7064,
                locationSource: 'MAP_PICKER',
                locationVerified: false
              })
            }
            className="text-xs text-slate-500 hover:text-navy-800 underline"
          >
            Reset Location
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <SearchableSelect
          label={t('selectState', lang)}
          value={loc.state}
          onChange={(state) =>
            patch({
              state,
              district: '',
              urbanLocalBody: '',
              ward: '',
              subDistrict: '',
              block: '',
              gramPanchayat: '',
              village: ''
            })
          }
          options={states}
          placeholder="-- Select State / UT --"
          lang={lang}
        />

        <SearchableSelect
          label={t('selectDistrict', lang)}
          value={loc.district}
          disabled={!loc.state}
          onChange={(district) => {
            const distObj = districts.find((d) => d._id === district);
            const coords = distObj?.centerPoint?.coordinates;
            patch({
              district,
              urbanLocalBody: '',
              ward: '',
              subDistrict: '',
              block: '',
              gramPanchayat: '',
              village: '',
              ...(coords ? { longitude: coords[0], latitude: coords[1] } : {})
            });
          }}
          options={districts}
          placeholder={loc.state ? '-- Select District --' : 'Select State first'}
          lang={lang}
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-navy-900 mb-1.5">Area Classification</label>
        <div className="grid grid-cols-2 gap-2">
          {['URBAN', 'RURAL'].map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() =>
                patch({
                  areaType: mode,
                  urbanLocalBody: '',
                  ward: '',
                  subDistrict: '',
                  block: '',
                  gramPanchayat: '',
                  village: ''
                })
              }
              className={`py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold border transition ${
                loc.areaType === mode
                  ? 'bg-navy-800 text-white border-navy-800 shadow-sm'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {mode === 'URBAN' ? t('urban', lang) : t('rural', lang)}
            </button>
          ))}
        </div>
      </div>

      {loc.areaType === 'URBAN' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SearchableSelect
            label={t('selectUlb', lang)}
            value={loc.urbanLocalBody}
            disabled={!loc.district}
            onChange={(urbanLocalBody) => patch({ urbanLocalBody, ward: '' })}
            options={ulbs}
            placeholder={loc.district ? '-- Select Municipal Body --' : 'Select District first'}
            lang={lang}
            renderExtra={(u) => ` (${u.ulbType?.replace(/_/g, ' ')})`}
          />
          <SearchableSelect
            label={t('selectWard', lang)}
            value={loc.ward}
            disabled={!loc.urbanLocalBody}
            onChange={(ward) => patch({ ward })}
            options={wards}
            placeholder={loc.urbanLocalBody ? '-- Select Ward --' : 'Select ULB first'}
            lang={lang}
          />
          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1">Locality / Mohalla</label>
            <input
              type="text"
              value={loc.locality || ''}
              onChange={(e) => patch({ locality: e.target.value })}
              placeholder="e.g., Shastri Nagar Sector-3"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-civic-teal"
            />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <SearchableSelect
            label={t('selectTehsil', lang)}
            value={loc.subDistrict}
            disabled={!loc.district}
            onChange={(subDistrict) => patch({ subDistrict, block: '', gramPanchayat: '', village: '' })}
            options={subDistricts}
            placeholder="-- Select Tehsil --"
            lang={lang}
          />
          <SearchableSelect
            label={t('selectBlock', lang)}
            value={loc.block}
            disabled={!loc.district}
            onChange={(block) => patch({ block, gramPanchayat: '', village: '' })}
            options={blocks}
            placeholder="-- Select Block --"
            lang={lang}
          />
          <SearchableSelect
            label={t('selectGp', lang)}
            value={loc.gramPanchayat}
            disabled={!loc.block}
            onChange={(gramPanchayat) => patch({ gramPanchayat, village: '' })}
            options={gramPanchayats}
            placeholder="-- Select Gram Panchayat --"
            lang={lang}
          />
          <SearchableSelect
            label={t('selectVillage', lang)}
            value={loc.village}
            disabled={!loc.gramPanchayat}
            onChange={(village) => patch({ village })}
            options={villages}
            placeholder="-- Select Village --"
            lang={lang}
          />
          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1">Habitation / Majra (Optional)</label>
            <input
              type="text"
              value={loc.habitation || ''}
              onChange={(e) => patch({ habitation: e.target.value })}
              placeholder="e.g., Purva / Colony"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-civic-teal"
            />
          </div>
        </div>
      )}

      {showGpsAndPin && (
        <div className="pt-2 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1">{t('pinCode', lang)}</label>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={loc.pinCode || ''}
                onChange={(e) => {
                  setPinStatus(null);
                  patch({ pinCode: e.target.value.replace(/\D/g, '') });
                }}
                placeholder="6-digit PIN (e.g., 250004)"
                className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-civic-teal"
              />
              <button
                type="button"
                onClick={handleVerifyPin}
                className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-navy-900"
              >
                Verify PIN
              </button>
            </div>
            {pinStatus && (
              <p className={`text-xs mt-1 flex items-center gap-1 ${pinStatus.pinCodeValid ? 'text-emerald-700' : 'text-rose-600'}`}>
                {pinStatus.pinCodeValid ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                {pinStatus.pinCodeValid ? 'Valid Indian PIN format verified' : 'Invalid 6-digit Indian PIN code'}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1">GPS Detection (With Consent)</label>
            <button
              type="button"
              onClick={handleDetectGps}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-teal-50 hover:bg-teal-100 text-civic-tealDark border border-teal-200 text-xs font-semibold transition"
            >
              <Navigation className="w-4 h-4" />
              {t('detectGps', lang)}
            </button>
            {gpsStatus && <p className="text-[11px] text-slate-600 mt-1">{gpsStatus}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
