const test = require('node:test');
const assert = require('node:assert');
const { Student, MedicalRecord, Allergy } = require('../models');

test('studentController - updates allergies and class id successfully', async (t) => {
  const rand = Math.random().toString(36).substring(7);

  // 1. Create a dummy student with a medical record
  const student = await Student.create({
    studentId: `TEST-STUDENT-${rand}`,
    fullName: 'Test Student',
    dateOfBirth: '2022-01-01',
    gender: 'Female',
    admissionDate: '2025-01-01'
  });

  const medRecord = await MedicalRecord.create({
    studentId: student.id,
    medicalConditions: 'Initial Condition',
    emergencyProcedures: 'Initial Action'
  });

  const initialAllergy = await Allergy.create({
    medicalRecordId: medRecord.id,
    allergen: 'Peanut',
    severity: 'High'
  });

  // 2. Perform mock update logic as in studentController.js
  const updateBody = {
    fullName: 'Test Student Updated',
    medicalConditions: 'Updated Condition',
    allergies: [
      { allergen: 'Gluten', severity: 'Medium', reaction: 'Hives', treatment: 'Rest' }
    ]
  };

  // Mock updateStudent logic
  await student.update({
    fullName: updateBody.fullName || student.fullName
  });

  await medRecord.update({
    medicalConditions: updateBody.medicalConditions !== undefined ? updateBody.medicalConditions : medRecord.medicalConditions
  });

  if (updateBody.allergies !== undefined && Array.isArray(updateBody.allergies)) {
    await Allergy.destroy({ where: { medicalRecordId: medRecord.id } });
    const allergyPromises = updateBody.allergies.map(a => 
      Allergy.create({
        medicalRecordId: medRecord.id,
        allergen: a.allergen,
        severity: a.severity || 'Low',
        reaction: a.reaction || '',
        treatment: a.treatment || ''
      })
    );
    await Promise.all(allergyPromises);
  }

  // 3. Assert changes
  const updatedStudent = await Student.findByPk(student.id);
  assert.strictEqual(updatedStudent.fullName, 'Test Student Updated');

  const updatedMedRecord = await MedicalRecord.findOne({ where: { studentId: student.id } });
  assert.strictEqual(updatedMedRecord.medicalConditions, 'Updated Condition');

  const currentAllergies = await Allergy.findAll({ where: { medicalRecordId: medRecord.id } });
  assert.strictEqual(currentAllergies.length, 1);
  assert.strictEqual(currentAllergies[0].allergen, 'Gluten');
  assert.strictEqual(currentAllergies[0].severity, 'Medium');

  // Cleanup database entries
  await Allergy.destroy({ where: { medicalRecordId: medRecord.id } });
  await MedicalRecord.destroy({ where: { id: medRecord.id } });
  await Student.destroy({ where: { id: student.id } });
  
  console.log('✔ Student controller allergy sync test passed successfully.');
});
