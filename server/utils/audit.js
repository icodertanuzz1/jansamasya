import AuditLog from '../models/AuditLog.js';

export async function recordAuditLog({
  actor,
  actorRole = 'SYSTEM',
  action,
  resourceType,
  resourceId,
  jurisdictionDistrict = null,
  metadata = {},
  ipAddress = ''
}) {
  try {
    await AuditLog.create({
      actor: actor || undefined,
      actorRole,
      action,
      resourceType,
      resourceId: resourceId ? String(resourceId) : undefined,
      jurisdictionDistrict: jurisdictionDistrict || undefined,
      metadata,
      ipAddress
    });
  } catch (err) {
    // Audit log failures should not crash non-critical reads, but log visibly on server
    console.error('[AuditLog] Failed to persist audit entry:', err.message);
  }
}
