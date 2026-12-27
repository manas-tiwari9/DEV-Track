import mongoose from "mongoose";

export const APPLICATION_STATUSES = [
  "Wishlist",
  "Applied",
  "Interview",
  "Offer",
  "Rejected",
];

export const WORK_MODES = ["Remote", "Hybrid", "Onsite"];

export const PRIORITIES = ["Low", "Medium", "High"];

const applicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    company: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
      minlength: [1, "Company name cannot be empty"],
      maxlength: [100, "Company name cannot exceed 100 characters"],
    },
    role: {
      type: String,
      required: [true, "Job role is required"],
      trim: true,
      minlength: [2, "Job role must be at least 2 characters"],
      maxlength: [120, "Job role cannot exceed 120 characters"],
    },
    status: {
      type: String,
      enum: {
        values: APPLICATION_STATUSES,
        message: `Status must be one of: ${APPLICATION_STATUSES.join(", ")}`,
      },
      default: "Applied",
    },
    priority: {
      type: String,
      enum: {
        values: PRIORITIES,
        message: `Priority must be one of: ${PRIORITIES.join(", ")}`,
      },
      default: "Medium",
    },
    workMode: {
      type: String,
      enum: {
        values: WORK_MODES,
        message: `Work mode must be one of: ${WORK_MODES.join(", ")}`,
      },
      default: "Remote",
    },
    location: {
      type: String,
      trim: true,
      maxlength: [100, "Location cannot exceed 100 characters"],
      default: "",
    },
    salary: {
      type: String,
      trim: true,
      maxlength: [60, "Salary cannot exceed 60 characters"],
      default: "",
    },
    jobUrl: {
      type: String,
      trim: true,
      default: "",
      validate: {
        validator(val) {
          if (!val) return true;
          try {
            const parsed = new URL(val);
            return parsed.protocol === "http:" || parsed.protocol === "https:";
          } catch {
            return false;
          }
        },
        message: "Job URL must be a valid http:// or https:// URL",
      },
    },
    appliedDate: {
      type: Date,
      default: Date.now,
    },
    followUpDate: {
      type: Date,
      default: null,
    },
    tags: {
      type: [String],
      default: [],
      validate: {
        validator(arr) {
          return arr.length <= 8;
        },
        message: "You can add at most 8 tags",
      },
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, "Notes cannot exceed 1000 characters"],
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

applicationSchema.index({ user: 1, company: 1 });

const Application = mongoose.model("Application", applicationSchema);
export default Application;
