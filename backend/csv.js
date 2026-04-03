import fs from "fs";

const depts = ["CSE", "ECE", "EEE", "MECH", "IT"];
const skills = ["C", "Java", "Python", "SQL", "DSA"];

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randFloat(min, max) {
  return (Math.random() * (max - min) + min).toFixed(2);
}

// --------------------
// 1) students.csv (100)
// --------------------
let students = "roll,name,dept,batch\n";
for (let i = 1; i <= 100; i++) {
  const roll = `STD${String(i).padStart(3, "0")}`;
  const name = `Student${i}`;
  const dept = depts[i % depts.length];
  const batch = "2023";
  students += `${roll},${name},${dept},${batch}\n`;
}
fs.writeFileSync("students.csv", students);

// ---------------------
// 2) academics.csv (100)
// ---------------------
let academics = "roll,sem,sgpa,cgpa\n";
for (let i = 1; i <= 100; i++) {
  const roll = `STD${String(i).padStart(3, "0")}`;
  const sem = 4;
  const sgpa = randFloat(6.0, 9.8);
  const cgpa = randFloat(6.0, 9.5);
  academics += `${roll},${sem},${sgpa},${cgpa}\n`;
}
fs.writeFileSync("academics.csv", academics);

// ------------------------
// 3) ps_results.csv (200+)
// each student has 2 skills and 2 levels
// ------------------------
let ps = "roll,skill,level,attempts,points,status,date\n";

for (let i = 1; i <= 100; i++) {
  const roll = `STD${String(i).padStart(3, "0")}`;

  // each student gets 2 random skills
  const skill1 = skills[rand(0, skills.length - 1)];
  let skill2 = skills[rand(0, skills.length - 1)];
  while (skill2 === skill1) skill2 = skills[rand(0, skills.length - 1)];

  const chosenSkills = [skill1, skill2];

  for (const sk of chosenSkills) {
    for (let level = 1; level <= 2; level++) {
      const attempts = rand(1, 4);
      const points = rand(30, 100);
      const status = points >= 60 ? "PASS" : "FAIL";
      const date = `2026-02-${String(rand(1, 9)).padStart(2, "0")}`;
      ps += `${roll},${sk},${level},${attempts},${points},${status},${date}\n`;
    }
  }
}

fs.writeFileSync("ps_results.csv", ps);

console.log("✅ Generated: students.csv, academics.csv, ps_results.csv");
