import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { updateTask, deleteTask } from '../slices/taskSlice';

export default function TaskItem({ task }) {
  const dispatch = useDispatch();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ title: task.title, description: task.description, status: task.status, dueDate: task.dueDate ? new Date(task.dueDate).toISOString().slice(0,10) : '' });

  const onSave = () => {
    dispatch(updateTask({ id: task._id, data: { ...form, dueDate: form.dueDate || null } }));
    setEditing(false);
  };

  return (
    <div style={{ border: '1px solid #ccc', padding: 8, marginBottom: 8 }}>
      {editing ? (
        <>
          <input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} />
          <textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})} />
          <select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}>
            <option value="todo">todo</option>
            <option value="in-progress">in-progress</option>
            <option value="done">done</option>
          </select>
          <input type="date" value={form.dueDate} onChange={e=>setForm({...form,dueDate:e.target.value})} />
          <button onClick={onSave}>Save</button>
          <button onClick={()=>setEditing(false)}>Cancel</button>
        </>
      ) : (
        <>
          <h4>{task.title} <small>({task.status})</small></h4>
          <p>{task.description}</p>
          {task.dueDate && <p>Due: {new Date(task.dueDate).toLocaleDateString()}</p>}
          <button onClick={()=>setEditing(true)}>Edit</button>
          <button onClick={()=>dispatch(deleteTask(task._id))}>Delete</button>
        </>
      )}
    </div>
  );
}
