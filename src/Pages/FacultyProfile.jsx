import { useState, useEffect } from "react";
import axios from "axios";
import API_BASE_URL from "../apiConfig";
import { useNavigate } from "react-router-dom";
import { auth } from "./firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import "./FacultyProfile.css";

function FacultyProfile() {

  const navigate = useNavigate();

  const logout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  const [email, setEmail]                   = useState("");
  const [name, setName]                     = useState("");
  const [specialization, setSpecialization] = useState("");
  const [isEditing, setIsEditing]           = useState(false);
  const [saved, setSaved]                   = useState(false);

  const [topics, setTopics]       = useState([]);
  const [newTitle, setNewTitle]   = useState("");
  const [newLang, setNewLang]     = useState("");
  const [newMax, setNewMax]       = useState(3);
  const [editId, setEditId]       = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editLang, setEditLang]   = useState("");
  const [editMax, setEditMax]     = useState(3);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) setEmail(user.email);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!email) return;
    fetchProfile();
    fetchTopics();
  }, [email]);

  const fetchProfile = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/faculty/${email}`);
      if (res.data) {
        setName(res.data.name || "");
        setSpecialization(res.data.specialization?.join(", ") || "");
        if (res.data.name) setIsEditing(false);
        else setIsEditing(true);
      }
    } catch (err) { console.log(err); }
  };

  const fetchTopics = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/topics/${email}`);
      setTopics(res.data);
    } catch (err) { console.log(err); }
  };

  const saveProfile = async () => {
    if (!name) return alert("Please enter your name");
    try {
      await axios.post(`${API_BASE_URL}/api/faculty/save-profile`, {
        email,
        name,
        specialization: specialization.split(",").map(s => s.trim()).filter(Boolean)
      });
      setSaved(true);
      setIsEditing(false);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.log(err);
      alert("Error saving profile");
    }
  };

  const addTopic = async () => {
    if (!newTitle || !newLang) return alert("Please enter both title and language");
    try {
      await axios.post(`${API_BASE_URL}/api/topics/add`, {
        title: newTitle,
        language: newLang,
        email,
        maxGroups: newMax
      });
      setNewTitle("");
      setNewLang("");
      setNewMax(3);
      fetchTopics();
    } catch (err) { console.log(err); alert("Error adding topic"); }
  };

  const deleteTopic = async (id) => {
    await axios.delete(`${API_BASE_URL}/api/topics/delete/${id}`);
    fetchTopics();
  };

  const startEdit = (topic) => {
    setEditId(topic._id);
    setEditTitle(topic.title);
    setEditLang(topic.language);
    setEditMax(topic.maxGroups || 3);
  };

  const updateTopic = async () => {
    await axios.put(`${API_BASE_URL}/api/topics/update/${editId}`, {
      title: editTitle, language: editLang, maxGroups: editMax
    });
    setEditId(null);
    fetchTopics();
  };

  return (
    <div className="profile-container">

      <div className="profile-topBar">
        <button className="back-btn" onClick={() => navigate("/faculty")}>
          ← Back
        </button>
        <h2>Faculty Profile</h2>
        <button className="back-btn" onClick={logout} style={{ background: "#e53e3e", color: "#fff", border: "none" }}>
          Logout
        </button>
      </div>

      <div className="profile-box">
        <p className="profile-email">{email}</p>

        {isEditing ? (
          <>
            <label>Name</label>
            <input
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <label style={{ marginTop: "8px" }}>Specialization</label>
            <input
              type="text"
              placeholder="e.g. AI, Web Development, Data Science"
              value={specialization}
              onChange={(e) => setSpecialization(e.target.value)}
            />
            <small>Separate multiple specializations with commas</small>

            <button className="save-btn" onClick={saveProfile}>
              Save Profile
            </button>

            {saved && <p className="success-msg">✅ Profile saved successfully!</p>}
          </>
        ) : (
          <div className="profile-compact">
            <p className="compact-name">{name || "No name added"}</p>
            <p className="compact-spec">{specialization || "No specialization added"}</p>
            <button className="edit-profile-btn" onClick={() => setIsEditing(true)}>
              ✏️ Edit Profile
            </button>
          </div>
        )}
      </div>

      <div className="profile-box" style={{ marginTop: "20px" }}>
        <h3 style={{ color: "#2c3e50", marginBottom: "12px" }}>My Topics</h3>

        <label>Topic Title</label>
        <input
          type="text"
          placeholder="Enter topic title"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
        />

        <label style={{ marginTop: "8px" }}>Language / Technology</label>
        <input
          type="text"
          placeholder="e.g. React, Python, Java"
          value={newLang}
          onChange={(e) => setNewLang(e.target.value)}
        />

        <label style={{ marginTop: "8px" }}>Max Groups (Default: 3)</label>
        <input
          type="number"
          value={newMax}
          onChange={(e) => setNewMax(Number(e.target.value))}
          min="1"
        />

        <button className="save-btn" onClick={addTopic}>
          + Add Topic
        </button>

        {topics.length === 0 ? (
          <p style={{ color: "gray", marginTop: "12px" }}>No topics added yet</p>
        ) : (
          topics.map((t) => (
            <div key={t._id} className="topic-card">
              {editId === t._id ? (
                <>
                  <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
                  <input value={editLang}  onChange={(e) => setEditLang(e.target.value)} />
                  <input type="number" value={editMax} onChange={(e) => setEditMax(Number(e.target.value))} />
                  <div className="topic-actions">
                    <button className="save-btn" onClick={updateTopic}>Save</button>
                    <button className="delete-btn" onClick={() => setEditId(null)}>Cancel</button>
                  </div>
                </>
              ) : (
                <>
                  <b>{t.title}</b>
                  <p style={{ color: "gray", margin: "4px 0" }}>{t.language}</p>
                  <p style={{ fontSize: "12px", color: "#666" }}>
                    Groups: {t.approvedGroupsCount || 0} / {t.maxGroups || 3}
                  </p>
                  {t.isAssigned && <span className="assigned-tag" style={{ background: "#e53e3e" }}>Full</span>}
                  <div className="topic-actions">
                    <button className="edit-btn" onClick={() => startEdit(t)}>Edit</button>
                    <button className="delete-btn" onClick={() => deleteTopic(t._id)}>Delete</button>
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </div>

    </div>
  );
}

export default FacultyProfile;
