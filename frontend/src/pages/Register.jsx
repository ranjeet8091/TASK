import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { register } from '../slices/authSlice';
import { useNavigate } from 'react-router-dom';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, token } = useSelector(s => s.auth);

  const onSubmit = async (e) => {
    e.preventDefault();
    const res = await dispatch(register(form));
    if (res.type === 'auth/register/fulfilled') navigate('/dashboard');
  };

  return (
    <div style={{ maxWidth: 480, margin: '3rem auto' }}>
      <h2>Register</h2>
      <form onSubmit={onSubmit}>
        <input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Name" required /><br/>
        <input value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="Email" type="email" required /><br/>
        <input value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="Password" type="password" required /><br/>
        <button disabled={loading}>Register</button>
      </form>
      {error && <div style={{ color: 'red' }}>{error}</div>}
    </div>
  );
}
