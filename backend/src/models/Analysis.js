import mongoose from 'mongoose'

const analysisSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    resume: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume' }, // no longer required

    source: { type: String, enum: ['builder', 'upload'], default: 'builder' },
    fileName: String,
    resumeText: { type: String, select: false }, // extracted text of an uploaded file
    targetRole: { type: String, trim: true },

    overallScore: Number,
    breakdown: {
      atsCompatibility: Number,
      skills: Number,
      experience: Number,
      projects: Number,
      keywords: Number,
      achievements: Number,
      formatting: Number,
    },

    missingSections: [String],
    strengths: [String],
    weakStatements: [{ original: String, suggestion: String }],
    missingKeywords: [String],
    suggestions: [String],
  },
  { timestamps: true }
)

export default mongoose.model('Analysis', analysisSchema)