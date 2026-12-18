/**
 * Strips private citizen contact details on public views while preserving
 * authorized access for the complaint owner, assigned officer, and admins.
 */
export function serializeComplaint(complaintDoc, viewer = null) {
  const obj = typeof complaintDoc.toObject === 'function' ? complaintDoc.toObject() : { ...complaintDoc };

  const viewerId = viewer?._id ? String(viewer._id) : null;
  const citizenId = obj.citizen?._id ? String(obj.citizen._id) : obj.citizen ? String(obj.citizen) : null;
  const isOwner = Boolean(viewerId && citizenId && viewerId === citizenId);
  const isOfficial = Boolean(
    viewer && ['DEPARTMENT_OFFICER', 'LOCAL_ADMIN', 'SUPER_ADMIN'].includes(viewer.role)
  );

  if (!isOwner && !isOfficial && obj.citizen && typeof obj.citizen === 'object') {
    obj.citizen = {
      _id: obj.citizen._id,
      name: obj.citizen.name ? `${obj.citizen.name.split(' ')[0]} (Citizen)` : 'Verified Citizen'
    };
  }

  return obj;
}
