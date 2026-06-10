const Task = require('./task');

const startTaskScheduler = (io) => {
  setInterval(async () => {
    try {
      const now = new Date();

      const overdueTasks = await Task.find({
        deadline: { $lt: now },
        status: "pending"
      });

      overdueTasks.forEach((task) => {
        io.to(task.assignedTo.toString()).emit("taskDeadlineMissed", task);
        io.to(task.assignedBy.toString()).emit("taskDeadlineMissed", task);
      });

    } catch (err) {
      console.error("Scheduler error:", err.message);
    }
  }, 60000); // every 1 minute
};

module.exports = startTaskScheduler;