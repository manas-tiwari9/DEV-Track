import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "../models/User.js";
import Application from "../models/Application.js";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/devtrack";

async function seedDatabase() {
  await mongoose.connect(MONGO_URI);
  console.log(`Connected to MongoDB: ${MONGO_URI}`);

  const demoEmail = "demo@devtrack.app";
  let user = await User.findOne({ email: demoEmail });

  if (!user) {
    user = await User.create({
      name: "Alex Rivera",
      email: demoEmail,
      password: "Password123",
      targetRole: "Software & Product Roles",
    });
    console.log("Created demo user:", demoEmail);
  } else {
    console.log("Demo user already exists:", demoEmail);
  }

  const existingCount = await Application.countDocuments({ user: user._id });
  if (existingCount > 0) {
    console.log(`Demo user already has ${existingCount} applications. Skipping sample insert.`);
    await mongoose.disconnect();
    return;
  }

  const today = new Date();
  const daysFromNow = (offset) => {
    const d = new Date(today);
    d.setDate(d.getDate() + offset);
    return d;
  };

  const sampleApplications = [
    {
      user: user._id,
      company: "Razorpay",
      role: "Software Engineering Intern",
      status: "Interview",
      priority: "High",
      workMode: "Hybrid",
      location: "Bengaluru",
      salary: "₹50k/mo",
      jobUrl: "https://razorpay.com/jobs",
      appliedDate: daysFromNow(-8),
      followUpDate: daysFromNow(2),
      tags: ["Internship", "Engineering", "Fintech"],
      notes: "Technical round 1 cleared; hiring manager round scheduled.",
    },
    {
      user: user._id,
      company: "Atlassian",
      role: "Associate Product Analyst",
      status: "Applied",
      priority: "High",
      workMode: "Remote",
      location: "India (Remote)",
      salary: "22 LPA",
      jobUrl: "https://www.atlassian.com/company/careers",
      appliedDate: daysFromNow(-4),
      followUpDate: daysFromNow(5),
      tags: ["Analytics", "SQL", "Product"],
      notes: "Submitted online assessment and product case study.",
    },
    {
      user: user._id,
      company: "Postman",
      role: "Solutions Engineer",
      status: "Offer",
      priority: "High",
      workMode: "Hybrid",
      location: "Bengaluru",
      salary: "20 LPA",
      jobUrl: "https://www.postman.com/company/careers/",
      appliedDate: daysFromNow(-18),
      tags: ["APIs", "Cloud", "Customer Success"],
      notes: "Verbal offer received; reviewing compensation breakdown.",
    },
    {
      user: user._id,
      company: "Figma",
      role: "Product Design Intern",
      status: "Wishlist",
      priority: "Medium",
      workMode: "Remote",
      location: "Global Remote",
      salary: "$45/hr",
      jobUrl: "https://www.figma.com/careers/",
      appliedDate: today,
      tags: ["UI/UX", "Internship", "Design Systems"],
      notes: "Polish portfolio case studies before submitting.",
    },
    {
      user: user._id,
      company: "Swiggy",
      role: "Business Operations Intern",
      status: "Rejected",
      priority: "Low",
      workMode: "Onsite",
      location: "Bengaluru",
      salary: "₹35k/mo",
      appliedDate: daysFromNow(-25),
      tags: ["Operations", "Strategy", "Internship"],
      notes: "Good feedback on structured problem solving; revisit next cycle.",
    },
    {
      user: user._id,
      company: "Stripe",
      role: "New Grad Software Engineer",
      status: "Interview",
      priority: "High",
      workMode: "Hybrid",
      location: "Dublin / Remote",
      salary: "€75k",
      jobUrl: "https://stripe.com/jobs",
      appliedDate: daysFromNow(-11),
      followUpDate: daysFromNow(3),
      tags: ["New Grad", "Backend", "Payments"],
      notes: "Integration interview scheduled for next week.",
    },
  ];

  await Application.insertMany(sampleApplications);
  console.log(`Seeded ${sampleApplications.length} sample applications for ${demoEmail}.`);
  await mongoose.disconnect();
}

seedDatabase().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
