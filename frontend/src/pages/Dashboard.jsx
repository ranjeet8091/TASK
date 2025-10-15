import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchTasks, addTask } from "../slices/taskSlice";
import TaskItem from "../component/taskItem";
import { logout } from "../slices/authSlice";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, loading } = useSelector((s) => s.tasks);
  const { user } = useSelector((s) => s.auth);
  const [form, setForm] = useState({
    title: "",
    description: "",
    status: "todo",
    dueDate: "",
  });

  useEffect(() => {
    dispatch(fetchTasks());
  }, [dispatch]);

  const onAdd = async (e) => {
    e.preventDefault();
    await dispatch(addTask({ ...form, dueDate: form.dueDate || null }));
    setForm({ title: "", description: "", status: "todo", dueDate: "" });
  };

  const onLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <div style={{ maxWidth: 900, margin: "1rem auto" }}>
      <header style={{ display: "flex", justifyContent: "space-between" }}>
        <h2>Dashboard — {user?.name}</h2>
        <div>
          <button onClick={onLogout}>Logout</button>
        </div>
      </header>

      <section style={{ margin: "1rem 0" }}>
        <h3>Add Task</h3>
        <form onSubmit={onAdd}>
          <input
            required
            placeholder="Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <br />
          <textarea
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <br />
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            <option value="todo">todo</option>
            <option value="in-progress">in-progress</option>
            <option value="done">done</option>
          </select>
          <br />
          <input
            type="date"
            value={form.dueDate}
            onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
          />
          <br />
          <button type="submit">Add</button>
        </form>
      </section>

      <section>
        <h3>Your Tasks</h3>
        {loading ? (
          <p>Loading...</p>
        ) : items.length === 0 ? (
          <p>No tasks yet</p>
        ) : (
          items.map((task) => <TaskItem key={task._id} task={task} />)
        )}
      </section>
    </div>
  );
}
