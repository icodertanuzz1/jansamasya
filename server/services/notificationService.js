import Notification from '../models/Notification.js';

let ioInstance = null;

export function setSocketServer(io) {
  ioInstance = io;
}

export function getSocketServer() {
  return ioInstance;
}

export async function sendNotification({
  recipient,
  complaint = null,
  type,
  titleEn,
  titleHi = '',
  messageEn,
  messageHi = ''
}) {
  if (!recipient) return null;

  const notification = await Notification.create({
    recipient,
    complaint,
    type,
    titleEn,
    titleHi: titleHi || titleEn,
    messageEn,
    messageHi: messageHi || messageEn
  });

  if (ioInstance) {
    const unreadCount = await Notification.countDocuments({ recipient, isRead: false });
    ioInstance.to(`user:${String(recipient)}`).emit('notification:new', {
      notification,
      unreadCount
    });
  }

  return notification;
}

export function emitComplaintUpdate(complaint) {
  if (!ioInstance || !complaint) return;
  const payload = {
    complaintId: String(complaint._id),
    complaintCode: complaint.complaintCode,
    status: complaint.status,
    districtId: complaint.location?.district ? String(complaint.location.district) : null
  };
  ioInstance.emit('complaint:updated', payload);
}
