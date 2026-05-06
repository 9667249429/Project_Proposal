const mongoose = require("mongoose");

const topicSchema = new mongoose.Schema({
  title: String,
  language: String,
  facultyId: mongoose.Schema.Types.ObjectId,
  maxGroups: {
    type: Number,
    default: 3
  },
  approvedGroupsCount: {
    type: Number,
    default: 0
  },
  isAssigned: {
    type: Boolean,
    default: false
  }
});

module.exports = mongoose.model("Topic", topicSchema);