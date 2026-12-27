import Application, { APPLICATION_STATUSES } from "../models/Application.js";

/**
 * GET /api/applications
 * Supports ?search=..., ?status=..., ?workMode=..., ?priority=..., ?sort=newest|oldest|company|priority
 */
export async function getApplications(req, res, next) {
  try {
    const { search, status, workMode, priority, sort = "newest" } = req.query;
    const filter = { user: req.user._id };

    if (status && status !== "All") {
      filter.status = status;
    }

    if (workMode && workMode !== "All") {
      filter.workMode = workMode;
    }

    if (priority && priority !== "All") {
      filter.priority = priority;
    }

    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      filter.$or = [
        { company: regex },
        { role: regex },
        { location: regex },
        { tags: regex },
      ];
    }

    const sortOptions = {
      newest: { appliedDate: -1, createdAt: -1 },
      oldest: { appliedDate: 1, createdAt: 1 },
      company: { company: 1, createdAt: -1 },
      followUp: { followUpDate: 1, createdAt: -1 },
    };

    const applications = await Application.find(filter).sort(
      sortOptions[sort] || sortOptions.newest
    );

    res.json({
      success: true,
      count: applications.length,
      data: applications,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/applications/stats
 * Aggregates counts per status, response rate, and upcoming follow-ups for the user.
 */
export async function getApplicationStats(req, res, next) {
  try {
    const grouped = await Application.aggregate([
      { $match: { user: req.user._id } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    const byStatus = Object.fromEntries(
      APPLICATION_STATUSES.map((status) => [status, 0])
    );

    let total = 0;
    for (const item of grouped) {
      if (item._id in byStatus) {
        byStatus[item._id] = item.count;
      }
      total += item.count;
    }

    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);

    const upcomingFollowUps = await Application.countDocuments({
      user: req.user._id,
      status: { $nin: ["Rejected", "Offer"] },
      followUpDate: { $ne: null, $lte: nextWeek },
    });

    const activeSubmissions = total - byStatus.Wishlist;
    const responses = byStatus.Interview + byStatus.Offer + byStatus.Rejected;
    const responseRate =
      activeSubmissions > 0
        ? Math.round((responses / activeSubmissions) * 100)
        : 0;

    res.json({
      success: true,
      data: {
        total,
        byStatus,
        responseRate,
        upcomingFollowUps,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/applications/:id
 */
export async function getApplicationById(req, res, next) {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    res.json({ success: true, data: application });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/applications
 */
export async function createApplication(req, res, next) {
  try {
    const payload = { ...req.body, user: req.user._id };
    if (!payload.followUpDate) {
      payload.followUpDate = null;
    }
    const application = await Application.create(payload);
    res.status(201).json({
      success: true,
      message: "Application created successfully",
      data: application,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/applications/:id
 */
export async function updateApplication(req, res, next) {
  try {
    const payload = { ...req.body };
    delete payload.user;
    if (!payload.followUpDate) {
      payload.followUpDate = null;
    }

    const application = await Application.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      payload,
      { new: true, runValidators: true }
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    res.json({
      success: true,
      message: "Application updated successfully",
      data: application,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/applications/:id/status
 */
export async function updateApplicationStatus(req, res, next) {
  try {
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({
        success: false,
        message: "Status is required",
      });
    }

    const application = await Application.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { status },
      { new: true, runValidators: true }
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    res.json({
      success: true,
      message: "Status updated",
      data: application,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/applications/:id
 */
export async function deleteApplication(req, res, next) {
  try {
    const application = await Application.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    res.json({
      success: true,
      message: "Application deleted successfully",
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/applications/seed
 * Inserts sample applications for first-time users to explore the pipeline.
 */
export async function seedSampleApplications(req, res, next) {
  try {
    const existingCount = await Application.countDocuments({ user: req.user._id });
    if (existingCount > 0) {
      return res.status(400).json({
        success: false,
        message: "Sample data can only be loaded when your list is empty.",
      });
    }

    const today = new Date();
    const daysFromNow = (offset) => {
      const d = new Date(today);
      d.setDate(d.getDate() + offset);
      return d;
    };

    const samples = [
      {
        user: req.user._id,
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
        tags: ["Internship", "Product", "Engineering"],
        notes: "Technical round 1 cleared; hiring manager round scheduled.",
      },
      {
        user: req.user._id,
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
        notes: "Submitted online assessment and case study.",
      },
      {
        user: req.user._id,
        company: "Postman",
        role: "Solutions Engineer",
        status: "Offer",
        priority: "High",
        workMode: "Hybrid",
        location: "Bengaluru",
        salary: "20 LPA",
        jobUrl: "https://www.postman.com/company/careers/",
        appliedDate: daysFromNow(-18),
        tags: ["APIs", "Customer Success", "Cloud"],
        notes: "Verbal offer received; reviewing compensation breakdown.",
      },
      {
        user: req.user._id,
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
        user: req.user._id,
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
        user: req.user._id,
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

    const created = await Application.insertMany(samples);
    res.status(201).json({
      success: true,
      message: "Sample applications loaded.",
      data: created,
    });
  } catch (err) {
    next(err);
  }
}
