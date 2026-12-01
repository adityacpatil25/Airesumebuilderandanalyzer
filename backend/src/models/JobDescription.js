import mongoose from 'mongoose'

const requirementSchema = new mongoose.Schema(
  {
    skill: String,
    importance: { type: String, enum: ['must', 'nice'], default: 'must' },
    evidence: String, // where the resume shows it (empty if missing)
  },
  { _id: false }
)

const jobDescriptionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
      resume: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume' },
    analysis: { type: mongoose.Schema.Types.ObjectId, ref: 'Analysis' }, // uploaded resume

    title: { type: String, trim: true }, // job title found in the JD
    text: { type: String, required: true },

    matchPercentage: Number,
    matched: [requirementSchema],
    missing: [requirementSchema],
    suggestions: [String],
  },
  { timestamps: true }
)

export default mongoose.model('JobDescription', jobDescriptionSchema)