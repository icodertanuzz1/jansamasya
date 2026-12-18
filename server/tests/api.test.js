import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { createApp } from '../app.js';
import { seedDatabase } from '../scripts/seedData.js';
import Complaint from '../models/Complaint.js';
import State from '../models/State.js';
import District from '../models/District.js';
import UrbanLocalBody from '../models/UrbanLocalBody.js';
import Ward from '../models/Ward.js';
import Block from '../models/Block.js';
import GramPanchayat from '../models/GramPanchayat.js';
import Village from '../models/Village.js';
import Department from '../models/Department.js';
import LocalAuthority from '../models/LocalAuthority.js';
import { runEscalationSweep } from '../services/escalationService.js';

let mongod;
let app;
let seedIds;

let citizenToken;
let citizen2Token;
let nnmOfficerToken;
let lucknowOfficerToken;
let localAdminToken;
let superAdminToken;

let upStateId;
let meerutId;
let nnmId;
let ward22Id;
let dauralaBlockId;
let dauralaGpId;
let dauralaVillageId;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await mongoose.connect(uri);
  seedIds = await seedDatabase({ reset: true });
  app = createApp();

  const upState = await State.findOne({ lgdCode: '09' }).lean();
  const meerut = await District.findOne({ lgdCode: '169' }).lean();
  const nnm = await UrbanLocalBody.findOne({ lgdCode: 'ULB-249501' }).lean();
  const ward22 = await Ward.findOne({ urbanLocalBody: nnm._id, wardNumber: 22 }).lean();
  const dauralaBlock = await Block.findOne({ district: meerut._id, nameEn: 'Daurala' }).lean();
  const dauralaGp = await GramPanchayat.findOne({ block: dauralaBlock._id }).lean();
  const dauralaVillage = await Village.findOne({ gramPanchayat: dauralaGp._id }).lean();

  upStateId = String(upState._id);
  meerutId = String(meerut._id);
  nnmId = String(nnm._id);
  ward22Id = String(ward22._id);
  dauralaBlockId = String(dauralaBlock._id);
  dauralaGpId = String(dauralaGp._id);
  dauralaVillageId = String(dauralaVillage._id);

  // Login seeded accounts
  const loginAs = async (email) => {
    const res = await request(app).post('/api/v1/auth/login').send({
      email,
      password: 'JanSamasya@2026'
    });
    return res.body.token;
  };

  citizenToken = await loginAs('citizen.pilot@jansamasya.local');
  nnmOfficerToken = await loginAs('officer.nnm@jansamasya.local');
  lucknowOfficerToken = await loginAs('officer.lucknow@jansamasya.local');
  localAdminToken = await loginAs('admin.meerut@jansamasya.local');
  superAdminToken = await loginAs('superadmin@jansamasya.local');
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

describe('JanSamasya Full Backend Integration Tests', () => {
  it('1. Health check reports connected DB', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.database).toBe('connected');
  });

  it('2. Citizen registration, duplicate rejection, and login work', async () => {
    const reg = await request(app).post('/api/v1/auth/register').send({
      name: 'Kavita Rao',
      email: 'kavita.rao@test.local',
      phone: '9876543210',
      password: 'Password123',
      preferredLanguage: 'hi'
    });
    expect(reg.status).toBe(201);
    expect(reg.body.token).toBeTruthy();
    expect(reg.body.user.role).toBe('CITIZEN');
    citizen2Token = reg.body.token;

    const dup = await request(app).post('/api/v1/auth/register').send({
      name: 'Kavita Duplicate',
      email: 'kavita.rao@test.local',
      password: 'Password123'
    });
    expect(dup.status).toBe(409);

    const badLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'kavita.rao@test.local',
      password: 'WrongPassword1'
    });
    expect(badLogin.status).toBe(401);
  });

  it('3. Role permissions block citizens from admin/officer routes', async () => {
    const resAdmin = await request(app)
      .get('/api/v1/dashboard/super-admin')
      .set('Authorization', `Bearer ${citizenToken}`);
    expect(resAdmin.status).toBe(403);

    const resOfficer = await request(app)
      .get('/api/v1/complaints/officer/assigned')
      .set('Authorization', `Bearer ${citizenToken}`);
    expect(resOfficer.status).toBe(403);
  });

  it('4. India Location Engine supports dependent urban and rural dropdowns', async () => {
    const statesRes = await request(app).get('/api/v1/locations/states');
    expect(statesRes.status).toBe(200);
    expect(statesRes.body.data.length).toBe(36); // 28 states + 8 UTs

    const distRes = await request(app).get(`/api/v1/locations/districts?stateId=${upStateId}`);
    expect(distRes.status).toBe(200);
    expect(distRes.body.data.some((d) => d.nameEn === 'Meerut')).toBe(true);

    const ulbRes = await request(app).get(`/api/v1/locations/urban-local-bodies?districtId=${meerutId}`);
    expect(ulbRes.status).toBe(200);
    expect(ulbRes.body.data.some((u) => u.nameEn === 'Nagar Nigam Meerut')).toBe(true);

    const wardRes = await request(app).get(`/api/v1/locations/wards?ulbId=${nnmId}`);
    expect(wardRes.status).toBe(200);
    expect(wardRes.body.data.length).toBeGreaterThan(5);

    const blockRes = await request(app).get(`/api/v1/locations/blocks?districtId=${meerutId}`);
    expect(blockRes.status).toBe(200);
    expect(blockRes.body.data.length).toBe(12);

    const gpRes = await request(app).get(`/api/v1/locations/gram-panchayats?blockId=${dauralaBlockId}`);
    expect(gpRes.status).toBe(200);
    expect(gpRes.body.data.length).toBeGreaterThan(0);

    const vilRes = await request(app).get(`/api/v1/locations/villages?gramPanchayatId=${dauralaGpId}`);
    expect(vilRes.status).toBe(200);
    expect(vilRes.body.data.length).toBeGreaterThan(0);
  });

  it('5. LGD dataset import validates, previews, commits valid CSV, and rejects invalid imports', async () => {
    const validCsv = [
      'lgdCode,nameEn,nameHi,blockLgdCode',
      'GP-MRT-901,Mawana Khurd,मवाना खुर्द,BLK-09-169-07',
      'GP-MRT-902,Invalid Parent GP,अमान्य,BLK-NON-EXISTENT'
    ].join('\n');

    const previewRes = await request(app)
      .post('/api/v1/locations/import/preview')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .field('entityType', 'GRAM_PANCHAYAT')
      .field('datasetVersion', 'test-v1')
      .attach('dataset', Buffer.from(validCsv), 'gps.csv');

    expect(previewRes.status).toBe(200);
    expect(previewRes.body.data.validCount).toBe(1);
    expect(previewRes.body.data.failedCount).toBe(1);

    const commitRes = await request(app)
      .post('/api/v1/locations/import/commit')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .field('entityType', 'GRAM_PANCHAYAT')
      .field('datasetVersion', 'test-v1')
      .attach('dataset', Buffer.from(validCsv), 'gps.csv');

    expect(commitRes.status).toBe(201);
    expect(commitRes.body.data.summary.insertedCount).toBe(1);

    const invalidOnlyCsv = 'lgdCode,nameEn,blockLgdCode\nGP-BAD,Bad GP,BLK-MISSING';
    const rejectRes = await request(app)
      .post('/api/v1/locations/import/commit')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .field('entityType', 'GRAM_PANCHAYAT')
      .attach('dataset', Buffer.from(invalidOnlyCsv), 'bad.csv');

    expect(rejectRes.status).toBe(400);
    const logsRes = await request(app)
      .get('/api/v1/locations/import/logs')
      .set('Authorization', `Bearer ${superAdminToken}`);
    expect(logsRes.status).toBe(200);
    expect(logsRes.body.data.length).toBeGreaterThanOrEqual(2);
  });

  let urbanComplaintId;
  let duplicateCandidateId;
  let unverifiedRoadComplaintId;

  it('6. Urban complaint creation routes with HIGH confidence, uploads image, and blocks invalid file types', async () => {
    const tinyPng = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64'
    );

    const badFileRes = await request(app)
      .post('/api/v1/complaints')
      .set('Authorization', `Bearer ${citizenToken}`)
      .field('title', 'Bad upload test')
      .field('description', 'Testing rejection of non-image executable or text files.')
      .field('categorySlug', 'garbage-waste')
      .field('location', JSON.stringify({
        state: upStateId,
        district: meerutId,
        areaType: 'URBAN',
        urbanLocalBody: nnmId,
        ward: ward22Id,
        address: 'Shastri Nagar Block C',
        longitude: 77.728,
        latitude: 28.961
      }))
      .attach('photos', Buffer.from('not an image'), { filename: 'bad.txt', contentType: 'text/plain' });

    expect(badFileRes.status).toBe(400);

    const res = await request(app)
      .post('/api/v1/complaints')
      .set('Authorization', `Bearer ${citizenToken}`)
      .field('title', 'Garbage pile blocking Shastri Nagar lane')
      .field('description', 'Large uncollected garbage dump overflowing onto the residential lane near Block C.')
      .field('categorySlug', 'garbage-waste')
      .field('subcategorySlug', 'uncollected-garbage')
      .field('infrastructureOwnership', 'MUNICIPAL')
      .field('location', JSON.stringify({
        state: upStateId,
        district: meerutId,
        areaType: 'URBAN',
        urbanLocalBody: nnmId,
        ward: ward22Id,
        address: 'Block C, Shastri Nagar, Meerut',
        pinCode: '250004',
        longitude: 77.7295,
        latitude: 28.9612,
        locationSource: 'GPS',
        locationVerified: true
      }))
      .attach('photos', tinyPng, { filename: 'garbage.png', contentType: 'image/png' });

    expect(res.status).toBe(201);
    expect(res.body.data.complaintCode).toMatch(/^JS-\d{4}-09-/);
    expect(res.body.data.routing.confidenceLevel).toBe('HIGH');
    expect(res.body.data.status).toBe('Assigned');
    expect(res.body.data.media.photos.length).toBe(1);
    urbanComplaintId = res.body.data._id;
  });

  it('7. Duplicate detection flags nearby similar issue without auto-merging, and admin can merge', async () => {
    const res = await request(app)
      .post('/api/v1/complaints')
      .set('Authorization', `Bearer ${citizen2Token}`)
      .field('title', 'Garbage pile overflowing in Shastri Nagar Block C lane')
      .field('description', 'Uncollected garbage dump blocking the Block C lane in Shastri Nagar.')
      .field('categorySlug', 'garbage-waste')
      .field('location', JSON.stringify({
        state: upStateId,
        district: meerutId,
        areaType: 'URBAN',
        urbanLocalBody: nnmId,
        ward: ward22Id,
        address: 'Near Block C corner, Shastri Nagar, Meerut',
        longitude: 77.7296,
        latitude: 28.9613
      }));

    expect(res.status).toBe(201);
    expect(res.body.potentialDuplicates.length).toBeGreaterThan(0);
    expect(res.body.data.duplicateOf).toBeNull();
    duplicateCandidateId = res.body.data._id;

    const mergeRes = await request(app)
      .post(`/api/v1/complaints/${duplicateCandidateId}/merge-duplicate`)
      .set('Authorization', `Bearer ${localAdminToken}`)
      .send({ primaryComplaintId: urbanComplaintId, remark: 'Confirmed same site.' });

    expect(mergeRes.status).toBe(200);
    expect(String(mergeRes.body.data.duplicate.duplicateOf)).toBe(urbanComplaintId);
  });

  it('8. Unverified/unknown ownership routes safely to Department Verification Required, and Local Admin verifies it', async () => {
    const res = await request(app)
      .post('/api/v1/complaints')
      .set('Authorization', `Bearer ${citizenToken}`)
      .field('title', 'Severe road cave-in near Daurala rural link')
      .field('description', 'Deep pothole and road collapse near Daurala rural stretch; unsure if PWD or Panchayat.')
      .field('categorySlug', 'road-damage')
      .field('infrastructureOwnership', 'UNKNOWN')
      .field('location', JSON.stringify({
        state: upStateId,
        district: meerutId,
        areaType: 'RURAL',
        block: dauralaBlockId,
        gramPanchayat: dauralaGpId,
        village: dauralaVillageId,
        address: 'Daurala Village Approach, Meerut',
        longitude: 77.692,
        latitude: 29.116
      }));

    expect(res.status).toBe(201);
    expect(res.body.data.routing.confidenceLevel).toBe('LOW');
    expect(res.body.data.routing.needsAdminVerification).toBe(true);
    expect(res.body.data.status).toBe('Department Verification Required');
    unverifiedRoadComplaintId = res.body.data._id;

    const pwdDept = await Department.findOne({ code: 'PWD' }).lean();
    const pwdAuth = await LocalAuthority.findOne({ code: 'UP_PWD_MEERUT' }).lean();

    const verifyRes = await request(app)
      .patch(`/api/v1/complaints/${unverifiedRoadComplaintId}/verify-routing`)
      .set('Authorization', `Bearer ${localAdminToken}`)
      .send({
        departmentId: String(pwdDept._id),
        localAuthorityId: String(pwdAuth._id),
        remark: 'Verified as UP PWD road stretch.'
      });

    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.data.routing.needsAdminVerification).toBe(false);
    expect(verifyRes.body.data.routing.confidenceLevel).toBe('HIGH');
  });

  it('9. Upvotes enforce one-per-user and allow removal', async () => {
    const vote1 = await request(app)
      .post(`/api/v1/complaints/${urbanComplaintId}/vote`)
      .set('Authorization', `Bearer ${citizen2Token}`);
    expect(vote1.status).toBe(200);
    expect(vote1.body.data.upvoteCount).toBe(1);

    const voteDup = await request(app)
      .post(`/api/v1/complaints/${urbanComplaintId}/vote`)
      .set('Authorization', `Bearer ${citizen2Token}`);
    expect(voteDup.status).toBe(409);

    const unvote = await request(app)
      .delete(`/api/v1/complaints/${urbanComplaintId}/vote`)
      .set('Authorization', `Bearer ${citizen2Token}`);
    expect(unvote.status).toBe(200);
    expect(unvote.body.data.upvoteCount).toBe(0);
  });

  it('10. Jurisdiction authorization blocks Lucknow officer from Meerut complaint; Meerut officer can accept, resolve, and citizen can give feedback', async () => {
    const blocked = await request(app)
      .patch(`/api/v1/complaints/${urbanComplaintId}/accept`)
      .set('Authorization', `Bearer ${lucknowOfficerToken}`)
      .send({});
    expect(blocked.status).toBe(403);

    const accepted = await request(app)
      .patch(`/api/v1/complaints/${urbanComplaintId}/accept`)
      .set('Authorization', `Bearer ${nnmOfficerToken}`)
      .send({ remark: 'Sanitary inspector dispatched.' });
    expect(accepted.status).toBe(200);
    expect(accepted.body.data.status).toBe('Accepted');

    const resolved = await request(app)
      .patch(`/api/v1/complaints/${urbanComplaintId}/status`)
      .set('Authorization', `Bearer ${nnmOfficerToken}`)
      .send({ status: 'Resolved', remark: 'Area cleared and sanitized.' });
    expect(resolved.status).toBe(200);
    expect(resolved.body.data.status).toBe('Resolved');

    const fb = await request(app)
      .post(`/api/v1/complaints/${urbanComplaintId}/feedback`)
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({ rating: 5, comment: 'Cleared promptly', resolvedToSatisfaction: true, reopen: false });
    expect(fb.status).toBe(201);
  });

  it('11. Notifications list and mark-as-read work', async () => {
    const listRes = await request(app)
      .get('/api/v1/notifications')
      .set('Authorization', `Bearer ${citizenToken}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.notifications.length).toBeGreaterThan(0);
    const firstId = listRes.body.data.notifications[0]._id;

    const readRes = await request(app)
      .patch(`/api/v1/notifications/${firstId}/read`)
      .set('Authorization', `Bearer ${citizenToken}`);
    expect(readRes.status).toBe(200);
    expect(readRes.body.data.notification.isRead).toBe(true);
  });

  it('12. Escalation engine detects overdue complaints, escalates, and notifies', async () => {
    await Complaint.findByIdAndUpdate(unverifiedRoadComplaintId, {
      'sla.dueAt': new Date(Date.now() - 3600 * 1000 * 5),
      'sla.isOverdue': false,
      status: 'Under Review'
    });

    const escalated = await runEscalationSweep();
    expect(escalated.length).toBeGreaterThanOrEqual(1);

    const updated = await Complaint.findById(unverifiedRoadComplaintId).lean();
    expect(updated.status).toBe('Escalated');
    expect(updated.sla.isOverdue).toBe(true);
  });

  it('13. All role dashboards return real database statistics', async () => {
    const pub = await request(app).get('/api/v1/dashboard/public');
    expect(pub.status).toBe(200);
    expect(pub.body.data.summary.totalComplaints).toBeGreaterThan(0);
    expect(pub.body.data.summary.realComplaints).toBeGreaterThan(0);
    expect(pub.body.data.summary.demoComplaints).toBeGreaterThan(0);

    const cit = await request(app).get('/api/v1/dashboard/citizen').set('Authorization', `Bearer ${citizenToken}`);
    expect(cit.status).toBe(200);

    const off = await request(app).get('/api/v1/dashboard/officer').set('Authorization', `Bearer ${nnmOfficerToken}`);
    expect(off.status).toBe(200);

    const loc = await request(app).get('/api/v1/dashboard/local-admin').set('Authorization', `Bearer ${localAdminToken}`);
    expect(loc.status).toBe(200);

    const sup = await request(app).get('/api/v1/dashboard/super-admin').set('Authorization', `Bearer ${superAdminToken}`);
    expect(sup.status).toBe(200);
  });
});
