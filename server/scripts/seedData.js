import bcrypt from 'bcryptjs';
import State from '../models/State.js';
import District from '../models/District.js';
import SubDistrict from '../models/SubDistrict.js';
import Block from '../models/Block.js';
import GramPanchayat from '../models/GramPanchayat.js';
import Village from '../models/Village.js';
import UrbanLocalBody from '../models/UrbanLocalBody.js';
import Ward from '../models/Ward.js';
import Department from '../models/Department.js';
import LocalAuthority from '../models/LocalAuthority.js';
import DepartmentRoutingRule from '../models/DepartmentRoutingRule.js';
import ComplaintCategory from '../models/ComplaintCategory.js';
import EscalationPolicy from '../models/EscalationPolicy.js';
import User from '../models/User.js';
import Complaint from '../models/Complaint.js';
import ComplaintUpdate from '../models/ComplaintUpdate.js';

export const INDIA_STATES_UTS = [
  { lgdCode: '01', nameEn: 'Jammu and Kashmir', nameHi: 'जम्मू और कश्मीर', type: 'UNION_TERRITORY' },
  { lgdCode: '02', nameEn: 'Himachal Pradesh', nameHi: 'हिमाचल प्रदेश', type: 'STATE' },
  { lgdCode: '03', nameEn: 'Punjab', nameHi: 'पंजाब', type: 'STATE' },
  { lgdCode: '04', nameEn: 'Chandigarh', nameHi: 'चंडीगढ़', type: 'UNION_TERRITORY' },
  { lgdCode: '05', nameEn: 'Uttarakhand', nameHi: 'उत्तराखंड', type: 'STATE' },
  { lgdCode: '06', nameEn: 'Haryana', nameHi: 'हरियाणा', type: 'STATE' },
  { lgdCode: '07', nameEn: 'Delhi', nameHi: 'दिल्ली', type: 'UNION_TERRITORY' },
  { lgdCode: '08', nameEn: 'Rajasthan', nameHi: 'राजस्थान', type: 'STATE' },
  { lgdCode: '09', nameEn: 'Uttar Pradesh', nameHi: 'उत्तर प्रदेश', type: 'STATE' },
  { lgdCode: '10', nameEn: 'Bihar', nameHi: 'बिहार', type: 'STATE' },
  { lgdCode: '11', nameEn: 'Sikkim', nameHi: 'सिक्किम', type: 'STATE' },
  { lgdCode: '12', nameEn: 'Arunachal Pradesh', nameHi: 'अरुणाचल प्रदेश', type: 'STATE' },
  { lgdCode: '13', nameEn: 'Nagaland', nameHi: 'नागालैंड', type: 'STATE' },
  { lgdCode: '14', nameEn: 'Manipur', nameHi: 'मणिपुर', type: 'STATE' },
  { lgdCode: '15', nameEn: 'Mizoram', nameHi: 'मिजोरम', type: 'STATE' },
  { lgdCode: '16', nameEn: 'Tripura', nameHi: 'त्रिपुरा', type: 'STATE' },
  { lgdCode: '17', nameEn: 'Meghalaya', nameHi: 'मेघालय', type: 'STATE' },
  { lgdCode: '18', nameEn: 'Assam', nameHi: 'असम', type: 'STATE' },
  { lgdCode: '19', nameEn: 'West Bengal', nameHi: 'पश्चिम बंगाल', type: 'STATE' },
  { lgdCode: '20', nameEn: 'Jharkhand', nameHi: 'झारखंड', type: 'STATE' },
  { lgdCode: '21', nameEn: 'Odisha', nameHi: 'ओडिशा', type: 'STATE' },
  { lgdCode: '22', nameEn: 'Chhattisgarh', nameHi: 'छत्तीसगढ़', type: 'STATE' },
  { lgdCode: '23', nameEn: 'Madhya Pradesh', nameHi: 'मध्य प्रदेश', type: 'STATE' },
  { lgdCode: '24', nameEn: 'Gujarat', nameHi: 'गुजरात', type: 'STATE' },
  { lgdCode: '27', nameEn: 'Maharashtra', nameHi: 'महाराष्ट्र', type: 'STATE' },
  { lgdCode: '28', nameEn: 'Andhra Pradesh', nameHi: 'आंध्र प्रदेश', type: 'STATE' },
  { lgdCode: '29', nameEn: 'Karnataka', nameHi: 'कर्नाटक', type: 'STATE' },
  { lgdCode: '30', nameEn: 'Goa', nameHi: 'गोवा', type: 'STATE' },
  { lgdCode: '31', nameEn: 'Lakshadweep', nameHi: 'लक्षद्वीप', type: 'UNION_TERRITORY' },
  { lgdCode: '32', nameEn: 'Kerala', nameHi: 'केरल', type: 'STATE' },
  { lgdCode: '33', nameEn: 'Tamil Nadu', nameHi: 'तमिलनाडु', type: 'STATE' },
  { lgdCode: '34', nameEn: 'Puducherry', nameHi: 'पुदुचेरी', type: 'UNION_TERRITORY' },
  { lgdCode: '35', nameEn: 'Andaman and Nicobar Islands', nameHi: 'अंडमान और निकोबार द्वीप समूह', type: 'UNION_TERRITORY' },
  { lgdCode: '36', nameEn: 'Telangana', nameHi: 'तेलंगाना', type: 'STATE' },
  { lgdCode: '37', nameEn: 'Ladakh', nameHi: 'लद्दाख', type: 'UNION_TERRITORY' },
  { lgdCode: '38', nameEn: 'Dadra and Nagar Haveli and Daman and Diu', nameHi: 'दादरा और नगर हवेली और दमन और दीव', type: 'UNION_TERRITORY' }
];

export const CORE_DEPARTMENTS = [
  { code: 'URBAN_DEV', nameEn: 'Urban Development', nameHi: 'नगर विकास विभाग', categoryGroup: 'URBAN' },
  { code: 'MUNICIPAL_ADMIN', nameEn: 'Municipal Administration', nameHi: 'नगर निगम / पालिका प्रशासन', categoryGroup: 'URBAN' },
  { code: 'PANCHAYATI_RAJ', nameEn: 'Panchayati Raj', nameHi: 'पंचायती राज विभाग', categoryGroup: 'RURAL' },
  { code: 'RURAL_DEV', nameEn: 'Rural Development', nameHi: 'ग्राम्य विकास विभाग', categoryGroup: 'RURAL' },
  { code: 'PWD', nameEn: 'Public Works Department', nameHi: 'लोक निर्माण विभाग (PWD)', categoryGroup: 'INFRASTRUCTURE' },
  { code: 'NHAI', nameEn: 'National Highway Authorities', nameHi: 'भारतीय राष्ट्रीय राजमार्ग प्राधिकरण (NHAI)', categoryGroup: 'INFRASTRUCTURE' },
  { code: 'WATER_SUPPLY', nameEn: 'Water Supply', nameHi: 'जल आपूर्ति विभाग', categoryGroup: 'UTILITIES' },
  { code: 'PHE', nameEn: 'Public Health Engineering', nameHi: 'लोक स्वास्थ्य यांत्रिकी', categoryGroup: 'UTILITIES' },
  { code: 'JAL_NIGAM', nameEn: 'Jal Nigam / Jal Board', nameHi: 'जल निगम / जल बोर्ड', categoryGroup: 'UTILITIES' },
  { code: 'SEWERAGE_DRAINAGE', nameEn: 'Sewerage and Drainage', nameHi: 'सीवरेज और जल निकासी', categoryGroup: 'UTILITIES' },
  { code: 'ELECTRICITY', nameEn: 'Electricity Distribution', nameHi: 'विद्युत वितरण निगम', categoryGroup: 'UTILITIES' },
  { code: 'SOLID_WASTE', nameEn: 'Solid Waste Management', nameHi: 'ठोस अपशिष्ट प्रबंधन', categoryGroup: 'URBAN' },
  { code: 'SANITATION', nameEn: 'Sanitation', nameHi: 'स्वच्छता एवं सफाई विभाग', categoryGroup: 'URBAN' },
  { code: 'HEALTH', nameEn: 'State Health Department', nameHi: 'चिकित्सा एवं स्वास्थ्य विभाग', categoryGroup: 'HEALTH_EDU' },
  { code: 'EDUCATION', nameEn: 'Education Department', nameHi: 'शिक्षा विभाग', categoryGroup: 'HEALTH_EDU' },
  { code: 'HORTICULTURE', nameEn: 'Horticulture', nameHi: 'उद्यान एवं बागवानी विभाग', categoryGroup: 'ADMIN_ENV' },
  { code: 'ENVIRONMENT', nameEn: 'Environment', nameHi: 'पर्यावरण विभाग', categoryGroup: 'ADMIN_ENV' },
  { code: 'DISASTER_MGMT', nameEn: 'Disaster Management', nameHi: 'आपदा प्रबंधन विभाग', categoryGroup: 'ADMIN_ENV' },
  { code: 'DISTRICT_ADMIN', nameEn: 'District Administration', nameHi: 'जिला प्रशासन', categoryGroup: 'ADMIN_ENV' },
  { code: 'OTHER_VERIFIED', nameEn: 'Other Verified Local Authorities', nameHi: 'अन्य सत्यापित स्थानीय प्राधिकरण', categoryGroup: 'OTHER' }
];

export const COMPLAINT_CATEGORIES = [
  {
    slug: 'garbage-waste',
    nameEn: 'Garbage & Solid Waste',
    nameHi: 'कचरा और ठोस अपशिष्ट',
    iconName: 'Trash2',
    requiresOwnershipClarification: false,
    defaultUrgencyWeight: 3,
    subcategories: [
      { slug: 'uncollected-garbage', nameEn: 'Uncollected Garbage Dump', nameHi: 'कचरा न उठना' },
      { slug: 'overflowing-bin', nameEn: 'Overflowing Public Dustbin', nameHi: 'ओवरफ्लो कूड़ेदान' },
      { slug: 'no-street-sweeping', nameEn: 'Lack of Street Sweeping', nameHi: 'सड़क सफाई न होना' }
    ]
  },
  {
    slug: 'road-damage',
    nameEn: 'Road Damage & Potholes',
    nameHi: 'सड़क क्षति और गड्ढे',
    iconName: 'Route',
    requiresOwnershipClarification: true,
    defaultUrgencyWeight: 3,
    subcategories: [
      { slug: 'potholes', nameEn: 'Deep Potholes / Broken Surface', nameHi: 'गहरे गड्ढे' },
      { slug: 'highway-damage', nameEn: 'Highway Barrier / Surface Hazard', nameHi: 'राजमार्ग क्षति' },
      { slug: 'waterlogged-road', nameEn: 'Waterlogged / Damaged Lane', nameHi: 'जलभराव व टूटी गली' }
    ]
  },
  {
    slug: 'streetlight',
    nameEn: 'Streetlights & Public Lighting',
    nameHi: 'स्ट्रीट लाइट समस्या',
    iconName: 'Lightbulb',
    requiresOwnershipClarification: true,
    defaultUrgencyWeight: 2,
    subcategories: [
      { slug: 'non-functional-light', nameEn: 'Non-Functional Streetlight', nameHi: 'बंद स्ट्रीट लाइट' },
      { slug: 'damaged-pole', nameEn: 'Leaning or Damaged Light Pole', nameHi: 'टूटा या झुका खंभा' }
    ]
  },
  {
    slug: 'water-supply',
    nameEn: 'Drinking Water Supply & Leakage',
    nameHi: 'पेयजल आपूर्ति और रिसाव',
    iconName: 'Droplets',
    requiresOwnershipClarification: false,
    defaultUrgencyWeight: 4,
    subcategories: [
      { slug: 'no-water-supply', nameEn: 'Irregular / No Water Supply', nameHi: 'पानी न आना' },
      { slug: 'pipeline-leak', nameEn: 'Broken Pipeline / Leakage', nameHi: 'पाइपलाइन रिसाव' },
      { slug: 'contaminated-water', nameEn: 'Contaminated Drinking Water', nameHi: 'दूषित पेयजल' },
      { slug: 'handpump-repair', nameEn: 'Public Handpump Repair', nameHi: 'हैंडपंप मरम्मत' }
    ]
  },
  {
    slug: 'sewerage-drainage',
    nameEn: 'Sewerage & Drainage',
    nameHi: 'सीवर और नाली जाम',
    iconName: 'Waves',
    requiresOwnershipClarification: false,
    defaultUrgencyWeight: 4,
    subcategories: [
      { slug: 'blocked-drain', nameEn: 'Blocked / Overflowing Drain', nameHi: 'जाम या उफनती नाली' },
      { slug: 'open-manhole', nameEn: 'Open or Broken Manhole', nameHi: 'खुला मैनहोल' }
    ]
  },
  {
    slug: 'electricity',
    nameEn: 'Electricity & Power Distribution',
    nameHi: 'विद्युत एवं बिजली आपूर्ति',
    iconName: 'Zap',
    requiresOwnershipClarification: false,
    defaultUrgencyWeight: 5,
    subcategories: [
      { slug: 'power-outage', nameEn: 'Prolonged Power Outage', nameHi: 'बिजली कटौती' },
      { slug: 'transformer-fault', nameEn: 'Transformer Fault / Sparking', nameHi: 'ट्रांसफार्मर खराबी' },
      { slug: 'loose-wire', nameEn: 'Hanging / Live Overhead Wire', nameHi: 'लटकता बिजली तार' }
    ]
  },
  {
    slug: 'public-health',
    nameEn: 'Public Health & Clinics',
    nameHi: 'जन स्वास्थ्य एवं चिकित्सालय',
    iconName: 'HeartPulse',
    requiresOwnershipClarification: false,
    defaultUrgencyWeight: 4,
    subcategories: [
      { slug: 'phc-chc-facility', nameEn: 'PHC / CHC Infrastructure Issue', nameHi: 'स्वास्थ्य केंद्र समस्या' },
      { slug: 'vector-fogging', nameEn: 'Mosquito / Vector Control Required', nameHi: 'मच्छर रोकथाम / फॉगिंग' }
    ]
  },
  {
    slug: 'education',
    nameEn: 'Public Schools & Education',
    nameHi: 'सरकारी विद्यालय एवं शिक्षा',
    iconName: 'GraduationCap',
    requiresOwnershipClarification: false,
    defaultUrgencyWeight: 3,
    subcategories: [
      { slug: 'school-infrastructure', nameEn: 'School Building / Toilet / Water', nameHi: 'विद्यालय भवन / शौचालय' }
    ]
  },
  {
    slug: 'parks-horticulture',
    nameEn: 'Parks, Trees & Environment',
    nameHi: 'पार्क, वृक्ष और पर्यावरण',
    iconName: 'Trees',
    requiresOwnershipClarification: false,
    defaultUrgencyWeight: 2,
    subcategories: [
      { slug: 'fallen-tree', nameEn: 'Fallen / Hazardous Tree', nameHi: 'गिरा हुआ पेड़' },
      { slug: 'park-maintenance', nameEn: 'Public Park Maintenance', nameHi: 'पार्क रखरखाव' }
    ]
  }
];

export async function seedDatabase({ reset = false } = {}) {
  if (reset) {
    await Promise.all([
      ComplaintUpdate.deleteMany({}),
      Complaint.deleteMany({}),
      DepartmentRoutingRule.deleteMany({}),
      EscalationPolicy.deleteMany({}),
      LocalAuthority.deleteMany({}),
      Department.deleteMany({}),
      ComplaintCategory.deleteMany({}),
      Ward.deleteMany({}),
      UrbanLocalBody.deleteMany({}),
      Village.deleteMany({}),
      GramPanchayat.deleteMany({}),
      Block.deleteMany({}),
      SubDistrict.deleteMany({}),
      District.deleteMany({}),
      State.deleteMany({}),
      User.deleteMany({})
    ]);
  }

  // 1. Seed 28 States + 8 UTs
  const stateMap = {};
  for (const s of INDIA_STATES_UTS) {
    const doc = await State.findOneAndUpdate(
      { lgdCode: s.lgdCode },
      { ...s, verificationStatus: 'verified', datasetVersion: 'lgd-2026-core', sourceUrl: 'https://lgdirectory.gov.in/' },
      { upsert: true, new: true }
    );
    stateMap[s.lgdCode] = doc;
  }

  const upState = stateMap['09'];
  const delhiState = stateMap['07'];
  const mhState = stateMap['27'];

  // 2. Seed Districts (UP Pilot + reference districts for multi-state filtering)
  const districtSeeds = [
    {
      lgdCode: '169',
      state: upState._id,
      stateLgdCode: '09',
      nameEn: 'Meerut',
      nameHi: 'मेरठ',
      censusCode: '138',
      centerPoint: { type: 'Point', coordinates: [77.7064, 28.9845] },
      verificationStatus: 'verified'
    },
    {
      lgdCode: '167',
      state: upState._id,
      stateLgdCode: '09',
      nameEn: 'Lucknow',
      nameHi: 'लखनऊ',
      censusCode: '157',
      centerPoint: { type: 'Point', coordinates: [80.9462, 26.8467] },
      verificationStatus: 'verified'
    },
    {
      lgdCode: '156',
      state: upState._id,
      stateLgdCode: '09',
      nameEn: 'Ghaziabad',
      nameHi: 'गाज़ियाबाद',
      censusCode: '140',
      centerPoint: { type: 'Point', coordinates: [77.4538, 28.6692] },
      verificationStatus: 'verified'
    },
    {
      lgdCode: '197',
      state: upState._id,
      stateLgdCode: '09',
      nameEn: 'Varanasi',
      nameHi: 'वाराणसी',
      censusCode: '197',
      centerPoint: { type: 'Point', coordinates: [82.9739, 25.3176] },
      verificationStatus: 'verified'
    },
    {
      lgdCode: '95',
      state: delhiState._id,
      stateLgdCode: '07',
      nameEn: 'New Delhi',
      nameHi: 'नई दिल्ली',
      centerPoint: { type: 'Point', coordinates: [77.209, 28.6139] },
      verificationStatus: 'pilot_seed'
    },
    {
      lgdCode: '490',
      state: mhState._id,
      stateLgdCode: '27',
      nameEn: 'Pune',
      nameHi: 'पुणे',
      centerPoint: { type: 'Point', coordinates: [73.8567, 18.5204] },
      verificationStatus: 'pilot_seed'
    }
  ];

  const districtMap = {};
  for (const d of districtSeeds) {
    const doc = await District.findOneAndUpdate({ lgdCode: d.lgdCode }, d, { upsert: true, new: true });
    districtMap[d.nameEn] = doc;
  }

  const meerutDistrict = districtMap['Meerut'];
  const lucknowDistrict = districtMap['Lucknow'];

  // 3. Meerut 3 Tehsils (Verified from meerut.nic.in)
  const tehsilSeeds = [
    { lgdCode: '00734', nameEn: 'Meerut', nameHi: 'मेरठ तहसील', localTerm: 'Tehsil' },
    { lgdCode: '00735', nameEn: 'Mawana', nameHi: 'मवाना तहसील', localTerm: 'Tehsil' },
    { lgdCode: '00733', nameEn: 'Sardhana', nameHi: 'सरधना तहसील', localTerm: 'Tehsil' }
  ];

  const tehsilMap = {};
  for (const t of tehsilSeeds) {
    const doc = await SubDistrict.findOneAndUpdate(
      { lgdCode: t.lgdCode },
      {
        ...t,
        state: upState._id,
        district: meerutDistrict._id,
        verificationStatus: 'verified',
        sourceUrl: 'https://meerut.nic.in/'
      },
      { upsert: true, new: true }
    );
    tehsilMap[t.nameEn] = doc;
  }

  // 4. Meerut 12 Development Blocks (Verified from meerut.nic.in)
  const blockSeeds = [
    { lgdCode: 'BLK-09-169-01', nameEn: 'Meerut', nameHi: 'मेरठ ब्लॉक', tehsils: ['Meerut'] },
    { lgdCode: 'BLK-09-169-02', nameEn: 'Jaani', nameHi: 'जानी खुर्द', tehsils: ['Meerut'] },
    { lgdCode: 'BLK-09-169-03', nameEn: 'Kharkhoda', nameHi: 'खरखौदा', tehsils: ['Meerut'] },
    { lgdCode: 'BLK-09-169-04', nameEn: 'Machra', nameHi: 'माछरा', tehsils: ['Meerut', 'Mawana'] },
    { lgdCode: 'BLK-09-169-05', nameEn: 'Rajpura', nameHi: 'राजपुरा', tehsils: ['Meerut'] },
    { lgdCode: 'BLK-09-169-06', nameEn: 'Rohta', nameHi: 'रोहटा', tehsils: ['Meerut'] },
    { lgdCode: 'BLK-09-169-07', nameEn: 'Mawana', nameHi: 'मवाना', tehsils: ['Mawana'] },
    { lgdCode: 'BLK-09-169-08', nameEn: 'Hastinapur', nameHi: 'हस्तिनापुर', tehsils: ['Mawana'] },
    { lgdCode: 'BLK-09-169-09', nameEn: 'Parikshitgarh', nameHi: 'परीक्षितगढ़', tehsils: ['Mawana'] },
    { lgdCode: 'BLK-09-169-10', nameEn: 'Sardhana', nameHi: 'सरधना', tehsils: ['Sardhana'] },
    { lgdCode: 'BLK-09-169-11', nameEn: 'Daurala', nameHi: 'दौराला', tehsils: ['Sardhana'] },
    { lgdCode: 'BLK-09-169-12', nameEn: 'Saroorpur', nameHi: 'सरूरपुर', tehsils: ['Sardhana'] }
  ];

  const blockMap = {};
  for (const b of blockSeeds) {
    const doc = await Block.findOneAndUpdate(
      { lgdCode: b.lgdCode },
      {
        lgdCode: b.lgdCode,
        nameEn: b.nameEn,
        nameHi: b.nameHi,
        state: upState._id,
        district: meerutDistrict._id,
        subDistricts: b.tehsils.map((tName) => tehsilMap[tName]._id),
        verificationStatus: 'verified',
        sourceUrl: 'https://meerut.nic.in/'
      },
      { upsert: true, new: true }
    );
    blockMap[b.nameEn] = doc;
  }

  // 5. Pilot Gram Panchayats & Villages in Meerut (tagged pilot_seed until full LGD CSV import)
  const gpSeeds = [
    { lgdCode: 'GP-MRT-001', nameEn: 'Daurala Dehat', nameHi: 'दौराला देहात', block: 'Daurala' },
    { lgdCode: 'GP-MRT-002', nameEn: 'Sakoti Tanda', nameHi: 'सकौती टांडा', block: 'Daurala' },
    { lgdCode: 'GP-MRT-003', nameEn: 'Kaseru Buxar', nameHi: 'कसेरू बक्सर', block: 'Rajpura' },
    { lgdCode: 'GP-MRT-004', nameEn: 'Siwaya Jamalullapur', nameHi: 'सिवाया जमालुल्लापुर', block: 'Daurala' },
    { lgdCode: 'GP-MRT-005', nameEn: 'Pootha', nameHi: 'पूठा', block: 'Meerut' },
    { lgdCode: 'GP-MRT-006', nameEn: 'Bhola Jhal', nameHi: 'भोला झाल', block: 'Jaani' }
  ];

  const gpMap = {};
  for (const g of gpSeeds) {
    const doc = await GramPanchayat.findOneAndUpdate(
      { lgdCode: g.lgdCode },
      {
        lgdCode: g.lgdCode,
        nameEn: g.nameEn,
        nameHi: g.nameHi,
        state: upState._id,
        district: meerutDistrict._id,
        block: blockMap[g.block]._id,
        verificationStatus: 'pilot_seed',
        sourceUrl: 'https://lgdirectory.gov.in/'
      },
      { upsert: true, new: true }
    );
    gpMap[g.nameEn] = doc;
  }

  const villageSeeds = [
    { lgdCode: 'VIL-MRT-001', nameEn: 'Daurala Village', nameHi: 'दौराला ग्राम', gp: 'Daurala Dehat', block: 'Daurala', tehsil: 'Sardhana', pinCode: '250221' },
    { lgdCode: 'VIL-MRT-002', nameEn: 'Sakoti', nameHi: 'सकौती', gp: 'Sakoti Tanda', block: 'Daurala', tehsil: 'Sardhana', pinCode: '250223' },
    { lgdCode: 'VIL-MRT-003', nameEn: 'Kaseru Buxar', nameHi: 'कसेरू बक्सर', gp: 'Kaseru Buxar', block: 'Rajpura', tehsil: 'Meerut', pinCode: '250001' },
    { lgdCode: 'VIL-MRT-004', nameEn: 'Siwaya', nameHi: 'सिवाया', gp: 'Siwaya Jamalullapur', block: 'Daurala', tehsil: 'Sardhana', pinCode: '250110' },
    { lgdCode: 'VIL-MRT-005', nameEn: 'Pootha', nameHi: 'पूठा', gp: 'Pootha', block: 'Meerut', tehsil: 'Meerut', pinCode: '250103' },
    { lgdCode: 'VIL-MRT-006', nameEn: 'Bhola', nameHi: 'भोला', gp: 'Bhola Jhal', block: 'Jaani', tehsil: 'Meerut', pinCode: '250502' }
  ];

  const villageMap = {};
  for (const v of villageSeeds) {
    const doc = await Village.findOneAndUpdate(
      { lgdCode: v.lgdCode },
      {
        lgdCode: v.lgdCode,
        nameEn: v.nameEn,
        nameHi: v.nameHi,
        state: upState._id,
        district: meerutDistrict._id,
        subDistrict: tehsilMap[v.tehsil]._id,
        block: blockMap[v.block]._id,
        gramPanchayat: gpMap[v.gp]._id,
        pinCode: v.pinCode,
        verificationStatus: 'pilot_seed',
        sourceUrl: 'https://lgdirectory.gov.in/'
      },
      { upsert: true, new: true }
    );
    villageMap[v.nameEn] = doc;
  }

  // 6. Meerut Urban Local Bodies (Verified from meerut.nic.in & meerutnagarnigam.com)
  const ulbSeeds = [
    { lgdCode: 'ULB-249501', nameEn: 'Nagar Nigam Meerut', nameHi: 'नगर निगम मेरठ', ulbType: 'MUNICIPAL_CORPORATION', totalWards: 90, portalUrl: 'https://www.meerutnagarnigam.com/' },
    { lgdCode: 'ULB-249502', nameEn: 'Nagar Palika Parishad Sardhana', nameHi: 'नगर पालिका परिषद सरधना', ulbType: 'MUNICIPAL_COUNCIL', portalUrl: 'https://meerut.nic.in/' },
    { lgdCode: 'ULB-249503', nameEn: 'Nagar Palika Parishad Mawana', nameHi: 'नगर पालिका परिषद मवाना', ulbType: 'MUNICIPAL_COUNCIL', portalUrl: 'https://meerut.nic.in/' },
    { lgdCode: 'ULB-249504', nameEn: 'Nagar Panchayat Karnawal', nameHi: 'नगर पंचायत करनावल', ulbType: 'NAGAR_PANCHAYAT', portalUrl: 'https://meerut.nic.in/' },
    { lgdCode: 'ULB-249505', nameEn: 'Nagar Panchayat Parikshitgarh', nameHi: 'नगर पंचायत परीक्षितगढ़', ulbType: 'NAGAR_PANCHAYAT', portalUrl: 'https://meerut.nic.in/' },
    { lgdCode: 'ULB-249506', nameEn: 'Nagar Panchayat Lawad', nameHi: 'नगर पंचायत लावड़', ulbType: 'NAGAR_PANCHAYAT', portalUrl: 'https://meerut.nic.in/' },
    { lgdCode: 'ULB-249507', nameEn: 'Nagar Panchayat Hastinapur', nameHi: 'नगर पंचायत हस्तिनापुर', ulbType: 'NAGAR_PANCHAYAT', portalUrl: 'https://meerut.nic.in/' },
    { lgdCode: 'ULB-249508', nameEn: 'Nagar Panchayat Siwal Khas', nameHi: 'नगर पंचायत सिवाल खास', ulbType: 'NAGAR_PANCHAYAT', portalUrl: 'https://meerut.nic.in/' },
    { lgdCode: 'ULB-249509', nameEn: 'Nagar Panchayat Behsuma', nameHi: 'नगर पंचायत बहसूमा', ulbType: 'NAGAR_PANCHAYAT', portalUrl: 'https://meerut.nic.in/' }
  ];

  const ulbMap = {};
  for (const u of ulbSeeds) {
    const doc = await UrbanLocalBody.findOneAndUpdate(
      { lgdCode: u.lgdCode },
      { ...u, state: upState._id, district: meerutDistrict._id, verificationStatus: 'verified', sourceUrl: u.portalUrl },
      { upsert: true, new: true }
    );
    ulbMap[u.nameEn] = doc;
  }

  // Sample Wards for Nagar Nigam Meerut (from verified ward list references)
  const nnm = ulbMap['Nagar Nigam Meerut'];
  const wardSeeds = [
    { wardNumber: 1, nameEn: 'Nai Basti Lallapura', nameHi: 'नई बस्ती लल्लापुरा', pinCode: '250002' },
    { wardNumber: 2, nameEn: 'Maliyana', nameHi: 'मलियाना', pinCode: '250002' },
    { wardNumber: 3, nameEn: 'Bhagwatpura', nameHi: 'भगवतपुरा', pinCode: '250002' },
    { wardNumber: 4, nameEn: 'Shergarhi', nameHi: 'शेरगढ़ी', pinCode: '250004' },
    { wardNumber: 5, nameEn: 'Shivlokpuri', nameHi: 'शिवलोकपुरी', pinCode: '250002' },
    { wardNumber: 6, nameEn: 'Mohakampur', nameHi: 'मोहकमपुर', pinCode: '250002' },
    { wardNumber: 7, nameEn: 'Pallavpuram / Pilna Sofipur', nameHi: 'पल्लवपुरम / सोफीपुर', pinCode: '250110' },
    { wardNumber: 8, nameEn: 'Lisari', nameHi: 'लिसाड़ी', pinCode: '250002' },
    { wardNumber: 14, nameEn: 'Jagriti Vihar Sector-8', nameHi: 'जागृति विहार सेक्टर-8', pinCode: '250004' },
    { wardNumber: 15, nameEn: 'Multan Nagar', nameHi: 'मुल्तान नगर', pinCode: '250002' },
    { wardNumber: 22, nameEn: 'Shastri Nagar', nameHi: 'शास्त्री नगर', pinCode: '250004' },
    { wardNumber: 35, nameEn: 'Kanker Khera', nameHi: 'कंकरखेड़ा', pinCode: '250001' }
  ];

  const wardMap = {};
  for (const w of wardSeeds) {
    const doc = await Ward.findOneAndUpdate(
      { urbanLocalBody: nnm._id, wardNumber: w.wardNumber },
      {
        ...w,
        lgdCode: `WARD-249501-${w.wardNumber}`,
        state: upState._id,
        district: meerutDistrict._id,
        urbanLocalBody: nnm._id,
        verificationStatus: 'pilot_seed',
        sourceUrl: 'https://www.meerutnagarnigam.com/'
      },
      { upsert: true, new: true }
    );
    wardMap[w.wardNumber] = doc;
  }

  // 7. Seed Departments & Categories
  const deptMap = {};
  for (const dept of CORE_DEPARTMENTS) {
    const doc = await Department.findOneAndUpdate({ code: dept.code }, dept, { upsert: true, new: true });
    deptMap[dept.code] = doc;
  }

  for (const cat of COMPLAINT_CATEGORIES) {
    await ComplaintCategory.findOneAndUpdate({ slug: cat.slug }, cat, { upsert: true, new: true });
  }

  // 8. Seed Local Authorities for Meerut
  const authoritySeeds = [
    {
      code: 'NNM_SANITATION',
      nameEn: 'Meerut Nagar Nigam – Health & Sanitation Dept',
      nameHi: 'नगर निगम मेरठ – स्वास्थ्य एवं स्वच्छता विभाग',
      department: deptMap.SANITATION._id,
      areaScope: 'URBAN',
      urbanLocalBody: nnm._id,
      officialPortalUrl: 'https://www.meerutnagarnigam.com/',
      helpline: '1969'
    },
    {
      code: 'NNM_WATER_WORKS',
      nameEn: 'Meerut Nagar Nigam – Water Works (Jal Kal)',
      nameHi: 'नगर निगम मेरठ – जलकल विभाग',
      department: deptMap.WATER_SUPPLY._id,
      areaScope: 'URBAN',
      urbanLocalBody: nnm._id,
      officialPortalUrl: 'https://www.meerutnagarnigam.com/'
    },
    {
      code: 'NNM_STREETLIGHT',
      nameEn: 'Meerut Nagar Nigam – Street Light Dept',
      nameHi: 'नगर निगम मेरठ – पथ प्रकाश विभाग',
      department: deptMap.MUNICIPAL_ADMIN._id,
      areaScope: 'URBAN',
      urbanLocalBody: nnm._id,
      officialPortalUrl: 'https://www.meerutnagarnigam.com/'
    },
    {
      code: 'NNM_ENGINEERING',
      nameEn: 'Meerut Nagar Nigam – Municipal Engineering Dept',
      nameHi: 'नगर निगम मेरठ – निर्माण विभाग',
      department: deptMap.MUNICIPAL_ADMIN._id,
      areaScope: 'URBAN',
      urbanLocalBody: nnm._id,
      officialPortalUrl: 'https://www.meerutnagarnigam.com/'
    },
    {
      code: 'NNM_HORTICULTURE',
      nameEn: 'Meerut Nagar Nigam – Garden & Horticulture Dept',
      nameHi: 'नगर निगम मेरठ – उद्यान विभाग',
      department: deptMap.HORTICULTURE._id,
      areaScope: 'URBAN',
      urbanLocalBody: nnm._id,
      officialPortalUrl: 'https://www.meerutnagarnigam.com/'
    },
    {
      code: 'UP_PWD_MEERUT',
      nameEn: 'UP Public Works Department (PWD) – Meerut Division',
      nameHi: 'उत्तर प्रदेश लोक निर्माण विभाग – मेरठ',
      department: deptMap.PWD._id,
      areaScope: 'BOTH',
      officialPortalUrl: 'http://uppwd.gov.in/'
    },
    {
      code: 'NHAI_MEERUT',
      nameEn: 'NHAI Project Implementation Unit – Meerut',
      nameHi: 'भारतीय राष्ट्रीय राजमार्ग प्राधिकरण (NHAI) – मेरठ',
      department: deptMap.NHAI._id,
      areaScope: 'BOTH',
      officialPortalUrl: 'https://nhai.gov.in/',
      helpline: '1033'
    },
    {
      code: 'PVVNL_MEERUT',
      nameEn: 'PVVNL (Paschimanchal Vidyut Vitran Nigam Ltd.) – Meerut',
      nameHi: 'पीवीवीएनएल (विद्युत वितरण) – मेरठ',
      department: deptMap.ELECTRICITY._id,
      areaScope: 'BOTH',
      officialPortalUrl: 'https://www.pvvnl.org/'
    },
    {
      code: 'UP_JAL_NIGAM_MEERUT',
      nameEn: 'UP Jal Nigam – Meerut',
      nameHi: 'उ.प्र. जल निगम – मेरठ',
      department: deptMap.JAL_NIGAM._id,
      areaScope: 'BOTH',
      officialPortalUrl: 'https://upjn.co.in/'
    },
    {
      code: 'PRI_MEERUT',
      nameEn: 'District Panchayati Raj Office (DPRO) – Meerut',
      nameHi: 'जिला पंचायत राज अधिकारी – मेरठ',
      department: deptMap.PANCHAYATI_RAJ._id,
      areaScope: 'RURAL',
      officialPortalUrl: 'https://panchayatiraj.up.nic.in/'
    },
    {
      code: 'UP_HEALTH_MEERUT',
      nameEn: 'Chief Medical Officer (CMO) / UP Health – Meerut',
      nameHi: 'मुख्य चिकित्सा अधिकारी – मेरठ',
      department: deptMap.HEALTH._id,
      areaScope: 'BOTH',
      officialPortalUrl: 'https://up-health.in/',
      helpline: '1800-180-1900'
    },
    {
      code: 'UP_EDU_MEERUT',
      nameEn: 'District Basic / Secondary Education Office – Meerut',
      nameHi: 'जिला शिक्षा विभाग – मेरठ',
      department: deptMap.EDUCATION._id,
      areaScope: 'BOTH',
      officialPortalUrl: 'https://meerut.nic.in/'
    },
    {
      code: 'DM_MEERUT',
      nameEn: 'District Collectorate / IGRS Nodal Cell – Meerut',
      nameHi: 'जिलाधिकारी कार्यालय / जनसुनवाई सेल – मेरठ',
      department: deptMap.DISTRICT_ADMIN._id,
      areaScope: 'BOTH',
      officialPortalUrl: 'https://meerut.nic.in/'
    }
  ];

  const authMap = {};
  for (const a of authoritySeeds) {
    const doc = await LocalAuthority.findOneAndUpdate(
      { code: a.code },
      { ...a, state: upState._id, district: meerutDistrict._id, verificationStatus: 'verified' },
      { upsert: true, new: true }
    );
    authMap[a.code] = doc;
  }

  // 9. Seed Routing Rules
  const ruleSeeds = [
    {
      name: 'Meerut Urban – Garbage & Solid Waste -> NNM Health & Sanitation',
      areaType: 'URBAN',
      categorySlug: 'garbage-waste',
      infrastructureOwnership: 'DEFAULT',
      department: deptMap.SANITATION._id,
      localAuthority: authMap.NNM_SANITATION._id,
      confidenceLevel: 'HIGH',
      officialSourceUrl: 'https://www.meerutnagarnigam.com/',
      priorityOrder: 10
    },
    {
      name: 'Meerut Rural – Garbage & Sanitation -> Panchayati Raj / Gram Panchayat',
      areaType: 'RURAL',
      categorySlug: 'garbage-waste',
      infrastructureOwnership: 'DEFAULT',
      department: deptMap.PANCHAYATI_RAJ._id,
      localAuthority: authMap.PRI_MEERUT._id,
      confidenceLevel: 'HIGH',
      officialSourceUrl: 'https://panchayatiraj.up.nic.in/',
      priorityOrder: 10
    },
    {
      name: 'Meerut Urban – Municipal Road Damage -> NNM Engineering',
      areaType: 'URBAN',
      categorySlug: 'road-damage',
      infrastructureOwnership: 'MUNICIPAL',
      department: deptMap.MUNICIPAL_ADMIN._id,
      localAuthority: authMap.NNM_ENGINEERING._id,
      confidenceLevel: 'HIGH',
      officialSourceUrl: 'https://www.meerutnagarnigam.com/',
      priorityOrder: 10
    },
    {
      name: 'Meerut – National Highway Damage -> NHAI',
      areaType: 'BOTH',
      categorySlug: 'road-damage',
      infrastructureOwnership: 'NHAI',
      department: deptMap.NHAI._id,
      localAuthority: authMap.NHAI_MEERUT._id,
      confidenceLevel: 'HIGH',
      officialSourceUrl: 'https://nhai.gov.in/',
      priorityOrder: 5
    },
    {
      name: 'Meerut – State Highway / PWD Road -> UP PWD',
      areaType: 'BOTH',
      categorySlug: 'road-damage',
      infrastructureOwnership: 'PWD_STATE',
      department: deptMap.PWD._id,
      localAuthority: authMap.UP_PWD_MEERUT._id,
      confidenceLevel: 'HIGH',
      officialSourceUrl: 'http://uppwd.gov.in/',
      priorityOrder: 8
    },
    {
      name: 'Meerut Rural – Panchayat Road Damage -> DPRO / Panchayati Raj',
      areaType: 'RURAL',
      categorySlug: 'road-damage',
      infrastructureOwnership: 'PANCHAYAT',
      department: deptMap.PANCHAYATI_RAJ._id,
      localAuthority: authMap.PRI_MEERUT._id,
      confidenceLevel: 'HIGH',
      officialSourceUrl: 'https://panchayatiraj.up.nic.in/',
      priorityOrder: 10
    },
    {
      name: 'Meerut Urban – Municipal Streetlight -> NNM Street Light Dept',
      areaType: 'URBAN',
      categorySlug: 'streetlight',
      infrastructureOwnership: 'MUNICIPAL',
      department: deptMap.MUNICIPAL_ADMIN._id,
      localAuthority: authMap.NNM_STREETLIGHT._id,
      confidenceLevel: 'HIGH',
      officialSourceUrl: 'https://www.meerutnagarnigam.com/',
      priorityOrder: 10
    },
    {
      name: 'Meerut Rural – Village Streetlight -> Panchayati Raj (Needs confirmation)',
      areaType: 'RURAL',
      categorySlug: 'streetlight',
      infrastructureOwnership: 'PANCHAYAT',
      department: deptMap.PANCHAYATI_RAJ._id,
      localAuthority: authMap.PRI_MEERUT._id,
      confidenceLevel: 'MEDIUM',
      officialSourceUrl: 'https://panchayatiraj.up.nic.in/',
      priorityOrder: 15,
      notes: 'Rural lighting may belong to Gram Panchayat solar scheme or PVVNL feeder pole.'
    },
    {
      name: 'Meerut Urban – Water Supply -> NNM Water Works (Jal Kal)',
      areaType: 'URBAN',
      categorySlug: 'water-supply',
      infrastructureOwnership: 'DEFAULT',
      department: deptMap.WATER_SUPPLY._id,
      localAuthority: authMap.NNM_WATER_WORKS._id,
      confidenceLevel: 'HIGH',
      officialSourceUrl: 'https://www.meerutnagarnigam.com/',
      priorityOrder: 10
    },
    {
      name: 'Meerut Rural – Drinking Water -> UP Jal Nigam (Rural) / GP',
      areaType: 'RURAL',
      categorySlug: 'water-supply',
      infrastructureOwnership: 'DEFAULT',
      department: deptMap.JAL_NIGAM._id,
      localAuthority: authMap.UP_JAL_NIGAM_MEERUT._id,
      confidenceLevel: 'MEDIUM',
      officialSourceUrl: 'https://upjn.co.in/',
      priorityOrder: 12,
      notes: 'Piped schemes route to UP Jal Nigam; local handpump repairs may require Gram Panchayat coordination.'
    },
    {
      name: 'Meerut Urban – Sewerage & Drainage -> NNM Sanitation / Jal Nigam',
      areaType: 'URBAN',
      categorySlug: 'sewerage-drainage',
      infrastructureOwnership: 'DEFAULT',
      department: deptMap.SEWERAGE_DRAINAGE._id,
      localAuthority: authMap.NNM_SANITATION._id,
      confidenceLevel: 'MEDIUM',
      officialSourceUrl: 'https://www.meerutnagarnigam.com/',
      priorityOrder: 15,
      notes: 'Roadside drains handled by Nagar Nigam; trunk sewer lines may require UP Jal Nigam confirmation.'
    },
    {
      name: 'Meerut Rural – Drainage -> Gram Panchayat / Panchayati Raj',
      areaType: 'RURAL',
      categorySlug: 'sewerage-drainage',
      infrastructureOwnership: 'DEFAULT',
      department: deptMap.PANCHAYATI_RAJ._id,
      localAuthority: authMap.PRI_MEERUT._id,
      confidenceLevel: 'HIGH',
      officialSourceUrl: 'https://panchayatiraj.up.nic.in/',
      priorityOrder: 10
    },
    {
      name: 'Meerut Urban/Rural – Electricity -> PVVNL Meerut',
      areaType: 'BOTH',
      categorySlug: 'electricity',
      infrastructureOwnership: 'DEFAULT',
      department: deptMap.ELECTRICITY._id,
      localAuthority: authMap.PVVNL_MEERUT._id,
      confidenceLevel: 'HIGH',
      officialSourceUrl: 'https://www.pvvnl.org/',
      priorityOrder: 5
    },
    {
      name: 'Meerut – Public Health -> UP Health Dept (CMO Meerut)',
      areaType: 'BOTH',
      categorySlug: 'public-health',
      infrastructureOwnership: 'DEFAULT',
      department: deptMap.HEALTH._id,
      localAuthority: authMap.UP_HEALTH_MEERUT._id,
      confidenceLevel: 'HIGH',
      officialSourceUrl: 'https://up-health.in/',
      priorityOrder: 10
    },
    {
      name: 'Meerut – Schools -> District Education Office',
      areaType: 'BOTH',
      categorySlug: 'education',
      infrastructureOwnership: 'DEFAULT',
      department: deptMap.EDUCATION._id,
      localAuthority: authMap.UP_EDU_MEERUT._id,
      confidenceLevel: 'HIGH',
      officialSourceUrl: 'https://meerut.nic.in/',
      priorityOrder: 10
    },
    {
      name: 'Meerut Urban – Parks & Trees -> NNM Horticulture',
      areaType: 'URBAN',
      categorySlug: 'parks-horticulture',
      infrastructureOwnership: 'DEFAULT',
      department: deptMap.HORTICULTURE._id,
      localAuthority: authMap.NNM_HORTICULTURE._id,
      confidenceLevel: 'HIGH',
      officialSourceUrl: 'https://www.meerutnagarnigam.com/',
      priorityOrder: 10
    }
  ];

  for (const r of ruleSeeds) {
    await DepartmentRoutingRule.findOneAndUpdate(
      { name: r.name },
      { ...r, state: upState._id, district: meerutDistrict._id, verificationStatus: 'APPROVED', isActive: true },
      { upsert: true, new: true }
    );
  }

  // 10. Seed Configurable Escalation Policies
  const policySeeds = [
    {
      name: 'Electricity Urgent Safety Target (24h Internal)',
      state: upState._id,
      department: deptMap.ELECTRICITY._id,
      categorySlug: 'electricity',
      targetHours: 24,
      isInternalTarget: true,
      statutoryBasis: 'Internal JanSamasya rapid-response safety target (not a statutory mandate)'
    },
    {
      name: 'Sanitation & Water Supply Target (72h Internal)',
      state: upState._id,
      categorySlug: 'water-supply',
      targetHours: 72,
      isInternalTarget: true,
      statutoryBasis: 'Internal JanSamasya essential civic service target (72 hours)'
    },
    {
      name: 'UP IGRS / Jansunwai Reference Window (15 Days / 360h)',
      state: upState._id,
      targetHours: 360,
      isInternalTarget: false,
      statutoryBasis: 'Aligned with UP Jansunwai-IGRS primary administrative disposal guideline (15 days)'
    },
    {
      name: 'National CPGRAMS Reference Window (21 Days / 504h)',
      targetHours: 504,
      isInternalTarget: false,
      statutoryBasis: 'Aligned with DARPG CPGRAMS 21-day national grievance redressal guideline'
    }
  ];

  for (const p of policySeeds) {
    await EscalationPolicy.findOneAndUpdate({ name: p.name }, p, { upsert: true, new: true });
  }

  // 11. Seed Pilot Accounts (Non-real test identities)
  const demoPasswordHash = await bcrypt.hash('JanSamasya@2026', 10);

  const userSeeds = [
    {
      name: 'Aarav Verma (Pilot Citizen)',
      email: 'citizen.pilot@jansamasya.local',
      phone: '9000000001',
      role: 'CITIZEN',
      preferredLanguage: 'en',
      passwordHash: demoPasswordHash
    },
    {
      name: 'Rajesh Sharma (NNM Sanitation Officer)',
      email: 'officer.nnm@jansamasya.local',
      phone: '9000000002',
      role: 'DEPARTMENT_OFFICER',
      department: deptMap.SANITATION._id,
      jurisdiction: {
        state: upState._id,
        district: meerutDistrict._id,
        areaType: 'URBAN',
        urbanLocalBody: nnm._id,
        localAuthority: authMap.NNM_SANITATION._id
      },
      passwordHash: demoPasswordHash
    },
    {
      name: 'Sunita Chauhan (PVVNL Officer)',
      email: 'officer.pvvnl@jansamasya.local',
      phone: '9000000003',
      role: 'DEPARTMENT_OFFICER',
      department: deptMap.ELECTRICITY._id,
      jurisdiction: {
        state: upState._id,
        district: meerutDistrict._id,
        areaType: 'ALL',
        localAuthority: authMap.PVVNL_MEERUT._id
      },
      passwordHash: demoPasswordHash
    },
    {
      name: 'Vikram Singh (Lucknow Officer)',
      email: 'officer.lucknow@jansamasya.local',
      phone: '9000000004',
      role: 'DEPARTMENT_OFFICER',
      department: deptMap.SANITATION._id,
      jurisdiction: {
        state: upState._id,
        district: lucknowDistrict._id,
        areaType: 'URBAN'
      },
      passwordHash: demoPasswordHash
    },
    {
      name: 'Meera Tiwari (Meerut Local Admin)',
      email: 'admin.meerut@jansamasya.local',
      phone: '9000000005',
      role: 'LOCAL_ADMIN',
      jurisdiction: {
        state: upState._id,
        district: meerutDistrict._id,
        areaType: 'ALL'
      },
      passwordHash: demoPasswordHash
    },
    {
      name: 'National Super Admin',
      email: 'superadmin@jansamasya.local',
      phone: '9000000000',
      role: 'SUPER_ADMIN',
      jurisdiction: { areaType: 'ALL' },
      passwordHash: demoPasswordHash
    }
  ];

  const userMap = {};
  for (const u of userSeeds) {
    const doc = await User.findOneAndUpdate({ email: u.email }, u, { upsert: true, new: true });
    userMap[u.email] = doc;
  }

  // 12. Seed clearly flagged Demo Pilot Complaints (only if empty)
  const existingComplaints = await Complaint.countDocuments();
  if (existingComplaints === 0) {
    const citizen = userMap['citizen.pilot@jansamasya.local'];
    const nnmOfficer = userMap['officer.nnm@jansamasya.local'];
    const pvvnlOfficer = userMap['officer.pvvnl@jansamasya.local'];

    const demoComplaints = [
      {
        complaintCode: 'JS-2026-09-100001',
        citizen: citizen._id,
        title: 'Overflowing solid waste bin near Shastri Nagar Central Market',
        description: 'Demo pilot report: Municipal garbage container near Shastri Nagar Sector-3 corner has not been cleared for three days.',
        categorySlug: 'garbage-waste',
        subcategorySlug: 'overflowing-bin',
        infrastructureOwnership: 'MUNICIPAL',
        location: {
          state: upState._id,
          district: meerutDistrict._id,
          areaType: 'URBAN',
          urbanLocalBody: nnm._id,
          ward: wardMap[22]._id,
          locality: 'Shastri Nagar Sector-3',
          address: 'Central Market Road, Shastri Nagar, Meerut',
          landmark: 'Near Central Market Park',
          pinCode: '250004',
          coordinates: { type: 'Point', coordinates: [77.7282, 28.9605] },
          locationSource: 'MAP_PICKER',
          locationVerified: true
        },
        status: 'Assigned',
        routing: {
          department: deptMap.SANITATION._id,
          localAuthority: authMap.NNM_SANITATION._id,
          confidenceLevel: 'HIGH',
          routingReason: 'Demo pilot routing to Meerut Nagar Nigam Health & Sanitation Dept.',
          needsAdminVerification: false,
          assignedOfficer: nnmOfficer._id,
          assignedAt: new Date()
        },
        priority: { suggestedPriority: 'HIGH', priorityScore: 55, officialPriority: 'UNSET' },
        upvoteCount: 6,
        sla: {
          targetHours: 360,
          isInternalTarget: false,
          statutoryBasis: 'Aligned with UP Jansunwai-IGRS guideline (15 days)',
          dueAt: new Date(Date.now() + 12 * 24 * 3600 * 1000),
          isOverdue: false
        },
        isDemoData: true
      },
      {
        complaintCode: 'JS-2026-09-100002',
        citizen: citizen._id,
        title: 'Road pothole cluster near Daurala railway crossing approach',
        description: 'Demo pilot report: Large potholes on main approach road near Daurala village; road ownership between PWD and local body needs verification.',
        categorySlug: 'road-damage',
        subcategorySlug: 'potholes',
        infrastructureOwnership: 'UNKNOWN',
        location: {
          state: upState._id,
          district: meerutDistrict._id,
          areaType: 'RURAL',
          subDistrict: tehsilMap.Sardhana._id,
          block: blockMap.Daurala._id,
          gramPanchayat: gpMap['Daurala Dehat']._id,
          village: villageMap['Daurala Village']._id,
          address: 'Daurala Crossing Approach Road, Meerut',
          pinCode: '250221',
          coordinates: { type: 'Point', coordinates: [77.6915, 29.1154] },
          locationSource: 'GPS',
          locationVerified: true
        },
        status: 'Department Verification Required',
        routing: {
          confidenceLevel: 'LOW',
          routingReason: 'Road ownership unknown; queued for Meerut Local Administrator verification.',
          needsAdminVerification: true
        },
        priority: { suggestedPriority: 'MEDIUM', priorityScore: 45, officialPriority: 'UNSET' },
        upvoteCount: 3,
        sla: {
          targetHours: 360,
          isInternalTarget: true,
          statutoryBasis: 'Internal JanSamasya target (15 days)',
          dueAt: new Date(Date.now() + 10 * 24 * 3600 * 1000),
          isOverdue: false
        },
        isDemoData: true
      },
      {
        complaintCode: 'JS-2026-09-100003',
        citizen: citizen._id,
        title: 'Sparking feeder pole near Kanker Khera Bypass',
        description: 'Demo pilot report: Distribution pole insulator sparking during evening peak load in Kanker Khera.',
        categorySlug: 'electricity',
        subcategorySlug: 'transformer-fault',
        infrastructureOwnership: 'DISCOM',
        location: {
          state: upState._id,
          district: meerutDistrict._id,
          areaType: 'URBAN',
          urbanLocalBody: nnm._id,
          ward: wardMap[35]._id,
          address: 'Sardhana Road, Kanker Khera, Meerut',
          pinCode: '250001',
          coordinates: { type: 'Point', coordinates: [77.6691, 29.0188] },
          locationSource: 'MAP_PICKER',
          locationVerified: true
        },
        status: 'In Progress',
        routing: {
          department: deptMap.ELECTRICITY._id,
          localAuthority: authMap.PVVNL_MEERUT._id,
          confidenceLevel: 'HIGH',
          routingReason: 'Routed to PVVNL Meerut electricity distribution division.',
          needsAdminVerification: false,
          assignedOfficer: pvvnlOfficer._id,
          assignedAt: new Date(Date.now() - 86400000),
          acceptedAt: new Date(Date.now() - 72000000)
        },
        priority: { suggestedPriority: 'CRITICAL', priorityScore: 95, officialPriority: 'HIGH' },
        upvoteCount: 11,
        sla: {
          targetHours: 24,
          isInternalTarget: true,
          statutoryBasis: 'Internal JanSamasya rapid-response safety target (24h)',
          dueAt: new Date(Date.now() + 12 * 3600 * 1000),
          isOverdue: false
        },
        isDemoData: true
      },
      {
        complaintCode: 'JS-2026-09-100004',
        citizen: citizen._id,
        title: 'Broken municipal water valve repaired at Jagriti Vihar Sector-8',
        description: 'Demo pilot report: Water leakage near Sector-8 main road repaired by Jal Kal team.',
        categorySlug: 'water-supply',
        subcategorySlug: 'pipeline-leak',
        infrastructureOwnership: 'MUNICIPAL',
        location: {
          state: upState._id,
          district: meerutDistrict._id,
          areaType: 'URBAN',
          urbanLocalBody: nnm._id,
          ward: wardMap[14]._id,
          address: 'Jagriti Vihar Sector-8, Meerut',
          pinCode: '250004',
          coordinates: { type: 'Point', coordinates: [77.7432, 28.9571] },
          locationSource: 'MAP_PICKER',
          locationVerified: true
        },
        status: 'Resolved',
        resolvedAt: new Date(),
        routing: {
          department: deptMap.WATER_SUPPLY._id,
          localAuthority: authMap.NNM_WATER_WORKS._id,
          confidenceLevel: 'HIGH',
          routingReason: 'Routed to Meerut Nagar Nigam Water Works.',
          needsAdminVerification: false
        },
        priority: { suggestedPriority: 'HIGH', priorityScore: 60, officialPriority: 'MEDIUM' },
        upvoteCount: 4,
        sla: {
          targetHours: 72,
          isInternalTarget: true,
          statutoryBasis: 'Internal JanSamasya target (72h)',
          dueAt: new Date(Date.now() + 24 * 3600 * 1000),
          isOverdue: false
        },
        isDemoData: true
      }
    ];

    for (const item of demoComplaints) {
      const created = await Complaint.create(item);
      await ComplaintUpdate.create({
        complaint: created._id,
        actor: citizen._id,
        actorRole: 'CITIZEN',
        actionType: 'CREATED',
        newStatus: created.status,
        remark: 'Demo pilot grievance seeded for Meerut district verification.'
      });
    }
  }

  return {
    statesCount: Object.keys(stateMap).length,
    meerutDistrictId: meerutDistrict._id,
    lucknowDistrictId: lucknowDistrict._id
  };
}
