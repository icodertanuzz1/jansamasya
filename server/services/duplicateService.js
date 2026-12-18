import Complaint from '../models/Complaint.js';

function haversineMeters(lon1, lat1, lon2, lat2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

function jaccardSimilarity(textA, textB) {
  const tokenize = (str) =>
    new Set(
      String(str || '')
        .toLowerCase()
        .replace(/[^a-z0-9\u0900-\u097f\s]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length > 2)
    );

  const a = tokenize(textA);
  const b = tokenize(textB);
  if (a.size === 0 || b.size === 0) return 0;

  let intersection = 0;
  for (const token of a) {
    if (b.has(token)) intersection += 1;
  }
  const union = new Set([...a, ...b]).size;
  return Number((intersection / union).toFixed(2));
}

/**
 * Finds potential duplicate complaints within radiusMeters (default 300m) and same category.
 * Uses GPS distance + text similarity. Never auto-merges complaints.
 */
export async function findPotentialDuplicates({
  coordinates,
  categorySlug,
  title,
  description,
  excludeComplaintId = null,
  radiusMeters = 300
}) {
  if (!Array.isArray(coordinates) || coordinates.length !== 2) return [];

  const [lng, lat] = coordinates;

  const query = {
    categorySlug: String(categorySlug).toLowerCase(),
    duplicateOf: null,
    status: { $nin: ['Rejected'] },
    'location.coordinates': {
      $near: {
        $geometry: { type: 'Point', coordinates: [lng, lat] },
        $maxDistance: radiusMeters
      }
    }
  };

  if (excludeComplaintId) {
    query._id = { $ne: excludeComplaintId };
  }

  const nearby = await Complaint.find(query)
    .select('complaintCode title description status location.coordinates createdAt')
    .limit(10)
    .lean();

  const sourceText = `${title} ${description}`;

  return nearby
    .map((candidate) => {
      const [cLng, cLat] = candidate.location?.coordinates?.coordinates || [lng, lat];
      const distanceMeters = haversineMeters(lng, lat, cLng, cLat);
      const similarityScore = jaccardSimilarity(sourceText, `${candidate.title} ${candidate.description}`);
      return {
        complaint: candidate._id,
        complaintCode: candidate.complaintCode,
        title: candidate.title,
        status: candidate.status,
        distanceMeters,
        similarityScore
      };
    })
    .filter((item) => item.distanceMeters <= radiusMeters)
    .sort((a, b) => b.similarityScore - a.similarityScore || a.distanceMeters - b.distanceMeters)
    .slice(0, 5);
}
