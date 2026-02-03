const express = require("express");
const cors = require("cors");
const { MongoClient, ObjectId } = require("mongodb");
require("dotenv").config();

const app = express();
const port = process.env.PORT || 5000;

/* ---------- Middlewares ---------- */
app.use(cors());
app.use(express.json());

/* ---------- MongoDB ---------- */
const client = new MongoClient(process.env.MONGODB_URI);

async function run() {
  try {
    await client.connect();
    console.log("✅ MongoDB connected");

    const tasksCollection = client.db("tasksDB").collection("tasks");

    /* ===============================
       POST - Create Task
    =============================== */
    app.post("/tasks", async (req, res) => {
      try {
        const task = req.body;

        const newTask = {
          ...task,
          status: "pending",
          createdAt: new Date(),
        };
        const result = await tasksCollection.insertOne(newTask);
        res.status(201).send(result);
      } catch (error) {
        res.status(500).send({ error: error.message });
      }
    });

    /* ===============================
       GET - All Tasks / By Email
    =============================== */
    app.get("/tasks", async (req, res) => {
      try {
        const tasks = await tasksCollection.find().toArray();
        res.send(tasks);
      } catch (error) {
        res.status(500).send({ error: error.message });
      }
    });

    /* ===============================
       PATCH - Update Task
       PORT=5000
       MONGODB_URI=mongodb+srv://tasksDB:BgpMPjgJ7c9dao4O@cluster0.bqyslag.mongodb.net/?appName=Cluster0
    =============================== */
    app.patch("/tasks/:id", async (req, res) => {
      try {
        const { id } = req.params;
        const updatedData = req.body;

        const result = await tasksCollection.updateOne(
          { _id: new ObjectId(id) },
          { $set: updatedData },
        );

        res.send(result);
      } catch (error) {
        res.status(500).send({ error: error.message });
      }
    });

    /* ===============================
       DELETE - Task
    =============================== */
    app.delete("/tasks/:id", async (req, res) => {
      try {
        const { id } = req.params;

        const result = await tasksCollection.deleteOne({
          _id: new ObjectId(id),
        });

        res.send(result);
      } catch (error) {
        res.status(500).send({ error: error.message });
      }
    });
  } catch (error) {
    console.error(error);
  }
}

run();

/* ---------- Root ---------- */
app.get("/", (req, res) => {
  res.send("🚀 Tasks Server is Running");
});

/* ---------- Start Server ---------- */
app.listen(port, () => {
  console.log(`🔥 Server running on port ${port}`);
});
