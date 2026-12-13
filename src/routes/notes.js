const express = require("express");
const { ObjectId } = require("mongodb");
const { getDatabase } = require("../config/database");
const { validateNote } = require("../utils/validation");
const events = require("../services/events");

const router = express.Router();
const notes = () => getDatabase().collection("notes");

function parseId(id) {
  return ObjectId.isValid(id) ? new ObjectId(id) : null;
}

router.get("/", async (req, res, next) => {
  try {
    const result = await notes().find({ ownerId: req.user._id })
      .sort({ updatedAt: -1 }).toArray();
    res.json({ count: result.length, notes: result });
  } catch (error) { next(error); }
});

router.post("/", async (req, res, next) => {
  try {
    const checked = validateNote(req.body || {});
    if (checked.error) return res.status(400).json({ message: checked.error });

    const now = new Date();
    const note = { ...checked, ownerId: req.user._id, createdAt: now, updatedAt: now };
    const result = await notes().insertOne(note);
    note._id = result.insertedId;
    events.emit("note:created", { ownerId: req.user._id.toString(), noteId: note._id.toString() });
    res.status(201).json({ message: "Note created successfully.", note });
  } catch (error) { next(error); }
});

router.get("/:id", async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: "Invalid note ID." });
    const note = await notes().findOne({ _id: id, ownerId: req.user._id });
    if (!note) return res.status(404).json({ message: "Note not found." });
    res.json({ note });
  } catch (error) { next(error); }
});

router.put("/:id", async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: "Invalid note ID." });
    const checked = validateNote(req.body || {});
    if (checked.error) return res.status(400).json({ message: checked.error });

    const result = await notes().findOneAndUpdate(
      { _id: id, ownerId: req.user._id },
      { $set: { ...checked, updatedAt: new Date() } },
      { returnDocument: "after" }
    );
    if (!result) return res.status(404).json({ message: "Note not found." });
    res.json({ message: "Note updated successfully.", note: result });
  } catch (error) { next(error); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: "Invalid note ID." });
    const result = await notes().deleteOne({ _id: id, ownerId: req.user._id });
    if (!result.deletedCount) return res.status(404).json({ message: "Note not found." });
    res.json({ message: "Note deleted successfully." });
  } catch (error) { next(error); }
});

module.exports = router;
