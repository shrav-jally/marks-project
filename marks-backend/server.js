

import dotenv from 'dotenv';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import ExcelJS from 'exceljs';
import basicAuth from 'basic-auth';

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB Atlas connection
const MONGODB_URI = process.env.MONGODB_URI || 
  'mongodb+srv://jallepally00shravya_db_user:XwhdF4EjDcbSbnSH@cluster0.a2vgfvm.mongodb.net/midmarks?retryWrites=true&w=majority';

mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log(' MongoDB connected'))
  .catch(err => console.error(' DB error:', err));

// Schema
const markSchema = new mongoose.Schema({
  studentName: { type: String, required: true },
  rollNo: { type: String, required: true },
  subjectName: { type: String, required: true },
  totalCieMarks: { type: Number, required: true, min: 0, max: 100 },
  createdAt: { type: Date, default: Date.now }
});

const MarkEntry = mongoose.model('MarkEntry', markSchema);

// Save marks
app.post('/marks', async (req, res) => {
  try {
    const { studentName, rollNo, subjectName, totalCieMarks } = req.body;
    
    if (!studentName || !rollNo || !subjectName || totalCieMarks === undefined) {
      return res.status(400).json({ error: "All fields are required" });
    }

    if (totalCieMarks < 0 || totalCieMarks > 100) {
      return res.status(400).json({ error: "Total CIE marks must be between 0 and 100" });
    }

    const entry = new MarkEntry({ 
      studentName, 
      rollNo, 
      subjectName, 
      totalCieMarks: Number(totalCieMarks) 
    });
    
    await entry.save();
    res.json({ message: "Student marks saved successfully", entry });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Middleware: Basic hardcoded auth
const adminAuth = (req, res, next) => {
  const user = basicAuth(req);
  if (!user || user.name !== 'admin' || user.pass !== 'kgr') {
    res.set('WWW-Authenticate', 'Basic realm="Admin Area"');
    return res.status(401).send('Authentication required.');
  }
  next();
};

// Export Excel (protected)
app.get('/export', adminAuth, async (req, res) => {
  try {
    const entries = await MarkEntry.find().lean();
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Student CIE Marks");

    // Header row
    sheet.addRow(["Student Name", "Roll Number", "Subject Name", "Total CIE Marks", "Created At"]);

    // Style header row
    const headerRow = sheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFF' } };
    headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '366092' } };

    // Data rows
    for (const e of entries) {
      sheet.addRow([
        e.studentName,
        e.rollNo,
        e.subjectName,
        e.totalCieMarks,
        new Date(e.createdAt).toLocaleDateString()
      ]);
    }

    // Auto-fit columns
    sheet.columns.forEach(column => {
      column.width = 20;
    });

    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", "attachment; filename=student-cie-marks.xlsx");

    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Export failed" });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(` Server running on http://localhost:${PORT}`));
