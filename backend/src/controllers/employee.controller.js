const { matchedData } = require('express-validator');
const Employee = require('../models/Employee');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const logger = require('../config/logger');
const { deleteUpload } = require('../utils/files');

// Find an employee and make sure it belongs to this user
// - doesn't exist      -> 404
// - exists, not yours  -> 403
async function findOwned(eid, userId) {
  const emp = await Employee.findById(eid);
  if (!emp) throw new AppError('Employee not found', 404);
  if (emp.user.toString() !== userId) {
    logger.warn('Authorization failed: not owner', { userId, eid });
    throw new AppError('You do not have access to this employee', 403);
  }
  return emp;
}

// Turns "Eng (R&D)" into "Eng \(R&D\)" so user text is matched literally,
// not run as a regular-expression pattern.
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /employees
exports.list = asyncHandler(async (req, res) => {
  const employees = await Employee.find({ user: req.user.id }).sort({ created_at: -1 });
  res.status(200).json({ success: true, count: employees.length, employees });
});

// NEW in A2: GET /employees/search?department=...&position=...
exports.search = asyncHandler(async (req, res) => {
  const { department, position } = matchedData(req, { locations: ['query'] });

  const filter = { user: req.user.id }; // owner first: search can never leak other users' employees
  if (department) filter.department = { $regex: escapeRegex(department), $options: 'i' };
  if (position)   filter.position   = { $regex: escapeRegex(position),   $options: 'i' };

  const employees = await Employee.find(filter).sort({ created_at: -1 });
  res.status(200).json({ success: true, count: employees.length, employees }); // [] when nothing matches
});

// POST /employees (multipart/form-data, optional picture)
exports.create = asyncHandler(async (req, res) => {
  const data = matchedData(req, { locations: ['body'] });
  const employee = await Employee.create({
    ...data,
    profile_picture: req.file ? `/uploads/${req.file.filename}` : null,
    user: req.user.id
  });
  logger.info('Employee created', { userId: req.user.id, eid: employee._id, picture: !!req.file });
  res.status(201).json({ success: true, message: 'Employee created', employee });
});

// GET /employees/:eid
exports.getOne = asyncHandler(async (req, res) => {
  const employee = await findOwned(req.params.eid, req.user.id);
  res.status(200).json({ success: true, employee });
});

// PUT /employees/:eid (multipart/form-data, optional new picture)
exports.update = asyncHandler(async (req, res) => {
  const existing = await findOwned(req.params.eid, req.user.id);
  const data = matchedData(req, { locations: ['body'] });
  if (req.file) data.profile_picture = `/uploads/${req.file.filename}`;
  if (Object.keys(data).length === 0) throw new AppError('No valid fields to update', 400);

  const employee = await Employee.findOneAndUpdate(
    { _id: req.params.eid, user: req.user.id },
    data,
    { new: true, runValidators: true }
  );
  if (req.file) deleteUpload(existing.profile_picture); // remove the old picture after a successful replace
  logger.info('Employee updated', { userId: req.user.id, eid: employee._id, picture: !!req.file });
  res.status(200).json({ success: true, message: 'Employee updated', employee });
});

// DELETE /employees?eid=...
exports.remove = asyncHandler(async (req, res) => {
  const eid = req.query.eid;
  const existing = await findOwned(eid, req.user.id);
  await Employee.deleteOne({ _id: eid, user: req.user.id });
  deleteUpload(existing.profile_picture); // remove the stored image too
  logger.info('Employee deleted', { userId: req.user.id, eid });
  res.status(204).send();
});
