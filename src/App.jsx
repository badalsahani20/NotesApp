import {useEffect, useState} from "react";
import icon from './assets/search.png'

export default function App() {

    const [notesState, setNotesState] = useState(() => {
        const savedNotes = localStorage.getItem("notesData");
        if (savedNotes) {
            const parsed = JSON.parse(savedNotes);
            return parsed.notes || [];
        }
        return [];
    })

    const [selectedColor, setSelectedColor] = useState(() => {
        const savedData = localStorage.getItem("notesData");
        if (savedData) {
            const parsed = JSON.parse(savedData);
            return parsed.color || "#FFB3B3";
        }
        return "#FFB3B3";
    });

    const [titleInput, setTitleInput] = useState('');
    const [contentInput, setContentInput] = useState('');
    const [editNoteId, setEditNoteId] = useState(null);
    const [searchNote, setSearchNote] = useState('');


    function handleInputChange(e) {
        e.preventDefault();

        if (!titleInput.trim() || !contentInput.trim())  return;

        if (editNoteId === null) {
            //Add a new Note
            const newNoteObj = {
                id: Date.now(),
                title: titleInput,
                content: contentInput,
                color: selectedColor,
                pinned: false
            };
            setNotesState([...notesState, newNoteObj]);
        }else {
            //Edit existing note
            const updateNotes = notesState.map((note) =>
            note.id === editNoteId
                ? {...note, title: titleInput, content: contentInput}
                : note
            );
            setNotesState(updateNotes);
            setEditNoteId(null);
        }

        setTitleInput('');
        setContentInput('');
    }

    function handleEditNote(id) {
        const noteToEdit = notesState.find((note) => note.id === id);
        setEditNoteId(id);
        setTitleInput(noteToEdit.title);
        setContentInput(noteToEdit.content);
        setSelectedColor(noteToEdit.color || "#FFB3B3");
    }

    function handleDelete(id) {
        const deleteNote = notesState.filter((note) => note.id !== id)
        setNotesState(deleteNote);
    }


    //For Searching Notes
    const filteredNotes = notesState.filter((note) =>
        note.title.toLowerCase().includes(searchNote.toLowerCase()) ||
        note.content.toLowerCase().includes(searchNote.toLowerCase())
    ).sort((a, b) => b.pinned - a.pinned);

    //For pin the Notes
    const sortedNotes = [...filteredNotes].sort((a, b) => {
        if (a.pinned === b.pinned) return 0;
        return a.pinned ? -1 : 1;
    });

    function togglePin(id) {
        setNotesState(prevNotes => prevNotes.map((note) => note.id === id ? {...note, pinned: !note.pinned } : note));
    }

    useEffect(() => {
        const data = {
            notes: notesState,
            color: selectedColor,
        };
        localStorage.setItem("notesData", JSON.stringify(data));
    }, [notesState, selectedColor]);

    return (
        <>
            <main>
                <form onSubmit={handleInputChange}>
                    <input
                        type="text"
                        value={searchNote}
                        placeholder="Search note..."
                        onChange={(e) => setSearchNote(e.target.value)}
                        />
                    <div className="input-title-container">
                    <input
                        value={titleInput}
                        onChange={(e)=>
                            setTitleInput(e.target.value)}
                        placeholder="Note Title"/>
                    </div>
                    <textarea
                        value={contentInput}
                        onChange={(e) =>
                            setContentInput(e.target.value)}
                        placeholder="Write your heart here, my Cupcake...."
                    />

                    <div className= 'color-picker'>

                        {["#FFB3B3", "#FFDAC1", "#E2F0CB", "#B5EAD7", "#C7CEEA"].map((color) => (
                            <button
                                key={color}
                            className='color-option'
                            style={{
                                backgroundColor: color
                            }}
                            onClick={(e) => {e.preventDefault();
                                setSelectedColor(color);
                            }}
                            aria-label={`Color ${color}`
                            } />
                        ))}
                    </div>
                    <button type="submit">{editNoteId !== null ? "Save" : "Add"}</button>
                </form>




                {/*{Display Notes}*/}

                {sortedNotes.length > 0 ? (
                    sortedNotes.map(note => (
                    <div
                        key={note.id}
                        className="note-card"
                        style={{
                            backgroundColor: note.color + "40",
                            borderLeft: `5px solid ${note.color}`
                        }}>
                        <strong className="note-title">{note.title}</strong>
                        <div className="note-content">{note.content}</div>
                        <div className="note-actions">
                        <button className={note.pinned ? "pin-btn pinned" : "pin-btn"} onClick={() => togglePin(note.id)}>{note.pinned ? "📌" : "📌"}</button>
                            <button onClick={() => handleEditNote(note.id)}>✏️</button>
                            <button onClick={() => handleDelete(note.id)}>🗑️</button>
                        </div>
                    </div>
                ))
                ) : (
                    <div className= 'empty-state'>
                        {searchNote.trim() === "" ? (
                            <p>No notes yet. Start typing to create one 📝</p>
                        ) : (
                            <p>No matches found for "{searchNote}"🧐</p>
                        )}
                    </div>
                )}
            </main>
        </>
    )
}