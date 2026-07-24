import { useState } from 'react';
import { FiEdit2, FiTrash2, FiCheck, FiX } from 'react-icons/fi';

const formatDateTime = (d) =>
  new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

const NoteList = ({ notes, onAdd, onUpdate, onDelete }) => {
  const [newNote, setNewNote] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    setSubmitting(true);
    await onAdd(newNote.trim());
    setNewNote('');
    setSubmitting(false);
  };

  const startEdit = (note) => {
    setEditingId(note._id);
    setEditText(note.text);
  };

  const saveEdit = async (noteId) => {
    if (!editText.trim()) return;
    await onUpdate(noteId, editText.trim());
    setEditingId(null);
    setEditText('');
  };

  return (
    <div className="notes-section">
      <form className="note-form" onSubmit={handleAdd}>
        <textarea
          placeholder="Add a note about this lead..."
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          rows={2}
        />
        <button className="btn btn-primary" type="submit" disabled={submitting || !newNote.trim()}>
          {submitting ? 'Adding...' : 'Add Note'}
        </button>
      </form>

      <div className="note-list">
        {notes.length === 0 && <p className="muted">No notes yet.</p>}
        {[...notes]
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .map((note) => (
            <div className="note-item" key={note._id}>
              {editingId === note._id ? (
                <div className="note-edit">
                  <textarea value={editText} onChange={(e) => setEditText(e.target.value)} rows={2} />
                  <div className="note-edit-actions">
                    <button className="icon-btn" onClick={() => saveEdit(note._id)} title="Save">
                      <FiCheck />
                    </button>
                    <button className="icon-btn" onClick={() => setEditingId(null)} title="Cancel">
                      <FiX />
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="note-text">{note.text}</p>
                  <div className="note-meta">
                    <span>
                      {note.adminName} · {formatDateTime(note.createdAt)}
                    </span>
                    <span className="note-actions">
                      <button className="icon-btn" onClick={() => startEdit(note)} title="Edit note">
                        <FiEdit2 />
                      </button>
                      <button className="icon-btn danger" onClick={() => onDelete(note._id)} title="Delete note">
                        <FiTrash2 />
                      </button>
                    </span>
                  </div>
                </>
              )}
            </div>
          ))}
      </div>
    </div>
  );
};

export default NoteList;
