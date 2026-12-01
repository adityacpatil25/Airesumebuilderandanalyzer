import mongoose from 'mongoose'

const resumeSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, default: 'My Resume', trim: true },
    templateId: { type: Number, enum: [1, 2, 3, 4], default: 1 },

    personalInfo: {
      fullName: { type: String, trim: true },
      jobTitle: { type: String, trim: true },
      email: { type: String, trim: true },
      phone: { type: String, trim: true },
      location: { type: String, trim: true },
      linkedin: { type: String, trim: true },
      github: { type: String, trim: true },
      portfolio: { type: String, trim: true },
      photoUrl: { type: String, trim: true }, // used by Template 4
    },

    summary: { type: String, trim: true },

    education: [
      {
        degree: String,
        college: String,
        cgpa: String,
        startYear: String,
        endYear: String,
      },
    ],

    skills: [String],

    experience: [
      {
        company: String,
        role: String,
        duration: String,
        responsibilities: [String],
      },
    ],

    projects: [
      {
        name: String,
        description: String,
        technologies: [String],
        github: String,
        liveDemo: String,
      },
    ],

    certifications: [String],
    achievements: [String],
    internships: [
      {
        company: String,
        role: String,
        duration: String,
        description: String,
      },
    ],
    languages: [String],
    interests: [String],
  },
  { timestamps: true }
)

export default mongoose.model('Resume', resumeSchema)