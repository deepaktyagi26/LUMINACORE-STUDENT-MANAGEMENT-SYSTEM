import React, { useEffect, useState } from 'react';
import { principalAPI } from '../../api/api';
import Modal from '../../components/Modal';
import { UserPlus, Edit2, Trash2, Search, Mail, Phone, ShieldCheck } from 'lucide-react';

const emptyTeacher = { firstName: '', lastName: '', email: '', phoneNumber: '', qualification: '', specialization: '', address: '', password: '', isActive: true };

const Teachers = () => {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, mode: 'add', data: null });
  const [form, setForm] = useState(emptyTeacher);
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ open: false, id: null });

  const fetchTeachers = () => {
    principalAPI.getAllTeachers()
      .then(res => {
        const data = res.data;
        if (Array.isArray(data)) setTeachers(data);
        else if (data && Array.isArray(data.content)) setTeachers(data.content);
        else if (data && Array.isArray(data.teachers)) setTeachers(data.teachers);
        else setTeachers([]);
      })
      .catch(() => setTeachers([
        { teacherId: 1, firstName: 'Ramesh', lastName: 'Kumar', email: 'ramesh@school.com', phoneNumber: '9876543210', qualification: 'M.Sc', specialization: 'Mathematics', isActive: true },
        { teacherId: 2, firstName: 'Priya', lastName: 'Sharma', email: 'priya@school.com', phoneNumber: '9876543211', qualification: 'B.Ed', specialization: 'Science', isActive: true },
        { teacherId: 3, firstName: 'Amit', lastName: 'Singh', email: 'amit@school.com', phoneNumber: '9876543212', qualification: 'M.A', specialization: 'English', isActive: false },
      ]))
      .finally(() => setLoading(false));
  };

  useEffect(fetchTeachers, []);

  const openAdd = () => { setForm(emptyTeacher); setModal({ open: true, mode: 'add' }); };
  const openEdit = (t) => {
    setForm({ firstName: t.firstName, lastName: t.lastName, email: t.email, phoneNumber: t.phoneNumber || '', qualification: t.qualification || '', specialization: t.specialization || '', address: t.address || '', password: '', isActive: t.isActive !== undefined ? t.isActive : true });
    setModal({ open: true, mode: 'edit', data: t });
  };

  const validateForm = () => {
    if (!form.firstName || form.firstName.trim().length < 2) {
      alert('First Name is required and must be at least 2 characters.');
      return false;
    }
    if (!form.lastName || form.lastName.trim().length < 2) {
      alert('Last Name is required and must be at least 2 characters.');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!form.email || !emailRegex.test(form.email.trim())) {
      alert('Please enter a valid email address.');
      return false;
    }
    const phoneRegex = /^\d{10}$/;
    const phoneVal = (form.phoneNumber || '').trim();
    if (!phoneVal || !phoneRegex.test(phoneVal)) {
      alert('Phone Number must be a valid 10-digit number.');
      return false;
    }
    if (!form.qualification || form.qualification.trim().length === 0) {
      alert('Qualification is required.');
      return false;
    }
    if (!form.specialization || form.specialization.trim().length === 0) {
      alert('Specialization / Subject is required.');
      return false;
    }
    if (!form.address || form.address.trim().length === 0) {
      alert('Address is required.');
      return false;
    }
    if (modal.mode === 'add' && (!form.password || form.password.length < 6)) {
      alert('Password is required and must be at least 6 characters.');
      return false;
    }
    return true;
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (!validateForm()) return;
    setSaving(true);
    try {
      if (modal.mode === 'add') {
        await principalAPI.addTeacher(form);
      } else {
        const { password, ...updateData } = form;
        await principalAPI.updateTeacher(modal.data.teacherId, updateData);
      }
      setModal({ open: false });
      fetchTeachers();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving teacher');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await principalAPI.deleteTeacher(deleteModal.id);
      setDeleteModal({ open: false });
      fetchTeachers();
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting teacher');
    }
  };

  const handleToggleActive = async (t) => {
    try {
      const payload = {
        firstName: t.firstName,
        lastName: t.lastName,
        email: t.email,
        phone: t.phoneNumber || t.phone || '',
        qualification: t.qualification || '',
        specialization: t.specialization || '',
        experienceYrs: t.experienceYrs || 5,
        employmentType: (t.employmentType || 'full_time').toLowerCase(),
        salary: t.salary || 50000,
        isActive: !t.isActive
      };
      await principalAPI.updateTeacher(t.teacherId, payload);
      fetchTeachers();
    } catch {
      alert('Error updating teacher status');
    }
  };

  const filtered = teachers.filter(t =>
    `${t.firstName} ${t.lastName} ${t.email}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <h1>Teachers Management</h1>
        <p>Add, edit and manage all teachers in your school</p>
      </div>

      <div className="glass-card">
        <div className="toolbar">
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input className="search-input" style={{ paddingLeft: '38px' }} placeholder="Search teachers..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button type="button" id="add-teacher-btn" className="btn btn-primary" onClick={openAdd}>
            <UserPlus size={16} /> Add Teacher
          </button>
        </div>

        {loading ? <div className="loading-screen"><div className="spinner" /></div> : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>#</th><th>Name</th><th>Email</th><th>Phone</th><th>Qualification</th><th>Specialization</th><th>Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((t, i) => (
                  <tr key={t.teacherId}>
                    <td>{i + 1}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: 'var(--gradient-main)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 700 }}>
                          {t.firstName?.[0]}{t.lastName?.[0]}
                        </div>
                        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{t.firstName} {t.lastName}</span>
                      </div>
                    </td>
                    <td>{t.email}</td>
                    <td>{t.phoneNumber || '—'}</td>
                    <td>{t.qualification || '—'}</td>
                    <td>{t.specialization || '—'}</td>
                    <td><span className={`badge ${t.isActive ? 'badge-green' : 'badge-red'}`}>{t.isActive ? 'Active' : 'Inactive'}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(t)} title="Edit Teacher"><Edit2 size={14} /></button>
                        {t.isActive ? (
                          <button className="btn btn-danger btn-sm" onClick={() => setDeleteModal({ open: true, id: t.teacherId })} title="Deactivate Teacher"><Trash2 size={14} /></button>
                        ) : (
                          <button className="btn btn-success btn-sm" style={{ background: '#10b981', borderColor: '#10b981', color: '#fff' }} onClick={() => handleToggleActive(t)} title="Activate Teacher"><ShieldCheck size={14} /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={8} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>No teachers found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modal.open}
        onClose={() => setModal({ open: false })}
        title={modal.mode === 'add' ? '➕ Add New Teacher' : '✏️ Edit Teacher'}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setModal({ open: false })}>Cancel</button>
            <button type="button" className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : (modal.mode === 'add' ? 'Add Teacher' : 'Save Changes')}
            </button>
          </>
        }
      >
        <div className="form-row">
          <div className="form-group"><label>First Name</label><input className="form-control" value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} placeholder="First name" /></div>
          <div className="form-group"><label>Last Name</label><input className="form-control" value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} placeholder="Last name" /></div>
        </div>
        <div className="form-group"><label>Email</label><input className="form-control" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="teacher@school.com" /></div>
        <div className="form-row">
          <div className="form-group"><label>Phone Number</label><input className="form-control" value={form.phoneNumber} onChange={e => setForm({ ...form, phoneNumber: e.target.value })} placeholder="9876543210" /></div>
          <div className="form-group"><label>Qualification</label><input className="form-control" value={form.qualification} onChange={e => setForm({ ...form, qualification: e.target.value })} placeholder="M.Sc, B.Ed..." /></div>
        </div>
        <div className="form-group"><label>Specialization / Subject</label><input className="form-control" value={form.specialization} onChange={e => setForm({ ...form, specialization: e.target.value })} placeholder="Mathematics, Science..." /></div>
        <div className="form-group"><label>Address</label><input className="form-control" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="Address" /></div>
        {modal.mode === 'add' && (
          <div className="form-group"><label>Password</label><input className="form-control" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="Initial password" /></div>
        )}
        {modal.mode === 'edit' && (
          <div className="form-group">
            <label>Status</label>
            <select className="form-control" value={form.isActive} onChange={e => setForm({ ...form, isActive: e.target.value === 'true' })}>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>
        )}
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false })}
        title="🗑️ Confirm Delete"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setDeleteModal({ open: false })}>Cancel</button>
            <button type="button" className="btn btn-danger" onClick={handleDelete}>Yes, Delete</button>
          </>
        }
      >
        <p style={{ color: 'var(--text-secondary)' }}>Are you sure you want to delete this teacher? This action cannot be undone.</p>
      </Modal>
    </div>
  );
};

export default Teachers;
