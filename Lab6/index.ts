import mongoose from "mongoose";
import TodosDao from "./dao";
export default function Lab6(app) {
  const dao = TodosDao();
  app.get("/lab6/status", (req, res) => {
    const configured = Boolean(process.env.DATABASE_CONNECTION_STRING);
    const connected = mongoose.connection.readyState === 1;
    res.json({
      mongo: connected,
      database: connected ? mongoose.connection.name : "not configured",
      note: configured
        ? "DATABASE_CONNECTION_STRING is configured."
        : "DATABASE_CONNECTION_STRING is not set.",
    });
  });
  app.get("/lab6/todos", async (req, res) => {
    const { completed } = req.query;
    if (completed !== undefined) {
      const todos = await dao.findTodosByCompleted(completed === "true");
      res.json(todos);
      return;
    }
    const todos = await dao.findAllTodos();
    res.json(todos);
  });
  app.get("/lab6/todos/:todoId", async (req, res) => {
    const todo = await dao.findTodoById(req.params.todoId);
    if (!todo) {
      res.status(404).json({ message: `Todo ${req.params.todoId} not found` });
      return;
    }
    res.json(todo);
  });
  app.post("/lab6/todos", async (req, res) => {
    const todo = await dao.createTodo(req.body);
    res.json(todo);
  });
  app.put("/lab6/todos/:todoId", async (req, res) => {
    const { todoId } = req.params;
    await dao.updateTodo(todoId, req.body);
    const todo = await dao.findTodoById(todoId);
    res.json(todo);
  });
  app.delete("/lab6/todos/:todoId", async (req, res) => {
    const status = await dao.deleteTodo(req.params.todoId);
    res.json(status);
  });
}
