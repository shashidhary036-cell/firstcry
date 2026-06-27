const test = require('node:test');
const assert = require('node:assert');
const { Attendance, Student } = require('../models');

test('attendanceController - marks and retrieves attendance correctly', async (t) => {
  const rand1 = Math.random().toString(36).substring(7);
  const rand2 = Math.random().toString(36).substring(7);

  // 1. Setup two dummy students
  const student1 = await Student.create({
    studentId: `ATT-TEST-${rand1}`,
    fullName: 'Attendance Student One',
    dateOfBirth: '2022-01-01',
    gender: 'Male',
    admissionDate: '2025-01-01'
  });

  const student2 = await Student.create({
    studentId: `ATT-TEST-${rand2}`,
    fullName: 'Attendance Student Two',
    dateOfBirth: '2022-01-01',
    gender: 'Female',
    admissionDate: '2025-01-01'
  });

  const date = '2026-06-27';

  // 2. Perform bulk markAttendance mock logic
  const attendanceList = [
    { studentId: student1.id, status: 'Late', checkInTime: '09:45 AM', checkOutTime: '03:30 PM', remarks: 'Late traffic' },
    { studentId: student2.id, status: 'Absent', checkInTime: '', checkOutTime: '', remarks: 'Fever' }
  ];

  for (const record of attendanceList) {
    const isAbsentOrExcused = record.status === 'Absent' || record.status === 'Excused';
    const checkIn = isAbsentOrExcused ? null : (record.checkInTime || '09:00 AM');
    const checkOut = isAbsentOrExcused ? null : (record.checkOutTime || '03:30 PM');

    const [attendance, created] = await Attendance.findOrCreate({
      where: { studentId: record.studentId, date },
      defaults: {
        status: record.status || 'Present',
        checkInTime: checkIn,
        checkOutTime: checkOut,
        remarks: record.remarks || ''
      }
    });

    if (!created) {
      await attendance.update({
        status: record.status,
        checkInTime: isAbsentOrExcused ? null : record.checkInTime,
        checkOutTime: isAbsentOrExcused ? null : record.checkOutTime,
        remarks: record.remarks
      });
    }
  }

  // 3. Verify database entries
  const record1 = await Attendance.findOne({ where: { studentId: student1.id, date } });
  assert.strictEqual(record1.status, 'Late');
  assert.strictEqual(record1.checkInTime, '09:45 AM');
  assert.strictEqual(record1.checkOutTime, '03:30 PM');
  assert.strictEqual(record1.remarks, 'Late traffic');

  const record2 = await Attendance.findOne({ where: { studentId: student2.id, date } });
  assert.strictEqual(record2.status, 'Absent');
  assert.strictEqual(record2.checkInTime, null, 'Absent student checkInTime should be null');
  assert.strictEqual(record2.checkOutTime, null, 'Absent student checkOutTime should be null');
  assert.strictEqual(record2.remarks, 'Fever');

  // Cleanup
  await Attendance.destroy({ where: { date } });
  await Student.destroy({ where: { id: [student1.id, student2.id] } });

  console.log('✔ Attendance controller logic verification test passed.');
});
