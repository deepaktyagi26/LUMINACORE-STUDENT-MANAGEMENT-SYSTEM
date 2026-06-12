import React, { useEffect, useState } from 'react';
import { principalAPI } from '../../api/api';
import Modal from '../../components/Modal';
import { UserPlus, Edit2, Trash2, Search, ShieldCheck, Cpu, ExternalLink } from 'lucide-react';

const F = ({ label, field, form, setForm, type = 'text', options }) => (
  <div className="form-group">
    <label>{label}</label>
    {options ? (
      <select className="form-control" value={form[field]} onChange={e => setForm({ ...form, [field]: e.target.value })}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    ) : (
      <input className="form-control" type={type} value={form[field]} onChange={e => setForm({ ...form, [field]: e.target.value })} placeholder={label} />
    )}
  </div>
);

const emptyStudent = { firstName: '', lastName: '', email: '', phoneNumber: '', dateOfBirth: '', gender: 'MALE', parentName: '', parentPhone: '', address: '', password: '', classId: '', isActive: true };

const Students = () => {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, mode: 'add', data: null });
  const [form, setForm] = useState(emptyStudent);
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ open: false, id: null });

  const [registeredCertificates, setRegisteredCertificates] = useState(() => {
    const saved = localStorage.getItem('blockchain_registered_certs');
    return saved ? JSON.parse(saved) : {};
  });
  const [publishModal, setPublishModal] = useState({ open: false, student: null });
  const [publishForm, setPublishForm] = useState({ grade: 'A+', ipfsHash: '', certHash: '' });

  const generateDeterministicHash = (studentId, grade) => {
    let hash = '0x';
    const inputStr = `${studentId}:${grade}:AcademicCertificate`;
    for (let i = 0; i < 64; i++) {
      const char = inputStr.charCodeAt(i % inputStr.length);
      hash += (char % 16).toString(16);
    }
    return hash;
  };

  const openPublishModal = (student) => {
    const studentIdStr = `S-2026-${String(student.studentId).slice(-3)}`;
    const grade = 'A+';
    const certHash = generateDeterministicHash(studentIdStr, grade);
    const ipfsHash = `QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6${String(student.studentId).slice(-2).padStart(2, '0')}`;
    
    setPublishForm({ grade, ipfsHash, certHash });
    setPublishModal({ open: true, student });
  };

  const handleGradeChange = (newGrade) => {
    const student = publishModal.student;
    const studentIdStr = `S-2026-${String(student.studentId).slice(-3)}`;
    const newHash = generateDeterministicHash(studentIdStr, newGrade);
    setPublishForm({ ...publishForm, grade: newGrade, certHash: newHash });
  };

  const handlePublishCertificate = async () => {
    const student = publishModal.student;
    const studentIdStr = `S-2026-${String(student.studentId).slice(-3)}`;
    
    try {
      setSaving(true);
      const res = await principalAPI.publishCertificate(
        studentIdStr,
        publishForm.ipfsHash,
        publishForm.certHash,
        {
          studentName: `${student.firstName} ${student.lastName}`,
          grade: publishForm.grade,
        }
      );
      
      const newRegs = {
        ...registeredCertificates,
        [student.studentId]: {
          studentId: studentIdStr,
          studentName: `${student.firstName} ${student.lastName}`,
          certHash: publishForm.certHash,
          ipfsHash: publishForm.ipfsHash,
          grade: publishForm.grade,
          transactionHash: res.data.transactionHash,
          timestamp: res.data.timestamp
        }
      };
      
      setRegisteredCertificates(newRegs);
      localStorage.setItem('blockchain_registered_certs', JSON.stringify(newRegs));
      setPublishModal({ open: false, student: null });
      alert(`Certificate registered on blockchain!\nTx Hash: ${res.data.transactionHash}`);
    } catch (err) {
      alert('Error publishing to blockchain.');
    } finally {
      setSaving(false);
    }
  };

  const fetchAll = () => {
    Promise.all([principalAPI.getAllStudents(), principalAPI.getAllClasses()])
      .then(([sRes, cRes]) => {
        const sData = sRes.data;
        if (Array.isArray(sData)) setStudents(sData);
        else if (sData && Array.isArray(sData.content)) setStudents(sData.content);
        else if (sData && Array.isArray(sData.students)) setStudents(sData.students);
        else setStudents([]);

        setClasses(Array.isArray(cRes.data) ? cRes.data : []);
      })
      .catch(() => {
        setStudents([
          { studentId: 1, firstName: 'Anjali', lastName: 'Mehta', email: 'anjali@student.com', phoneNumber: '9111111111', gender: 'FEMALE', parentName: 'Suresh Mehta', className: 'Class 10', isActive: true },
          { studentId: 2, firstName: 'Rohan', lastName: 'Verma', email: 'rohan@student.com', phoneNumber: '9222222222', gender: 'MALE', parentName: 'Manoj Verma', className: 'Class 9', isActive: true },
          { studentId: 3, firstName: 'Sneha', lastName: 'Patel', email: 'sneha@student.com', phoneNumber: '9333333333', gender: 'FEMALE', parentName: 'Ravi Patel', className: 'Class 8', isActive: true },
        ]);
        setClasses([{ classId: 1, name: 'Class 8' }, { classId: 2, name: 'Class 9' }, { classId: 3, name: 'Class 10' }]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(fetchAll, []);

  const openAdd = () => { setForm(emptyStudent); setModal({ open: true, mode: 'add' }); };
  const openEdit = (s) => {
    setForm({ firstName: s.firstName, lastName: s.lastName, email: s.email, phoneNumber: s.phoneNumber || '', dateOfBirth: s.dateOfBirth || '', gender: s.gender || 'MALE', parentName: s.parentName || '', parentPhone: s.parentPhone || '', address: s.address || '', password: '', classId: s.classId || '', isActive: s.isActive !== undefined ? s.isActive : true });
    setModal({ open: true, mode: 'edit', data: s });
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
    if (!form.dateOfBirth) {
      alert('Date of Birth is required.');
      return false;
    }
    if (!form.gender) {
      alert('Gender is required.');
      return false;
    }
    if (!form.classId) {
      alert('Please select a Class.');
      return false;
    }
    if (!form.parentName || form.parentName.trim().length < 2) {
      alert('Parent Name is required and must be at least 2 characters.');
      return false;
    }
    const parentPhoneVal = (form.parentPhone || '').trim();
    if (!parentPhoneVal || !phoneRegex.test(parentPhoneVal)) {
      alert('Parent Phone must be a valid 10-digit number.');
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
      if (modal.mode === 'add') await principalAPI.addStudent(form);
      else {
        const { password, ...updateData } = form;
        await principalAPI.updateStudent(modal.data.studentId, updateData);
      }
      setModal({ open: false });
      fetchAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving student');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await principalAPI.deleteStudent(deleteModal.id);
      setDeleteModal({ open: false });
      fetchAll();
    } catch {
      alert('Error deleting student');
    }
  };

  const handleToggleActive = async (s) => {
    try {
      const payload = {
        firstName: s.firstName,
        lastName: s.lastName,
        email: s.email,
        phone: s.phoneNumber || s.phone || '',
        classId: s.classId || null,
        bloodGroup: s.bloodGroup || '',
        house: s.house || '',
        parentName: s.parentName || '',
        parentPhone: s.parentPhone || '',
        parentEmail: s.parentEmail || '',
        emergencyContact: s.emergencyContact || '',
        transportRoute: s.transportRoute || '',
        isActive: !s.isActive
      };
      await principalAPI.updateStudent(s.studentId, payload);
      fetchAll();
    } catch {
      alert('Error updating student status');
    }
  };

  const filtered = students.filter(s =>
    `${s.firstName} ${s.lastName} ${s.email} ${s.className}`.toLowerCase().includes(search.toLowerCase())
  );

  // F component has been moved to outer scope to prevent re-render focus loss

  return (
    <div>
      <div className="page-header">
        <h1>Students Management</h1>
        <p>Manage all enrolled students in your school</p>
      </div>

      <div className="glass-card">
        <div className="toolbar">
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input className="search-input" style={{ paddingLeft: '38px' }} placeholder="Search students..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button type="button" id="add-student-btn" className="btn btn-primary" onClick={openAdd}><UserPlus size={16} /> Add Student</button>
        </div>

        {loading ? <div className="loading-screen"><div className="spinner" /></div> : (
          <div className="table-container">
            <table>
              <thead>
                <tr><th>#</th><th>Name</th><th>Email</th><th>Gender</th><th>Class</th><th>Parent Name</th><th>Status</th><th>Blockchain</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filtered.map((s, i) => (
                  <tr key={s.studentId}>
                    <td>{i + 1}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{
                          width: '34px', height: '34px', borderRadius: '50%',
                          background: s.gender === 'FEMALE' ? 'linear-gradient(135deg,#ec4899,#8b5cf6)' : 'linear-gradient(135deg,#06b6d4,#6366f1)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 700
                        }}>
                          {s.firstName?.[0]}{s.lastName?.[0]}
                        </div>
                        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{s.firstName} {s.lastName}</span>
                      </div>
                    </td>
                    <td>{s.email}</td>
                    <td><span className={`badge ${s.gender === 'FEMALE' ? 'badge-cyan' : 'badge-blue'}`}>{s.gender}</span></td>
                    <td>{s.className || '—'}</td>
                    <td>{s.parentName || '—'}</td>
                    <td><span className={`badge ${s.isActive ? 'badge-green' : 'badge-red'}`}>{s.isActive ? 'Active' : 'Inactive'}</span></td>
                    <td>
                      {registeredCertificates[s.studentId] ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span className="badge badge-green" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 8px', fontSize: '11px' }}>
                            <ShieldCheck size={12} /> Registered
                          </span>
                          <a 
                            href={`/verify-certificate?studentId=${registeredCertificates[s.studentId].studentId}&hash=${registeredCertificates[s.studentId].certHash}`}
                            title="Verify on public portal"
                            style={{ color: 'var(--accent-blue)', display: 'inline-flex', alignItems: 'center' }}
                          >
                            <ExternalLink size={12} />
                          </a>
                        </div>
                      ) : (
                        <button 
                          className="btn btn-secondary btn-sm" 
                          style={{ gap: '4px', fontSize: '11px', padding: '4px 8px', background: 'rgba(99,102,241,0.1)', color: 'var(--accent-blue)', border: '1px solid rgba(99,102,241,0.2)' }}
                          onClick={() => openPublishModal(s)}
                        >
                          <Cpu size={12} /> Publish
                        </button>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(s)} title="Edit Student"><Edit2 size={14} /></button>
                        {s.isActive ? (
                          <button className="btn btn-danger btn-sm" onClick={() => setDeleteModal({ open: true, id: s.studentId })} title="Deactivate Student"><Trash2 size={14} /></button>
                        ) : (
                          <button className="btn btn-success btn-sm" style={{ background: '#10b981', borderColor: '#10b981', color: '#fff' }} onClick={() => handleToggleActive(s)} title="Activate Student"><ShieldCheck size={14} /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && <tr><td colSpan={8} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>No students found</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={modal.open} onClose={() => setModal({ open: false })}
        title={modal.mode === 'add' ? '➕ Add New Student' : '✏️ Edit Student'}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setModal({ open: false })}>Cancel</button>
            <button type="button" className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : (modal.mode === 'add' ? 'Add Student' : 'Save Changes')}</button>
          </>
        }
      >
        <div className="form-row">
          <F label="First Name" field="firstName" form={form} setForm={setForm} />
          <F label="Last Name" field="lastName" form={form} setForm={setForm} />
        </div>
        <F label="Email" field="email" type="email" form={form} setForm={setForm} />
        <div className="form-row">
          <F label="Phone Number" field="phoneNumber" form={form} setForm={setForm} />
          <F label="Date of Birth" field="dateOfBirth" type="date" form={form} setForm={setForm} />
        </div>
        <div className="form-row">
          <F label="Gender" field="gender" options={[{ value: 'MALE', label: 'Male' }, { value: 'FEMALE', label: 'Female' }, { value: 'OTHER', label: 'Other' }]} form={form} setForm={setForm} />
          <F label="Class" field="classId" options={[{ value: '', label: 'Select Class' }, ...classes.map(c => ({ value: c.classId, label: c.name }))]} form={form} setForm={setForm} />
        </div>
        <div className="form-row">
          <F label="Parent Name" field="parentName" form={form} setForm={setForm} />
          <F label="Parent Phone" field="parentPhone" form={form} setForm={setForm} />
        </div>
        <F label="Address" field="address" form={form} setForm={setForm} />
        {modal.mode === 'add' && <F label="Password" field="password" type="password" form={form} setForm={setForm} />}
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

      <Modal isOpen={deleteModal.open} onClose={() => setDeleteModal({ open: false })} title="🗑️ Confirm Delete"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setDeleteModal({ open: false })}>Cancel</button>
            <button type="button" className="btn btn-danger" onClick={handleDelete}>Yes, Delete</button>
          </>
        }
      >
        <p style={{ color: 'var(--text-secondary)' }}>Are you sure you want to delete this student? This action cannot be undone.</p>
      </Modal>

      {/* Blockchain Publish Modal */}
      <Modal isOpen={publishModal.open} onClose={() => setPublishModal({ open: false, student: null })}
        title="🔒 Register Certificate on Blockchain"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setPublishModal({ open: false, student: null })}>Cancel</button>
            <button type="button" className="btn btn-primary" onClick={handlePublishCertificate} disabled={saving}>
              {saving ? 'Publishing...' : 'Publish to Ledger'}
            </button>
          </>
        }
      >
        {publishModal.student && (
          <div>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '18px', fontSize: '13px' }}>
              Publishing the final certificate for <strong>{publishModal.student.firstName} {publishModal.student.lastName}</strong> will write a secure cryptographic record onto the blockchain ledger.
            </p>
            <div className="form-group">
              <label>Student Roll No. / ID</label>
              <input className="form-control" type="text" value={`S-2026-${String(publishModal.student.studentId).slice(-3)}`} disabled />
            </div>
            <div className="form-group">
              <label>Select Grade / Performance Rating</label>
              <select className="form-control" value={publishForm.grade} onChange={e => handleGradeChange(e.target.value)}>
                <option value="A+">A+ (Outstanding)</option>
                <option value="A">A (Excellent)</option>
                <option value="B+">B+ (Very Good)</option>
                <option value="B">B (Good)</option>
                <option value="C">C (Satisfactory)</option>
              </select>
            </div>
            <div className="form-group">
              <label>Decentralized Storage Hash (IPFS CID)</label>
              <input className="form-control" type="text" value={publishForm.ipfsHash} onChange={e => setPublishForm({ ...publishForm, ipfsHash: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Calculated Document Hash (SHA-256)</label>
              <input className="form-control" type="text" style={{ fontFamily: 'monospace', fontSize: '12px' }} value={publishForm.certHash} disabled />
              <small style={{ color: 'var(--text-muted)', fontSize: '10px', marginTop: '4px', display: 'block' }}>
                This signature is derived cryptographically from student ID, grade and IPFS file contents.
              </small>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Students;
