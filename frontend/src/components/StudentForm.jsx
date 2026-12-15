import React, { useState, useEffect } from 'react';

const StudentForm = () => {
  const [students, setStudents] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    rollNo: '',
    maths: '',
    science: '',
    english: '',
    hindi: '',
    computer: ''
  });

  const subjects = ['maths', 'science', 'english', 'hindi', 'computer'];

  const calculateMetrics = (data) => {
    const maths = parseFloat(data.maths) || 0;
    const science = parseFloat(data.science) || 0;
    const english = parseFloat(data.english) || 0;
    const hindi = parseFloat(data.hindi) || 0;
    const computer = parseFloat(data.computer) || 0;

    const total = maths + science + english + hindi + computer;
    const percentage = total / 5;
    
    let grade = 'Fail';
    if (percentage >= 90) grade = 'A+';
    else if (percentage >= 75) grade = 'A';
    else if (percentage >= 60) grade = 'B';
    else if (percentage >= 40) grade = 'C';

    return { total, percentage: percentage.toFixed(2), grade };
  };

  const fetchStudents = async () => {
    try {
      const response = await fetch('http://127.0.0.1:5000/students');
      if (response.ok) {
        const data = await response.json();
        setStudents(data);
      }
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const resetForm = () => {
    setFormData({
      name: '',
      rollNo: '',
      maths: '',
      science: '',
      english: '',
      hindi: '',
      computer: ''
    });
    setIsEditing(false);
    setCurrentId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { total, percentage, grade } = calculateMetrics(formData);
    
    const payload = {
      name: formData.name,
      rollNo: formData.rollNo,
      maths: parseFloat(formData.maths) || 0,
      science: parseFloat(formData.science) || 0,
      english: parseFloat(formData.english) || 0,
      hindi: parseFloat(formData.hindi) || 0,
      computer: parseFloat(formData.computer) || 0,
      total,
      percentage: parseFloat(percentage),
      grade
    };

    try {
      if (isEditing) {
        const response = await fetch(`http://127.0.0.1:5000/students/${currentId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (response.ok) {
          resetForm();
          fetchStudents();
        }
      } else {
        const response = await fetch('http://127.0.0.1:5000/add_student', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (response.ok) {
          resetForm();
          fetchStudents();
        }
      }
    } catch (error) {
      console.error('Error submitting form:', error);
    }
  };

  const handleEdit = (student) => {
    setIsEditing(true);
    setCurrentId(student._id);
    setFormData({
      name: student.name || '',
      rollNo: student.rollNo || '',
      maths: student.maths?.toString() || '',
      science: student.science?.toString() || '',
      english: student.english?.toString() || '',
      hindi: student.hindi?.toString() || '',
      computer: student.computer?.toString() || ''
    });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      try {
        const response = await fetch(`http://127.0.0.1:5000/students/${id}`, {
          method: 'DELETE'
        });
        if (response.ok) {
          fetchStudents();
        }
      } catch (error) {
        console.error('Error deleting student:', error);
      }
    }
  };

  const currentMetrics = calculateMetrics(formData);

  return (
    <div style={{ padding: '2rem', fontFamily: 'system-ui, sans-serif', maxWidth: '1200px', margin: '0 auto', color: '#333' }}>
      <h1 style={{ textAlign: 'center', marginBottom: '2rem', color: '#1a365d' }}>Student Performance Analyzer</h1>
      
      <div style={{ backgroundColor: '#f7fafc', padding: '2rem', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', marginBottom: '3rem' }}>
        <h2 style={{ marginTop: 0, marginBottom: '1.5rem', color: '#2b6cb0' }}>{isEditing ? 'Update Student Details' : 'Add New Student'}</h2>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>Name</label>
              <input type="text" name="name" value={formData.name} onChange={handleInputChange} required style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #cbd5e0' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>Roll Number</label>
              <input type="text" name="rollNo" value={formData.rollNo} onChange={handleInputChange} required style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #cbd5e0' }} />
            </div>
            {subjects.map((subj) => (
              <div key={subj}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', textTransform: 'capitalize' }}>{subj}</label>
                <input type="number" name={subj} value={formData[subj]} onChange={handleInputChange} min="0" max="100" required style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #cbd5e0' }} />
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '2rem', backgroundColor: '#edf2f7', padding: '1rem', borderRadius: '6px', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
            <div><strong>Auto Total:</strong> {currentMetrics.total}</div>
            <div><strong>Auto Percentage:</strong> {currentMetrics.percentage}%</div>
            <div><strong>Auto Grade:</strong> <span style={{ fontWeight: 'bold', color: currentMetrics.grade === 'Fail' ? '#e53e3e' : '#38a169' }}>{currentMetrics.grade}</span></div>
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <button type="submit" style={{ backgroundColor: isEditing ? '#dd6b20' : '#3182ce', color: '#fff', padding: '0.75rem 1.5rem', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: '600' }}>
              {isEditing ? 'Update Student' : 'Add Student'}
            </button>
            {isEditing && (
              <button type="button" onClick={resetForm} style={{ backgroundColor: '#e2e8f0', color: '#4a5568', padding: '0.75rem 1.5rem', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: '600' }}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div style={{ overflowX: 'auto', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', borderRadius: '8px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', backgroundColor: '#fff' }}>
          <thead>
            <tr style={{ backgroundColor: '#2d3748', color: '#fff' }}>
              <th style={{ padding: '1rem' }}>Name</th>
              <th style={{ padding: '1rem' }}>Roll Number</th>
              <th style={{ padding: '1rem' }}>Maths</th>
              <th style={{ padding: '1rem' }}>Science</th>
              <th style={{ padding: '1rem' }}>English</th>
              <th style={{ padding: '1rem' }}>Hindi</th>
              <th style={{ padding: '1rem' }}>Computer</th>
              <th style={{ padding: '1rem' }}>Total</th>
              <th style={{ padding: '1rem' }}>Percentage</th>
              <th style={{ padding: '1rem' }}>Grade</th>
              <th style={{ padding: '1rem', textAlign: 'center' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 ? (
              <tr>
                <td colSpan="11" style={{ padding: '2rem', textAlign: 'center', color: '#718096' }}>No student records found.</td>
              </tr>
            ) : (
              students.map((student) => (
                <tr key={student._id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                  <td style={{ padding: '1rem', fontWeight: '500' }}>{student.name}</td>
                  <td style={{ padding: '1rem' }}>{student.rollNo}</td>
                  <td style={{ padding: '1rem' }}>{student.maths}</td>
                  <td style={{ padding: '1rem' }}>{student.science}</td>
                  <td style={{ padding: '1rem' }}>{student.english}</td>
                  <td style={{ padding: '1rem' }}>{student.hindi}</td>
                  <td style={{ padding: '1rem' }}>{student.computer}</td>
                  <td style={{ padding: '1rem', fontWeight: '600' }}>{student.total}</td>
                  <td style={{ padding: '1rem' }}>{student.percentage}%</td>
                  <td style={{ padding: '1rem' }}>
                    <span style={{ 
                      padding: '0.25rem 0.5rem', 
                      borderRadius: '4px', 
                      fontWeight: '600', 
                      fontSize: '0.85rem',
                      backgroundColor: student.grade === 'Fail' ? '#fed7d7' : '#c6f6d5', 
                      color: student.grade === 'Fail' ? '#9b2c2c' : '#22543d' 
                    }}>
                      {student.grade}
                    </span>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    <button onClick={() => handleEdit(student)} style={{ marginRight: '0.5rem', backgroundColor: '#e2e8f0', color: '#2b6cb0', border: 'none', padding: '0.4rem 0.8rem', borderRadius: '4px', cursor: 'pointer', fontWeight: '500' }}>
                      Edit
                    </button>
                    <button onClick={() => handleDelete(student._id)} style={{ backgroundColor: '#fed7d7', color: '#c53030', border: 'none', padding: '0.4rem 0.8rem', borderRadius: '4px', cursor: 'pointer', fontWeight: '500' }}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StudentForm;