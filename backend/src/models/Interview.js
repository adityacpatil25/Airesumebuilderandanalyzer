import mongoose from 'mongoose'

const turnSchema = new mongoose.Schema(
  {
    type: String, // introduction, project, technical, follow-up ...
    isFollowUp: { type: Boolean, default: false },
    question: String,
    answer: String,
    evaluation: {
      score: Number, // 0-10
      relevance: Number, // 0-10
      technical: Number, // 0-10, null for non-technical questions
      communication: Number, // 0-10
      feedback: String,
      tip: String,
    },
  },
  { _id: false }
)

const interviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        resume: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume' },
    analysis: { type: mongoose.Schema.Types.ObjectId, ref: 'Analysis' }, // uploaded resume
    role: { type: String, required: true, trim: true },
    totalQuestions: { type: Number, default: 10, min: 5, max: 10 },
    status: { type: String, enum: ['in_progress', 'completed'], default: 'in_progress' },
    turns: [turnSchema],

    report: {
      technicalKnowledge: Number, // percentages
      communication: Number,
      answerRelevance: Number,
      overallScore: Number,
      strengths: [String],
      improvements: [String],
      summary: String,
    },
  },
  { timestamps: true }
)

export default mongoose.model('Interview', interviewSchema)