/**
 * Development seeder: 50 job seekers, 50 approved recruiters, 100 open jobs, industries and skills.
 * No job applications are created.
 *
 *   npm run seed           add the data (refuses if seeded data already exists)
 *   npm run seed:reset     remove previously seeded data, then seed again
 *   npm run seed:clear     only remove previously seeded data
 *
 * Seeded accounts all use emails at SEED_DOMAIN, which is how --reset / --clear find them.
 * Industries and skills are shared with real data, so they are only ever added (never deleted).
 */
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcrypt";

import Users from "./Models/userModel.js";
import Jobs from "./Models/jobsModel.js";
import Industries from "./Models/industriesModel.js";
import Skills from "./Models/skillsModel.js";
import JobPreference from "./Models/JobPreferenceModel.js";
import userSkills from "./Models/userSkillsModel.js";

dotenv.config();

const SEED_DOMAIN = "seed.jobvista.test";
const SEED_PASSWORD = "Seed@1234"; // meets the sign-up rule: upper, lower, digit, symbol, 8+
const USER_COUNT = 50;
const RECRUITER_COUNT = 50;
const JOBS_PER_RECRUITER = 2;

// ---------- deterministic randomness, so every run produces the same data ----------
let state = 20241202;
const rand = () => {
  state = (state * 1664525 + 1013904223) % 4294967296;
  return state / 4294967296;
};
const pick = (list) => list[Math.floor(rand() * list.length)];
const between = (min, max) => Math.floor(rand() * (max - min + 1)) + min;
const sample = (list, n) => {
  const pool = [...list];
  const out = [];
  while (out.length < n && pool.length) out.push(pool.splice(Math.floor(rand() * pool.length), 1)[0]);
  return out;
};
const daysAgo = (d) => new Date(Date.now() - d * 24 * 60 * 60 * 1000);

// ---------- reference data ----------
const INDUSTRIES = [
  "Information Technology", "Finance", "Healthcare", "Education", "Retail", "Manufacturing",
  "Marketing & Advertising", "Hospitality", "Logistics", "Real Estate", "Media & Entertainment", "Telecommunications",
];

const SKILLS = [
  "JavaScript", "TypeScript", "React", "Node.js", "Express", "MongoDB", "SQL", "Python", "Java", "C++",
  "HTML", "CSS", "Git", "REST APIs", "Figma", "UI Design", "Data Analysis", "Excel", "Power BI", "Tableau",
  "Digital Marketing", "SEO", "Content Writing", "Social Media", "Sales", "Negotiation", "Customer Service",
  "Communication", "Teamwork", "Problem Solving", "Accounting", "Tally", "Bookkeeping", "Project Management",
  "Recruiting", "Teaching", "Nursing", "Inventory Management", "Graphic Design", "Video Editing",
];

const FIRST = [
  "Aarav", "Riya", "Arjun", "Ananya", "Rahul", "Sneha", "Vikram", "Meera", "Karthik", "Diya", "Rohan", "Fatima",
  "Aditya", "Nisha", "Sanjay", "Priya", "Farhan", "Lakshmi", "Nikhil", "Aisha", "Varun", "Kavya", "Imran", "Pooja",
  "Joel", "Neha", "Siddharth", "Anjali", "Manu", "Sara",
];
const LAST = [
  "Menon", "Nair", "Sharma", "Iyer", "Khan", "Pillai", "Reddy", "Das", "Varghese", "Thomas", "Gupta", "Joseph",
  "Kurian", "Patel", "Rao", "Mathew", "Bose", "Shetty", "George", "Ali",
];
const SEEKER_TITLES = [
  "Computer Science Graduate", "B.Com Graduate", "MBA Student", "Frontend Developer (Fresher)", "Design Student",
  "Aspiring Data Analyst", "Commerce Graduate", "Nursing Graduate", "Marketing Intern", "Customer Support Associate",
  "Mechanical Engineering Graduate", "BCA Student",
];
const RECRUITER_TITLES = ["HR Manager", "Talent Acquisition Lead", "Recruiter", "HR Executive", "Hiring Manager", "Founder"];
const COMPANIES = [
  "Northwind Labs", "Harbor & Co.", "Studio Oak", "Brightpath Finance", "Kerala Health Partners", "Monsoon Media",
  "Greenleaf Retail", "Tidewater Logistics", "Lighthouse Learning", "Cedar Systems", "Spice Route Hospitality",
  "Bluewave Telecom", "Coastline Realty", "Pixel Forge", "Ironclad Manufacturing",
];
const LOCATIONS = ["India", "India", "India", "India", "United Arab Emirates", "Singapore", "United Kingdom", "Canada"];
const EDUCATION = ["10th", "Plus Two", "Bachelor's Degree", "Bachelor's Degree", "Master's Degree", "PhD"];
const GENDERS = ["Male", "Female", "Other"];
const JOB_TYPES = ["Full-Time", "Part-Time", "Remote", "Internship", "Freelance", "Temporary"];
const PREF_JOB_TYPES = ["Full-Time", "Part-Time", "Contract", "Temporary", "Freelance"];

// Roles with the skills and pay band that fit them.
const ROLES = [
  { role: "Junior Frontend Developer", skills: ["JavaScript", "React", "HTML", "CSS", "Git"], pay: [300000, 600000] },
  { role: "Backend Developer (Node.js)", skills: ["Node.js", "Express", "MongoDB", "REST APIs", "Git"], pay: [350000, 700000] },
  { role: "Graduate Software Engineer", skills: ["Java", "SQL", "Git", "Problem Solving"], pay: [400000, 800000] },
  { role: "Data Analyst Trainee", skills: ["Excel", "SQL", "Power BI", "Data Analysis"], pay: [300000, 550000] },
  { role: "UI/UX Design Intern", skills: ["Figma", "UI Design", "Graphic Design"], pay: [150000, 300000] },
  { role: "Digital Marketing Executive", skills: ["Digital Marketing", "SEO", "Social Media", "Content Writing"], pay: [250000, 450000] },
  { role: "Sales Associate", skills: ["Sales", "Negotiation", "Communication"], pay: [220000, 400000] },
  { role: "Customer Support Executive", skills: ["Customer Service", "Communication", "Teamwork"], pay: [200000, 350000] },
  { role: "Junior Accountant", skills: ["Accounting", "Tally", "Bookkeeping", "Excel"], pay: [240000, 420000] },
  { role: "Content Writer", skills: ["Content Writing", "SEO", "Communication"], pay: [220000, 400000] },
  { role: "Project Coordinator", skills: ["Project Management", "Communication", "Excel"], pay: [300000, 520000] },
  { role: "HR Recruiter (Fresher)", skills: ["Recruiting", "Communication", "Negotiation"], pay: [220000, 380000] },
  { role: "Staff Nurse", skills: ["Nursing", "Communication", "Teamwork"], pay: [250000, 450000] },
  { role: "Warehouse Supervisor", skills: ["Inventory Management", "Teamwork", "Problem Solving"], pay: [240000, 420000] },
  { role: "Video Editor", skills: ["Video Editing", "Graphic Design", "Social Media"], pay: [200000, 420000] },
  { role: "Python Developer Intern", skills: ["Python", "SQL", "Git", "Problem Solving"], pay: [180000, 360000] },
];

const describe = (role, company) =>
  `${company} is hiring a ${role} to join a friendly, growing team.\n\n` +
  `What you'll do:\n- Learn from experienced teammates and own real work from your first month\n` +
  `- Collaborate with colleagues across teams and share ideas openly\n- Grow your skills with regular feedback and training\n\n` +
  `Who we're looking for:\n- Curious, reliable and eager to learn\n- Freshers are welcome to apply\n\n` +
  `We review every application and reply to everyone.`;

// ---------- helpers ----------
const seedEmail = (prefix, i) => `${prefix}${String(i).padStart(2, "0")}@${SEED_DOMAIN}`;
const seedEmailRegex = new RegExp(`@${SEED_DOMAIN.replace(/\./g, "\\.")}$`, "i");
const mobile = () => String(between(7000000000, 9999999999));

/** Add names that don't exist yet (case-insensitive); return name -> document for all of them. */
async function ensureByName(Model, field, names) {
  const existing = await Model.find({});
  const byLower = new Map(existing.map((d) => [String(d[field]).toLowerCase(), d]));
  const missing = names.filter((n) => !byLower.has(n.toLowerCase()));
  if (missing.length) {
    const created = await Model.insertMany(missing.map((n) => ({ [field]: n })));
    created.forEach((d) => byLower.set(String(d[field]).toLowerCase(), d));
  }
  return { map: new Map(names.map((n) => [n, byLower.get(n.toLowerCase())])), added: missing.length };
}

async function clearSeeded() {
  const seeded = await Users.find({ email: seedEmailRegex }).select("_id");
  const ids = seeded.map((u) => u._id);
  const [jobs, prefs, skills, users] = await Promise.all([
    Jobs.deleteMany({ recruiterId: { $in: ids } }),
    JobPreference.deleteMany({ userId: { $in: ids } }),
    userSkills.deleteMany({ userId: { $in: ids } }),
    Users.deleteMany({ _id: { $in: ids } }),
  ]);
  console.log(`Removed seeded data: ${users.deletedCount} accounts, ${jobs.deletedCount} jobs, ${prefs.deletedCount} preferences, ${skills.deletedCount} skill lists.`);
}

async function seed() {
  const { map: industries, added: industriesAdded } = await ensureByName(Industries, "industryName", INDUSTRIES);
  const { map: skills, added: skillsAdded } = await ensureByName(Skills, "skill", SKILLS);
  const industryIds = [...industries.values()].map((d) => d._id);
  const skillRef = (name) => ({ _id: skills.get(name)._id, skill: skills.get(name).skill });

  // insertMany skips the model's pre-save hook, so hash once here.
  const password = await bcrypt.hash(SEED_PASSWORD, 10);

  const people = (count, prefix, extra) =>
    Array.from({ length: count }, (_, k) => {
      const firstName = pick(FIRST);
      const lastName = pick(LAST);
      const created = daysAgo(between(1, 330)); // spread across the year so the admin charts have a trend
      return {
        firstName,
        lastName,
        email: seedEmail(prefix, k + 1),
        mobile: mobile(),
        location: pick(LOCATIONS),
        gender: pick(GENDERS),
        education: pick(EDUCATION),
        industryType: pick(industryIds),
        password,
        isBlocked: false,
        profileImg: null,
        createdAt: created,
        updatedAt: created,
        ...extra(firstName, lastName),
      };
    });

  const seekers = await Users.insertMany(
    people(USER_COUNT, "user", () => ({ title: pick(SEEKER_TITLES), roles: ["user"], isAccepted: true })),
    { timestamps: false }
  );

  const recruiters = await Users.insertMany(
    people(RECRUITER_COUNT, "recruiter", () => ({
      title: pick(RECRUITER_TITLES),
      companyName: pick(COMPANIES),
      roles: ["recruiter"],
      isAccepted: true, // approved, so they can sign in straight away
    })),
    { timestamps: false }
  );

  // Each job seeker gets a preference and 3-6 skills, matching what onboarding would create.
  await JobPreference.insertMany(
    seekers.map((u) => {
      const r = pick(ROLES);
      return { userId: u._id, jobTitle: r.role, jobType: pick(PREF_JOB_TYPES), minPay: Math.round(r.pay[0] / 10000) * 10000 };
    })
  );
  await userSkills.insertMany(seekers.map((u) => ({ userId: u._id, skills: sample(SKILLS, between(3, 6)).map(skillRef) })));

  const jobs = recruiters.flatMap((rec) =>
    Array.from({ length: JOBS_PER_RECRUITER }, () => {
      const r = pick(ROLES);
      const minExp = between(0, 2);
      const minPay = Math.round(between(r.pay[0], (r.pay[0] + r.pay[1]) / 2) / 10000) * 10000;
      const maxPay = Math.round(between(minPay + 50000, r.pay[1] + 100000) / 10000) * 10000;
      const showContact = rand() < 0.5;
      const created = daysAgo(between(0, 60));
      return {
        recruiterId: rec._id,
        jobRole: r.role,
        company: rec.companyName,
        industryType: rec.industryType,
        jobType: sample(JOB_TYPES, between(1, 2)),
        openings: between(1, 8),
        description: describe(r.role, rec.companyName),
        salaryRange: { minimum: minPay, maximum: maxPay },
        rate: "Per Year",
        qualification: pick(["Plus Two", "Bachelor's Degree", "Bachelor's Degree", "Master's Degree"]),
        experience: { minimum: minExp, maximum: minExp + between(1, 3) },
        skills: r.skills.map(skillRef),
        location: rec.location,
        deadline: rand() < 0.6 ? daysAgo(-between(14, 75)) : null, // future deadline, or none
        recruited: false, // open: shown on the Jobs page
        email: showContact ? rec.email : null,
        mobile: showContact ? Number(rec.mobile) : null,
        applicationCount: 0, // no applications are seeded
        createdAt: created,
        updatedAt: created,
      };
    })
  );
  await Jobs.insertMany(jobs, { timestamps: false });

  console.log("Seeded:");
  console.log(`  industries  +${industriesAdded} (now ${INDUSTRIES.length} available from this list)`);
  console.log(`  skills      +${skillsAdded} (now ${SKILLS.length} available from this list)`);
  console.log(`  job seekers  ${seekers.length}  e.g. ${seekers[0].email}`);
  console.log(`  recruiters   ${recruiters.length}  e.g. ${recruiters[0].email}`);
  console.log(`  jobs         ${jobs.length}  (open, no applications)`);
  console.log(`Password for every seeded account: ${SEED_PASSWORD}`);
}

async function main() {
  const args = new Set(process.argv.slice(2));
  if (!process.env.MONGO_URL) throw new Error("MONGO_URL is not set. Run from the project root so .env is found.");

  await mongoose.connect(process.env.MONGO_URL);
  console.log(`Connected to ${mongoose.connection.host}/${mongoose.connection.name}`);

  if (args.has("--clear") || args.has("--reset")) await clearSeeded();
  if (args.has("--clear")) return;

  const already = await Users.countDocuments({ email: seedEmailRegex });
  if (already > 0) {
    console.log(`Found ${already} seeded accounts already. Use "npm run seed:reset" to replace them.`);
    return;
  }
  await seed();
}

main()
  .catch((err) => {
    console.error("Seeding failed:", err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
