const router = require("express").Router();
const Topic = require("../models/Topic");
const Faculty = require("../models/Faculty");

router.post("/add", async (req, res) => {
  try {
    const { title, language, email, maxGroups } = req.body;

    const faculty = await Faculty.findOne({ email });

    if (!faculty) {
      return res.status(404).json({ msg: "Faculty not found" });
    }

    const topic = new Topic({
      title,
      language,
      facultyId: faculty._id,
      maxGroups: maxGroups || 3
    });

    await topic.save();

    res.json({ msg: "Topic Added Successfully", topic });

  } catch (err) {
    console.log(err);
    res.status(500).json({ msg: "Server Error" });
  }
});


router.get("/", async (req, res) => {
  try {
    const topics = await Topic.find().populate("facultyId", "email");

    res.json(topics);

  } catch (err) {
    console.log(err);
    res.status(500).json({ msg: "Error fetching topics" });
  }
});


router.get("/:email", async (req, res) => {
  try {
    const email = req.params.email;

    console.log("Faculty Email:", email);

    const faculty = await Faculty.findOne({ email });

    if (!faculty) {
      console.log("❌ Faculty not found");
      return res.json([]);
    }

    console.log("✅ Faculty ID:", faculty._id);

    const topics = await Topic.find({ facultyId: faculty._id });

    console.log("✅ Topics Found:", topics);

    res.json(topics);

  } catch (err) {
    console.log(err);
    res.status(500).json({ msg: "Error fetching topics" });
  }
});


// ================= DELETE =================
router.delete("/delete/:id", async (req, res) => {
  try {
    await Topic.findByIdAndDelete(req.params.id);
    res.json({ msg: "Topic Deleted" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ msg: "Error deleting topic" });
  }
});


// ================= UPDATE =================
router.put("/update/:id", async (req, res) => {
  try {
    const { title, language, maxGroups } = req.body;
 
    const topic = await Topic.findById(req.params.id);
    if (!topic) return res.status(404).json({ msg: "Topic not found" });

    topic.title = title || topic.title;
    topic.language = language || topic.language;
    if (maxGroups !== undefined) topic.maxGroups = maxGroups;

    // Re-evaluate isAssigned status based on new limit
    if (topic.approvedGroupsCount >= topic.maxGroups) {
      topic.isAssigned = true;
    } else {
      topic.isAssigned = false;
    }

    await topic.save();
    res.json(topic);

  } catch (err) {
    console.log(err);
    res.status(500).json({ msg: "Error updating topic" });
  }
});

module.exports = router;