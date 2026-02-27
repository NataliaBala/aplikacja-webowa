import { useEffect, useState } from "react";
import type { Project } from "./models/Project";
import { projectStorage } from "./services/ProjectStorage";
export default function App() {
 const [projects, setProjects] = useState<Project[]>([]);
 const [name, setName] = useState("");
 const [description, setDescription] = useState("");
 const [editingId, setEditingId] = useState<string | null>(null);
 const [editName, setEditName] = useState("");
 const [editDescription, setEditDescription] = useState("");
 function refresh() {
   setProjects(projectStorage.getAll());
 }
 useEffect(() => {
   refresh();
 }, []);
 function handleCreate(e: React.FormEvent) {
   e.preventDefault();
   if (!name.trim()) return;
   projectStorage.create({ name, description });
   setName("");
   setDescription("");
   refresh();
 }
 function startEdit(p: Project) {
   setEditingId(p.id);
   setEditName(p.name);
   setEditDescription(p.description);
 }
 function cancelEdit() {
   setEditingId(null);
   setEditName("");
   setEditDescription("");
 }
 function saveEdit(e: React.FormEvent) {
   e.preventDefault();
   if (!editingId) return;
   if (!editName.trim()) return;
   projectStorage.update(editingId, { name: editName, description: editDescription });
   cancelEdit();
   refresh();
 }
 function remove(id: string) {
   projectStorage.remove(id);
   refresh();
 }
 return (
<div style={{ maxWidth: 720, margin: "40px auto", padding: 16, fontFamily: "system-ui" }}>
<h1>Projekt Web</h1>
     {/* CREATE */}
<section style={{ border: "1px solid #ddd", padding: 16, borderRadius: 8, marginTop: 16 }}>
<h2>Dodaj projekt</h2>
<form onSubmit={handleCreate} style={{ display: "grid", gap: 8 }}>
<input
           placeholder="Nazwa projektu"
           value={name}
           onChange={(e) => setName(e.target.value)}
         />
<textarea
           placeholder="Opis"
           value={description}
           onChange={(e) => setDescription(e.target.value)}
           rows={3}
         />
<button type="submit">Dodaj</button>
</form>
</section>
     {/* READ */}
<section style={{ marginTop: 24 }}>
<h2>Lista projektów</h2>
       {projects.length === 0 ? (
<p>Brak projektów. Dodaj pierwszy projekt powyżej.</p>
       ) : (
<ul style={{ listStyle: "none", padding: 0, display: "grid", gap: 12 }}>
           {projects.map((p) => (
<li key={p.id} style={{ border: "1px solid #ddd", padding: 16, borderRadius: 8 }}>
               {editingId === p.id ? (
                 // UPDATE
<form onSubmit={saveEdit} style={{ display: "grid", gap: 8 }}>
<input
                     value={editName}
                     onChange={(e) => setEditName(e.target.value)}
                     placeholder="Nazwa"
                   />
<textarea
                     value={editDescription}
                     onChange={(e) => setEditDescription(e.target.value)}
                     placeholder="Opis"
                     rows={3}
                   />
<div style={{ display: "flex", gap: 8 }}>
<button type="submit">Zapisz</button>
<button type="button" onClick={cancelEdit}>
                       Anuluj
</button>
</div>
</form>
               ) : (
<>
<strong>{p.name}</strong>
<p style={{ marginTop: 8, marginBottom: 12 }}>{p.description || "—"}</p>
<div style={{ display: "flex", gap: 8 }}>
<button onClick={() => startEdit(p)}>Edytuj</button>
                     {/* DELETE */}
<button onClick={() => remove(p.id)}>Usuń</button>
</div>
<small style={{ display: "block", marginTop: 10, opacity: 0.7 }}>
                     id: {p.id}
</small>
</>
               )}
</li>
           ))}
</ul>
       )}
<div style={{ marginTop: 16 }}>
<button onClick={() => { projectStorage.clear(); refresh(); }}>
           Wyczyść wszystko (localStorage)
</button>
</div>
</section>
</div>
 );
}