import express from "express";
import Student from "../models/Student.js";
import Academic from "../models/Academic.js";
import PSResult from "../models/PSResult.js";
import Activity from "../models/Activity.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

/**
 * GET /students/me
 * Returns:
 * - student basic info
 * - academics (sorted by sem)
 * - ps results (sorted by skill, level)
 * - summary (latest cgpa, latest sem, avg sgpa, total ps points)
 */
router.get("/me", requireAuth, async (req, res) => {
  try {
    const roll = req.user?.roll;
    if (!roll) {
      return res.status(400).json({ ok: false, msg: "Token has no roll (not a student account)" });
    }

    const student = await Student.findOne({ roll }).select("-_id roll name dept batch targetCgpa");
    if (!student) return res.status(404).json({ ok: false, msg: "Student not found" });

    const academics = await Academic.find({ roll })
      .select("-_id roll sem sgpa cgpa createdAt updatedAt")
      .sort({ sem: 1 });

    const ps = await PSResult.find({ roll })
      .select("-_id roll skill level attempts points status date createdAt updatedAt")
      .sort({ skill: 1, level: 1 });

    // summary
    let latest = null;
    if (academics.length) {
      // latest by max sem
      latest = academics.reduce((best, cur) => (cur.sem > best.sem ? cur : best), academics[0]);
    }

    const sgpas = academics.map(a => a.sgpa).filter(v => v !== null && Number.isFinite(v));
    const avgSgpa = sgpas.length ? sgpas.reduce((s, v) => s + v, 0) / sgpas.length : null;

    const totalPoints = ps.reduce((s, r) => s + (Number(r.points) || 0), 0);

    const activities = await Activity.find({ roll })
      .select("-_id title description type createdAt")
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      ok: true,
      student,
      summary: {
        latestSem: latest?.sem ?? null,
        latestCgpa: latest?.cgpa ?? null,
        avgSgpa: avgSgpa !== null ? Number(avgSgpa.toFixed(2)) : null,
        totalPsPoints: totalPoints,
        psRecords: ps.length,
        academicRecords: academics.length,
      },
      academics,
      ps,
      activities, // <--- newly added
    });
  } catch (err) {
    res.status(500).json({ ok: false, msg: "Server error", error: err.message });
  }
});

// PUT /students/me/target
// Set a target CGPA for Goal Predictor
router.put("/me/target", requireAuth, async (req, res) => {
  try {
    const roll = req.user?.roll;
    if (!roll) {
      return res.status(400).json({ ok: false, msg: "Token has no roll (not a student account)" });
    }
    const { targetCgpa } = req.body;
    
    if (targetCgpa !== null && (typeof targetCgpa !== "number" || targetCgpa < 0 || targetCgpa > 10)) {
       return res.status(400).json({ ok: false, msg: "Invalid target CGPA. Must be a number between 0 and 10." });
    }

    const student = await Student.findOneAndUpdate(
      { roll },
      { targetCgpa: targetCgpa },
      { new: true }
    ).select("-_id roll name dept batch targetCgpa");

    if (!student) return res.status(404).json({ ok: false, msg: "Student not found" });

    res.json({ ok: true, student, msg: "Target CGPA updated successfully" });
  } catch (err) {
    res.status(500).json({ ok: false, msg: "Server error", error: err.message });
  }
});

// GET /students/benchmark
router.get("/benchmark", requireAuth, async (req, res) => {
  try {
    const roll = req.user?.roll;
    if (!roll) {
      return res.status(400).json({ ok: false, msg: "Token has no roll (not a student account)" });
    }

    // get student + dept from Students collection (source of truth)
    const me = await Student.findOne({ roll }).select("-_id roll name dept batch");
    if (!me) return res.status(404).json({ ok: false, msg: "Student not found" });

    const dept = me.dept;

    // Build "latest CGPA per student" list (one row per student)
    const latestCgpaRows = await Student.aggregate([
      {
        $lookup: {
          from: "academics",
          let: { r: "$roll" },
          pipeline: [
            { $match: { $expr: { $eq: ["$roll", "$$r"] } } },
            { $sort: { sem: -1 } },
            { $limit: 1 },
          ],
          as: "acad",
        },
      },
      { $unwind: "$acad" },
      { $match: { "acad.cgpa": { $ne: null } } },
      {
        $project: {
          _id: 0,
          roll: 1,
          name: 1,
          dept: 1,
          sem: "$acad.sem",
          cgpa: "$acad.cgpa",
        },
      },
      { $sort: { cgpa: -1, roll: 1 } },
    ]);

    // If no cgpa data at all
    if (!latestCgpaRows.length) {
      return res.json({
        ok: true,
        me,
        msg: "No CGPA data available yet",
        overall: null,
        department: null,
      });
    }

    // overall rank of current student
    const myIndex = latestCgpaRows.findIndex((x) => x.roll === roll);
    const myOverallRank = myIndex >= 0 ? myIndex + 1 : null;
    const myLatest = myIndex >= 0 ? latestCgpaRows[myIndex] : null;

    // overall topper
    const overallTopper = latestCgpaRows[0];

    // department-only rows
    const deptRows = latestCgpaRows.filter((x) => x.dept === dept);

    const deptTopper = deptRows.length ? deptRows[0] : null;

    // dept rank
    const myDeptIndex = deptRows.findIndex((x) => x.roll === roll);
    const myDeptRank = myDeptIndex >= 0 ? myDeptIndex + 1 : null;

    // dept average
    let deptAvg = null;
    if (deptRows.length) {
      const sum = deptRows.reduce((s, x) => s + (Number(x.cgpa) || 0), 0);
      deptAvg = Number((sum / deptRows.length).toFixed(2));
    }

    // overall average (optional)
    const overallAvg = Number(
      (latestCgpaRows.reduce((s, x) => s + (Number(x.cgpa) || 0), 0) / latestCgpaRows.length).toFixed(2)
    );

    res.json({
      ok: true,
      me,
      my: myLatest
        ? {
            sem: myLatest.sem,
            cgpa: myLatest.cgpa,
            overallRank: myOverallRank,
            overallTotal: latestCgpaRows.length,
            deptRank: myDeptRank,
            deptTotal: deptRows.length,
          }
        : {
            sem: null,
            cgpa: null,
            overallRank: null,
            overallTotal: latestCgpaRows.length,
            deptRank: null,
            deptTotal: deptRows.length,
          },
      overall: {
        topper: overallTopper,
        averageCgpa: overallAvg,
      },
      department: {
        dept,
        topper: deptTopper,
        averageCgpa: deptAvg,
      },
      // small quick comparison list (optional)
      compare: {
        top5Overall: latestCgpaRows.slice(0, 5),
        top5Dept: deptRows.slice(0, 5),
      },
    });
  } catch (err) {
    res.status(500).json({ ok: false, msg: "Server error", error: err.message });
  }
});
// GET /students/benchmark/sgpa?sem=4
router.get("/benchmark/sgpa", requireAuth, async (req, res) => {
  try {
    const roll = req.user?.roll;
    if (!roll) {
      return res.status(400).json({ ok: false, msg: "Token has no roll (not a student account)" });
    }

    const sem = req.query.sem;
    if (sem === undefined) {
      return res.status(400).json({ ok: false, msg: "sem is required" });
    }

    const semNum = Number(sem);
    if (!Number.isFinite(semNum)) {
      return res.status(400).json({ ok: false, msg: "Invalid sem" });
    }

    // source of truth for dept
    const me = await Student.findOne({ roll }).select("-_id roll name dept batch");
    if (!me) return res.status(404).json({ ok: false, msg: "Student not found" });

    const dept = me.dept;

    // Build "SGPA for this sem" list (one row per student for that sem)
    const rows = await Student.aggregate([
      {
        $lookup: {
          from: "academics",
          let: { r: "$roll" },
          pipeline: [
            { $match: { $expr: { $eq: ["$roll", "$$r"] } } },
            { $match: { sem: semNum } },
            { $limit: 1 }, // unique roll+sem
          ],
          as: "acad",
        },
      },
      { $unwind: "$acad" },
      { $match: { "acad.sgpa": { $ne: null } } },
      {
        $project: {
          _id: 0,
          roll: 1,
          name: 1,
          dept: 1,
          sem: "$acad.sem",
          sgpa: "$acad.sgpa",
        },
      },
      { $sort: { sgpa: -1, roll: 1 } },
    ]);

    if (!rows.length) {
      return res.json({
        ok: true,
        me,
        msg: `No SGPA data available for sem ${semNum}`,
        overall: null,
        department: null,
      });
    }

    // overall rank
    const myIndex = rows.findIndex((x) => x.roll === roll);
    const myOverallRank = myIndex >= 0 ? myIndex + 1 : null;
    const myRow = myIndex >= 0 ? rows[myIndex] : null;

    // topper overall
    const overallTopper = rows[0];

    // dept-only list
    const deptRows = rows.filter((x) => x.dept === dept);
    const deptTopper = deptRows.length ? deptRows[0] : null;

    // dept rank
    const myDeptIndex = deptRows.findIndex((x) => x.roll === roll);
    const myDeptRank = myDeptIndex >= 0 ? myDeptIndex + 1 : null;

    // averages
    const overallAvg = Number(
      (rows.reduce((s, x) => s + (Number(x.sgpa) || 0), 0) / rows.length).toFixed(2)
    );

    let deptAvg = null;
    if (deptRows.length) {
      deptAvg = Number(
        (deptRows.reduce((s, x) => s + (Number(x.sgpa) || 0), 0) / deptRows.length).toFixed(2)
      );
    }

    res.json({
      ok: true,
      me,
      my: myRow
        ? {
            sem: semNum,
            sgpa: myRow.sgpa,
            overallRank: myOverallRank,
            overallTotal: rows.length,
            deptRank: myDeptRank,
            deptTotal: deptRows.length,
          }
        : {
            sem: semNum,
            sgpa: null,
            overallRank: null,
            overallTotal: rows.length,
            deptRank: null,
            deptTotal: deptRows.length,
          },
      overall: {
        topper: overallTopper,
        averageSgpa: overallAvg,
      },
      department: {
        dept,
        topper: deptTopper,
        averageSgpa: deptAvg,
      },
      compare: {
        top5Overall: rows.slice(0, 5),
        top5Dept: deptRows.slice(0, 5),
      },
    });
  } catch (err) {
    res.status(500).json({ ok: false, msg: "Server error", error: err.message });
  }
});
// GET /students/benchmark/ps?skill=PYTHON&level=2
router.get("/benchmark/ps", requireAuth, async (req, res) => {
  try {
    const roll = req.user?.roll;
    if (!roll) {
      return res.status(400).json({ ok: false, msg: "Token has no roll (not a student account)" });
    }

    const { skill, level } = req.query;

    if (!skill) return res.status(400).json({ ok: false, msg: "skill is required" });
    if (level === undefined) return res.status(400).json({ ok: false, msg: "level is required" });

    const skillNorm = String(skill).trim().toUpperCase();

    const levelNum = Number(level);
    if (!Number.isFinite(levelNum)) {
      return res.status(400).json({ ok: false, msg: "Invalid level" });
    }

    // source of truth for dept
    const me = await Student.findOne({ roll }).select("-_id roll name dept batch");
    if (!me) return res.status(404).json({ ok: false, msg: "Student not found" });

    const dept = me.dept;

    // Build ranking list for this skill+level
    const rows = await Student.aggregate([
      {
        $lookup: {
          from: "psresults",
          let: { r: "$roll" },
          pipeline: [
            { $match: { $expr: { $eq: ["$roll", "$$r"] } } },
            { $match: { skill: skillNorm, level: levelNum } },
            { $limit: 1 }, // unique roll+skill+level
          ],
          as: "ps",
        },
      },
      { $unwind: "$ps" },

      { $match: { "ps.points": { $ne: null } } },

      {
        $project: {
          _id: 0,
          roll: 1,
          name: 1,
          dept: 1,
          skill: "$ps.skill",
          level: "$ps.level",
          points: "$ps.points",
          attempts: "$ps.attempts",
          status: "$ps.status",
          date: "$ps.date",
        },
      },

      // Rank by points desc, tie-break by attempts asc
      { $sort: { points: -1, attempts: 1, roll: 1 } },
    ]);

    if (!rows.length) {
      return res.json({
        ok: true,
        me,
        msg: `No PS data found for skill=${skillNorm}, level=${levelNum}`,
        overall: null,
        department: null,
      });
    }

    // overall rank
    const myIndex = rows.findIndex((x) => x.roll === roll);
    const myOverallRank = myIndex >= 0 ? myIndex + 1 : null;
    const myRow = myIndex >= 0 ? rows[myIndex] : null;

    // topper overall
    const overallTopper = rows[0];

    // dept list
    const deptRows = rows.filter((x) => x.dept === dept);
    const deptTopper = deptRows.length ? deptRows[0] : null;

    // dept rank
    const myDeptIndex = deptRows.findIndex((x) => x.roll === roll);
    const myDeptRank = myDeptIndex >= 0 ? myDeptIndex + 1 : null;

    // averages
    const overallAvg = Number(
      (rows.reduce((s, x) => s + (Number(x.points) || 0), 0) / rows.length).toFixed(2)
    );

    let deptAvg = null;
    if (deptRows.length) {
      deptAvg = Number(
        (deptRows.reduce((s, x) => s + (Number(x.points) || 0), 0) / deptRows.length).toFixed(2)
      );
    }

    res.json({
      ok: true,
      me,
      my: myRow
        ? {
            skill: skillNorm,
            level: levelNum,
            points: myRow.points,
            attempts: myRow.attempts,
            status: myRow.status,
            overallRank: myOverallRank,
            overallTotal: rows.length,
            deptRank: myDeptRank,
            deptTotal: deptRows.length,
          }
        : {
            skill: skillNorm,
            level: levelNum,
            points: null,
            attempts: null,
            status: null,
            overallRank: null,
            overallTotal: rows.length,
            deptRank: null,
            deptTotal: deptRows.length,
          },
      overall: {
        topper: overallTopper,
        averagePoints: overallAvg,
      },
      department: {
        dept,
        topper: deptTopper,
        averagePoints: deptAvg,
      },
      compare: {
        top5Overall: rows.slice(0, 5),
        top5Dept: deptRows.slice(0, 5),
      },
    });
  } catch (err) {
    res.status(500).json({ ok: false, msg: "Server error", error: err.message });
  }
});


export default router;
