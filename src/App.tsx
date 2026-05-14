import { useEffect, useState } from "react";
import type { Project } from "./models/Project";
import type { Story } from "./models/Story";
import type { Task } from "./models/Task";
import type { Notification } from "./models/Notification";
import type { User } from "./models/User";
import { DatabaseService } from "./services/DatabaseService";
import { projectStorage } from "./services/ProjectStorage";
import { storyStorage } from "./services/StoryStorage";
import { taskStorage } from "./services/TaskStorage";
import { activeProjectService } from "./services/ActiveProjectService";
import { users } from "./services/UserService";
import { notificationService } from "./services/NotificationService";
import { AuthService } from "./services/AuthService";

export default function App() {
 const [projects, setProjects] = useState<Project[]>([]);
 const [stories, setStories] = useState<Story[]>([]);
 const [tasks, setTasks] = useState<Task[]>([]);
 const [notifications, setNotifications] = useState<Notification[]>([]);
 const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
 const [currentUser, setCurrentUser] = useState<User | null>(null);
 const [isLoading, setIsLoading] = useState(true);
 const [darkMode, setDarkMode] = useState(() => {
   if (typeof window !== 'undefined') {
     return localStorage.getItem('darkMode') === 'true' || window.matchMedia('(prefers-color-scheme: dark)').matches;
   }
   return false;
 });
 const [showNotifications, setShowNotifications] = useState(false);
 const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
 const [showNotificationModal, setShowNotificationModal] = useState<Notification | null>(null);
 // Login form state
 const [loginEmail, setLoginEmail] = useState("");
 const [loginPassword, setLoginPassword] = useState("");
 const [loginError, setLoginError] = useState("");
 const [name, setName] = useState("");
 const [description, setDescription] = useState("");
 const [editingId, setEditingId] = useState<string | null>(null);
 const [editName, setEditName] = useState("");
 const [editDescription, setEditDescription] = useState("");
 // For stories
 const [storyName, setStoryName] = useState("");
 const [storyDescription, setStoryDescription] = useState("");
 const [storyPriority, setStoryPriority] = useState<"niski" | "średni" | "wysoki">("średni");
 const [editingStoryId, setEditingStoryId] = useState<string | null>(null);
 const [editStoryName, setEditStoryName] = useState("");
 const [editStoryDescription, setEditStoryDescription] = useState("");
 const [editStoryPriority, setEditStoryPriority] = useState<"niski" | "średni" | "wysoki">("średni");
 // For tasks
 const [taskName, setTaskName] = useState("");
 const [taskDescription, setTaskDescription] = useState("");
 const [taskPriority, setTaskPriority] = useState<"niski" | "średni" | "wysoki">("średni");
 const [taskEstimatedHours, setTaskEstimatedHours] = useState(0);
 const [selectedStoryId, setSelectedStoryId] = useState<string | null>(null);
 const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
 const [editTaskName, setEditTaskName] = useState("");
 const [editTaskDescription, setEditTaskDescription] = useState("");
 const [editTaskPriority, setEditTaskPriority] = useState<"niski" | "średni" | "wysoki">("średni");
 const [editTaskEstimatedHours, setEditTaskEstimatedHours] = useState(0);

 async function refresh() {
   const [projects, stories, tasks, activeProjectId] = await Promise.all([
     projectStorage.getAll(),
     storyStorage.getAll(),
     taskStorage.getAll(),
     activeProjectService.get()
   ]);
   
   setProjects(projects);
   setStories(stories);
   setTasks(tasks);
   setActiveProjectId(activeProjectId);
   
   if (currentUser) {
     const notifications = await notificationService.getByUser(currentUser.id);
     setNotifications(notifications);
   }
 }

 useEffect(() => {
   const initializeApp = async () => {
     try {
       await DatabaseService.init();
       const user = await AuthService.getCurrentUser();
       setCurrentUser(user);
       await refresh();
     } catch (error) {
       console.error("Failed to initialize app:", error);
     } finally {
       setIsLoading(false);
     }
   };

   initializeApp();
 }, []);

 useEffect(() => {
   if (currentUser) {
     refresh();
   }
 }, [currentUser]);

 function handleLogin(e: React.FormEvent) {
   e.preventDefault();
   setLoginError("");
   const performLogin = async () => {
     const user = await AuthService.login(loginEmail, loginPassword);
     if (user) {
       setCurrentUser(user);
       setLoginEmail("");
       setLoginPassword("");
     } else {
       setLoginError("Nieprawidłowe dane logowania");
     }
   };
   performLogin();
 }

 function handleLogout() {
   const performLogout = async () => {
     await AuthService.logout();
     setCurrentUser(null);
     setNotifications([]);
     setActiveProjectId(null);
   };
   performLogout();
 }

 useEffect(() => {
   if (darkMode) {
     document.documentElement.classList.add('dark');
   } else {
     document.documentElement.classList.remove('dark');
   }
   localStorage.setItem('darkMode', darkMode.toString());
 }, [darkMode]);

 useEffect(() => {
   const unread = notifications.filter(n => !n.isRead && (n.priority === "medium" || n.priority === "high"));
   if (unread.length > 0) {
     setShowNotificationModal(unread[0]);
   }
 }, [notifications]);

 function handleCreate(e: React.FormEvent) {
   e.preventDefault();
   if (!name.trim() || !currentUser) return;
   const performCreate = async () => {
     const newProject = await projectStorage.create({ name, description });
     setName("");
     setDescription("");
     // Notify all admins
     for (const admin of users.filter(u => u.role === "admin")) {
       await notificationService.create({
         title: "Utworzono nowy projekt",
         message: `Projekt "${newProject.name}" został utworzony.`,
         priority: "high",
         recipientId: admin.id
       });
     }
     await refresh();
   };
   performCreate();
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
   const performUpdate = async () => {
     await projectStorage.update(editingId, { name: editName, description: editDescription });
     cancelEdit();
     await refresh();
   };
   performUpdate();
 }

 function remove(id: string) {
   const performRemove = async () => {
     await projectStorage.remove(id);
     await refresh();
   };
   performRemove();
 }

 function handleCreateStory(e: React.FormEvent) {
   e.preventDefault();
   if (!storyName.trim() || !activeProjectId || !currentUser) return;
   const performCreate = async () => {
     await storyStorage.create({
       name: storyName,
       description: storyDescription,
       priority: storyPriority,
       projectId: activeProjectId,
       status: "todo",
       ownerId: currentUser.id
     });
     setStoryName("");
     setStoryDescription("");
     setStoryPriority("średni");
     await refresh();
   };
   performCreate();
 }

 function startEditStory(s: Story) {
   setEditingStoryId(s.id);
   setEditStoryName(s.name);
   setEditStoryDescription(s.description);
   setEditStoryPriority(s.priority);
 }

 function cancelEditStory() {
   setEditingStoryId(null);
   setEditStoryName("");
   setEditStoryDescription("");
   setEditStoryPriority("średni");
 }

 function saveEditStory(e: React.FormEvent) {
   e.preventDefault();
   if (!editingStoryId) return;
   if (!editStoryName.trim()) return;
   const performUpdate = async () => {
     await storyStorage.update(editingStoryId, {
       name: editStoryName,
       description: editStoryDescription,
       priority: editStoryPriority
     });
     cancelEditStory();
     await refresh();
   };
   performUpdate();
 }

 function removeStory(id: string) {
   const performRemove = async () => {
     await storyStorage.remove(id);
     await refresh();
   };
   performRemove();
 }

 function handleCreateTask(e: React.FormEvent) {
   e.preventDefault();
   if (!taskName.trim() || !selectedStoryId) return;
   const performCreate = async () => {
     const newTask = await taskStorage.create({
       name: taskName,
       description: taskDescription,
       priority: taskPriority,
       storyId: selectedStoryId,
       estimatedHours: taskEstimatedHours,
       status: "todo"
     });
     setTaskName("");
     setTaskDescription("");
     setTaskPriority("średni");
     setTaskEstimatedHours(0);
     // Notify story owner
     const story = stories.find(s => s.id === selectedStoryId);
     if (story) {
       await notificationService.create({
         title: "Nowe zadanie w historyjce",
         message: `Dodano zadanie "${newTask.name}" do historyjki "${story.name}".`,
         priority: "medium",
         recipientId: story.ownerId
       });
     }
     await refresh();
   };
   performCreate();
 }

 function startEditTask(t: Task) {
   setEditingTaskId(t.id);
   setEditTaskName(t.name);
   setEditTaskDescription(t.description);
   setEditTaskPriority(t.priority);
   setEditTaskEstimatedHours(t.estimatedHours);
 }

 function cancelEditTask() {
   setEditingTaskId(null);
   setEditTaskName("");
   setEditTaskDescription("");
   setEditTaskPriority("średni");
   setEditTaskEstimatedHours(0);
 }

 function saveEditTask(e: React.FormEvent) {
   e.preventDefault();
   if (!editingTaskId) return;
   if (!editTaskName.trim()) return;
   const performUpdate = async () => {
     await taskStorage.update(editingTaskId, {
       name: editTaskName,
       description: editTaskDescription,
       priority: editTaskPriority,
       estimatedHours: editTaskEstimatedHours
     });
     cancelEditTask();
     await refresh();
   };
   performUpdate();
 }

 function removeTask(id: string) {
   const performRemove = async () => {
     const task = tasks.find(t => t.id === id);
     await taskStorage.remove(id);
     // Update story status
     if (task) {
       await storyStorage.updateStatusBasedOnTasks(task.storyId);
       // Notify story owner
       const story = stories.find(s => s.id === task.storyId);
       if (story) {
         await notificationService.create({
           title: "Usuńcie zadania z historyjki",
           message: `Usuńto zadanie "${task.name}" z historyjki "${story.name}".`,
           priority: "medium",
           recipientId: story.ownerId
         });
       }
     }
     await refresh();
   };
   performRemove();
 }

 async function assignTask(taskId: string, userId: string) {
   const now = new Date().toISOString();
   await taskStorage.update(taskId, {
     status: "doing",
     assignedUserId: userId,
     startedAt: now
   });
   const task = tasks.find(t => t.id === taskId);
   if (task) {
     await notificationService.create({
       title: "Przypisanie osoby do zadania",
       message: `Zostałeś przypisany do zadania "${task.name}".`,
       priority: "high",
       recipientId: userId
     });
     const story = stories.find(s => s.id === task.storyId);
     if (story && story.status === "todo") {
       await storyStorage.update(story.id, { status: "doing" });
     }
   }
   await refresh();
 }

 async function completeTask(taskId: string) {
   const task = tasks.find(t => t.id === taskId);
   const now = new Date().toISOString();
   await taskStorage.update(taskId, {
     status: "done",
     completedAt: now
   });
   if (task) {
     await storyStorage.updateStatusBasedOnTasks(task.storyId);
     const story = stories.find(s => s.id === task.storyId);
     if (story) {
       await notificationService.create({
         title: "Zmiana statusu zadania w historyjce",
         message: `Zadanie "${task.name}" w historyjce "${story.name}" zostało zakończone.`,
         priority: "medium",
         recipientId: story.ownerId
       });
     }
   }
   await refresh();
 }

 function setActiveProject(id: string | null) {
   setActiveProjectId(id);
   const performSet = async () => {
     await activeProjectService.set(id);
   };
   performSet();
 }

 function toggleDarkMode() {
   setDarkMode(!darkMode);
 }

 function openNotifications() {
   setShowNotifications(true);
   setSelectedNotification(null);
 }

 function closeNotifications() {
   setShowNotifications(false);
   setSelectedNotification(null);
 }

 function viewNotification(notification: Notification) {
   setSelectedNotification(notification);
   const performMark = async () => {
     await notificationService.markAsRead(notification.id);
     await refresh();
   };
   performMark();
 }

 function markAsRead(notification: Notification) {
   const performMark = async () => {
     await notificationService.markAsRead(notification.id);
     await refresh();
   };
   performMark();
 }

 function closeModal() {
   setShowNotificationModal(null);
 }

 return (
<div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 max-w-4xl mx-auto p-6 font-sans">
{isLoading ? (
  <div className="flex items-center justify-center min-h-screen">
    <div className="text-center">
      <p className="text-xl font-semibold mb-4">Ładowanie aplikacji...</p>
      <div className="animate-spin">⏳</div>
    </div>
  </div>
) : !currentUser ? (
  // LOGIN FORM
  <div className="flex items-center justify-center min-h-screen">
    <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-md">
      <h1 className="text-3xl font-bold text-center mb-6">Logowanie</h1>
      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Nazwa użytkownika</label>
          <input
            type="text"
            value={loginEmail}
            onChange={(e) => setLoginEmail(e.target.value)}
            placeholder="np. Jan"
            className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Hasło</label>
          <input
            type="password"
            value={loginPassword}
            onChange={(e) => setLoginPassword(e.target.value)}
            placeholder="password"
            className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700"
            required
          />
        </div>
        {loginError && (
          <p className="text-red-500 text-sm">{loginError}</p>
        )}
        <button type="submit" className="w-full px-4 py-3 bg-blue-500 text-white rounded hover:bg-blue-600 transition">
          Zaloguj się
        </button>
      </form>
      <div className="mt-6 text-sm text-gray-600 dark:text-gray-400">
        <p className="font-medium mb-2">Dostępne konta testowe:</p>
        <ul className="space-y-1">
          <li>Jan (admin) - password</li>
          <li>Anna (developer) - password</li>
          <li>Piotr (devops) - password</li>
        </ul>
      </div>
    </div>
  </div>
) : (
  // MAIN APPLICATION
  <>
<header className="border-b border-gray-300 dark:border-gray-700 pb-4 mb-6 flex justify-between items-center">
<h1 className="text-3xl font-bold">Projekt Web</h1>
<div className="flex items-center gap-4">
<p>Zalogowany: {currentUser.firstName} {currentUser.lastName} ({currentUser.role})</p>
<button onClick={openNotifications} className="relative px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition">
  Powiadomienia
  {notifications.filter(n => !n.isRead).length > 0 && (
    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
      {notifications.filter(n => !n.isRead).length}
    </span>
  )}
</button>
<button onClick={toggleDarkMode} className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition">
  {darkMode ? 'Jasny' : 'Ciemny'}
</button>
<button onClick={handleLogout} className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition">
  Wyloguj
</button>
</div>
</header>
<div className="mb-4">
<label className="block text-sm font-medium mb-2">Aktywny projekt:</label>
<select value={activeProjectId || ""} onChange={(e) => setActiveProject(e.target.value || null)} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800">
<option value="">Wybierz projekt</option>
{projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
</select>
</div>
     {/* CREATE PROJECT */}
<section className="border border-gray-300 dark:border-gray-600 p-4 rounded-lg mb-6">
<h2 className="text-xl font-semibold mb-4">Dodaj projekt</h2>
<form onSubmit={handleCreate} className="grid gap-4">
<input
           placeholder="Nazwa projektu"
           value={name}
           onChange={(e) => setName(e.target.value)}
           className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800"
         />
<textarea
           placeholder="Opis"
           value={description}
           onChange={(e) => setDescription(e.target.value)}
           rows={3}
           className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800"
         />
<button type="submit" className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition">Dodaj projekt</button>
</form>
</section>
{activeProjectId && (
<>
     {/* CREATE STORY */}
<section className="border border-gray-300 dark:border-gray-600 p-4 rounded-lg mb-6">
<h2 className="text-xl font-semibold mb-4">Dodaj historyjkę</h2>
<form onSubmit={handleCreateStory} className="grid gap-4">
<input
           placeholder="Nazwa historyjki"
           value={storyName}
           onChange={(e) => setStoryName(e.target.value)}
           className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800"
         />
<textarea
           placeholder="Opis"
           value={storyDescription}
           onChange={(e) => setStoryDescription(e.target.value)}
           rows={3}
           className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800"
         />
<select value={storyPriority} onChange={(e) => setStoryPriority(e.target.value as "niski" | "średni" | "wysoki")} className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800">
<option value="niski">Niski</option>
<option value="średni">Średni</option>
<option value="wysoki">Wysoki</option>
</select>
<button type="submit" className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition">Dodaj historyjkę</button>
</form>
</section>
     {/* STORIES */}
<section className="mb-8">
<h2 className="text-xl font-semibold mb-4">Historyjki</h2>
{stories.filter(s => s.projectId === activeProjectId).length === 0 ? (
<p className="text-gray-600 dark:text-gray-400">Brak historyjek. Dodaj pierwszą historyjkę powyżej.</p>
) : (
<div className="grid gap-4">
{stories.filter(s => s.projectId === activeProjectId).map((s) => (
<div key={s.id} className="border border-gray-300 dark:border-gray-600 p-4 rounded-lg">
{editingStoryId === s.id ? (
                 // UPDATE
<form onSubmit={saveEditStory} className="grid gap-4">
<input
                     value={editStoryName}
                     onChange={(e) => setEditStoryName(e.target.value)}
                     placeholder="Nazwa"
                     className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800"
                   />
<textarea
                     value={editStoryDescription}
                     onChange={(e) => setEditStoryDescription(e.target.value)}
                     placeholder="Opis"
                     rows={3}
                     className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800"
                   />
<select value={editStoryPriority} onChange={(e) => setEditStoryPriority(e.target.value as "niski" | "średni" | "wysoki")} className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800">
<option value="niski">Niski</option>
<option value="średni">Średni</option>
<option value="wysoki">Wysoki</option>
</select>
<div className="flex gap-2">
<button type="submit" className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition">Zapisz</button>
<button type="button" onClick={cancelEditStory} className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 transition">
                       Anuluj
</button>
</div>
</form>
               ) : (
<>
<strong className="text-lg">{s.name}</strong>
<p className="mt-2 mb-3 text-gray-700 dark:text-gray-300">{s.description || "—"}</p>
<div className="flex gap-2 flex-wrap items-center mb-3">
<span className={`px-2 py-1 text-xs rounded ${s.priority === 'wysoki' ? 'bg-red-200 text-red-800' : s.priority === 'średni' ? 'bg-yellow-200 text-yellow-800' : 'bg-gray-200 text-gray-800'}`}>
{s.priority}
</span>
<span className={`px-2 py-1 text-xs rounded ${s.status === 'done' ? 'bg-green-200 text-green-800' : s.status === 'doing' ? 'bg-blue-200 text-blue-800' : 'bg-gray-200 text-gray-800'}`}>
{s.status}
</span>
<span className="text-sm text-gray-600 dark:text-gray-400">Właściciel: {users.find(u => u.id === s.ownerId)?.firstName} {users.find(u => u.id === s.ownerId)?.lastName}</span>
</div>
<div className="flex gap-2 flex-wrap">
<button onClick={() => startEditStory(s)} className="px-3 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600 transition">Edytuj</button>
                     {/* DELETE */}
<button onClick={() => removeStory(s.id)} className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition">Usuń</button>
</div>
<small className="block mt-3 text-gray-500 dark:text-gray-400">
                     id: {s.id}
</small>
</>
               )}
</div>
))}
</div>
)}
</section>
     {/* CREATE TASK */}
<section className="border border-gray-300 dark:border-gray-600 p-4 rounded-lg mb-6">
<h2 className="text-xl font-semibold mb-4">Dodaj zadanie</h2>
<div className="mb-4">
<label className="block text-sm font-medium mb-2">Wybierz historyjkę:</label>
<select value={selectedStoryId || ""} onChange={(e) => setSelectedStoryId(e.target.value || null)} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800">
<option value="">Wybierz historyjkę</option>
{stories.filter(s => s.projectId === activeProjectId).map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
</select>
</div>
{selectedStoryId && (
<form onSubmit={handleCreateTask} className="grid gap-4">
<input
           placeholder="Nazwa zadania"
           value={taskName}
           onChange={(e) => setTaskName(e.target.value)}
           className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800"
         />
<textarea
           placeholder="Opis"
           value={taskDescription}
           onChange={(e) => setTaskDescription(e.target.value)}
           rows={3}
           className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800"
         />
<select value={taskPriority} onChange={(e) => setTaskPriority(e.target.value as "niski" | "średni" | "wysoki")} className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800">
<option value="niski">Niski</option>
<option value="średni">Średni</option>
<option value="wysoki">Wysoki</option>
</select>
<input
           type="number"
           placeholder="Szacowane godziny"
           value={taskEstimatedHours}
           onChange={(e) => setTaskEstimatedHours(Number(e.target.value))}
           className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800"
         />
<button type="submit" className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition">Dodaj zadanie</button>
</form>
)}
</section>
     {/* TASKS */}
<section className="mb-8">
<h2 className="text-xl font-semibold mb-4">Zadania</h2>
{tasks.filter(t => stories.find(s => s.id === t.storyId && s.projectId === activeProjectId)).length === 0 ? (
<p className="text-gray-600 dark:text-gray-400">Brak zadań. Dodaj pierwsze zadanie powyżej.</p>
) : (
<div className="grid gap-4">
{tasks.filter(t => stories.find(s => s.id === t.storyId && s.projectId === activeProjectId)).map((t) => (
<div key={t.id} className="border border-gray-300 dark:border-gray-600 p-4 rounded-lg">
{editingTaskId === t.id ? (
                 // UPDATE
<form onSubmit={saveEditTask} className="grid gap-4">
<input
                     value={editTaskName}
                     onChange={(e) => setEditTaskName(e.target.value)}
                     placeholder="Nazwa"
                     className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800"
                   />
<textarea
                     value={editTaskDescription}
                     onChange={(e) => setEditTaskDescription(e.target.value)}
                     placeholder="Opis"
                     rows={3}
                     className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800"
                   />
<select value={editTaskPriority} onChange={(e) => setEditTaskPriority(e.target.value as "niski" | "średni" | "wysoki")} className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800">
<option value="niski">Niski</option>
<option value="średni">Średni</option>
<option value="wysoki">Wysoki</option>
</select>
<input
                     type="number"
                     value={editTaskEstimatedHours}
                     onChange={(e) => setEditTaskEstimatedHours(Number(e.target.value))}
                     placeholder="Szacowane godziny"
                     className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800"
                   />
<div className="flex gap-2">
<button type="submit" className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition">Zapisz</button>
<button type="button" onClick={cancelEditTask} className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 transition">
                       Anuluj
</button>
</div>
</form>
               ) : (
<>
<strong className="text-lg">{t.name}</strong>
<p className="mt-2 mb-3 text-gray-700 dark:text-gray-300">{t.description || "—"}</p>
<div className="flex gap-2 flex-wrap items-center mb-3">
<span className={`px-2 py-1 text-xs rounded ${t.priority === 'wysoki' ? 'bg-red-200 text-red-800' : t.priority === 'średni' ? 'bg-yellow-200 text-yellow-800' : 'bg-gray-200 text-gray-800'}`}>
{t.priority}
</span>
<span className={`px-2 py-1 text-xs rounded ${t.status === 'done' ? 'bg-green-200 text-green-800' : t.status === 'doing' ? 'bg-blue-200 text-blue-800' : 'bg-gray-200 text-gray-800'}`}>
{t.status}
</span>
<span className="text-sm text-gray-600 dark:text-gray-400">Szacowane: {t.estimatedHours}h</span>
</div>
<div className="mb-3">
<p className="text-sm text-gray-600 dark:text-gray-400">Historia: {stories.find(s => s.id === t.storyId)?.name}</p>
        {t.assignedUserId && <p className="text-sm text-gray-600 dark:text-gray-400">Przypisany: {users.find(u => u.id === t.assignedUserId)?.firstName} {users.find(u => u.id === t.assignedUserId)?.lastName}</p>}
        <p className="text-sm text-gray-600 dark:text-gray-400">Start: {t.startedAt ? new Date(t.startedAt).toLocaleDateString() : "—"}</p>
        <p className="text-sm text-gray-600 dark:text-gray-400">Zakończone: {t.completedAt ? new Date(t.completedAt).toLocaleDateString() : "—"}</p>
      </div>
<div className="flex gap-2 flex-wrap">
{currentUser.role === "admin" && (
<>
{t.status === "todo" && (
<select onChange={(e) => assignTask(t.id, e.target.value)} className="px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 text-sm">
<option value="">Przypisz osobę</option>
{users.filter(u => u.role !== "guest").map(u => <option key={u.id} value={u.id}>{u.firstName} {u.lastName}</option>)}
</select>
)}
{t.status === "doing" && (
<button onClick={() => completeTask(t.id)} className="px-2 py-1 bg-green-500 text-white rounded hover:bg-green-600 transition text-sm">Zakończ</button>
)}
</>
)}
<button onClick={() => startEditTask(t)} className="px-2 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600 transition text-sm">Edytuj</button>
                     {/* DELETE */}
<button onClick={() => removeTask(t.id)} className="px-2 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition text-sm">Usuń</button>
</div>
<small className="block mt-3 text-gray-500 dark:text-gray-400">
                     id: {t.id}
</small>
</>
               )}
</div>
))}
</div>
)}
</section>
</>
)}
<section className="mb-8">
<h2 className="text-xl font-semibold mb-4">Lista projektów</h2>
       {projects.length === 0 ? (
<p className="text-gray-600 dark:text-gray-400">Brak projektów. Dodaj pierwszy projekt powyżej.</p>
       ) : (
<ul className="grid gap-4">
           {projects.map((p) => (
<li key={p.id} className="border border-gray-300 dark:border-gray-600 p-4 rounded-lg">
               {editingId === p.id ? (
                 // UPDATE
<form onSubmit={saveEdit} className="grid gap-4">
<input
                     value={editName}
                     onChange={(e) => setEditName(e.target.value)}
                     placeholder="Nazwa"
                     className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800"
                   />
<textarea
                     value={editDescription}
                     onChange={(e) => setEditDescription(e.target.value)}
                     placeholder="Opis"
                     rows={3}
                     className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800"
                   />
<div className="flex gap-2">
<button type="submit" className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition">Zapisz</button>
<button type="button" onClick={cancelEdit} className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 transition">
                       Anuluj
</button>
</div>
</form>
               ) : (
<>
<strong className="text-lg">{p.name}</strong>
<p className="mt-2 mb-3 text-gray-700 dark:text-gray-300">{p.description || "—"}</p>
<div className="flex gap-2 flex-wrap">
<button onClick={() => startEdit(p)} className="px-3 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600 transition">Edytuj</button>
                     {/* DELETE */}
<button onClick={() => remove(p.id)} className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition">Usuń</button>
{activeProjectId === p.id && <span className="px-2 py-1 bg-green-500 text-white rounded">(Aktywny)</span>}
</div>
<small className="block mt-3 text-gray-500 dark:text-gray-400">
                     id: {p.id}
</small>
</>
               )}
</li>
           ))}
</ul>
       )}
<div className="mt-4">
<button onClick={() => { 
  const performClear = async () => { 
    await Promise.all([
      projectStorage.clear(),
      storyStorage.clear(),
      taskStorage.clear(),
      notificationService.clear()  // jeśli masz taką metodę
    ]);
    await refresh(); 
  }; 
  performClear(); 
}} className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition">
  Wyczyść wszystko
</button>
</div>
</section>
{/* NOTIFICATIONS PANEL */}
{showNotifications && (
<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
<div className="bg-white dark:bg-gray-800 p-6 rounded-lg max-w-2xl w-full max-h-96 overflow-y-auto">
<div className="flex justify-between items-center mb-4">
<h2 className="text-xl font-semibold">Powiadomienia</h2>
<button onClick={closeNotifications} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">✕</button>
</div>
{notifications.length === 0 ? (
<p className="text-gray-600 dark:text-gray-400">Brak powiadomień.</p>
) : (
<ul className="space-y-2">
{notifications.map(n => (
<li key={n.id} className={`p-3 border rounded cursor-pointer ${n.isRead ? 'bg-gray-50 dark:bg-gray-700' : 'bg-blue-50 dark:bg-blue-900'} ${n.priority === 'high' ? 'border-red-300' : n.priority === 'medium' ? 'border-yellow-300' : 'border-gray-300'}`}>
<div onClick={() => viewNotification(n)} className="flex justify-between items-start">
<div className="flex-1">
<strong className="text-sm font-medium">{n.title}</strong>
<p className="text-sm text-gray-700 dark:text-gray-300 mt-1">{n.message}</p>
<small className="text-xs text-gray-500 dark:text-gray-400">{new Date(n.date).toLocaleString()}</small>
</div>
<div className="flex items-center gap-2">
<span className={`px-2 py-1 text-xs rounded ${n.priority === 'high' ? 'bg-red-200 text-red-800' : n.priority === 'medium' ? 'bg-yellow-200 text-yellow-800' : 'bg-gray-200 text-gray-800'}`}>
{n.priority}
</span>
{!n.isRead && <span className="w-2 h-2 bg-blue-500 rounded-full"></span>}
</div>
</div>
{selectedNotification?.id === n.id && (
<div className="mt-3 p-3 bg-gray-100 dark:bg-gray-700 rounded">
<p className="text-sm">{n.message}</p>
<div className="flex gap-2 mt-2">
<button onClick={() => markAsRead(n)} className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 transition text-sm">Oznacz jako przeczytane</button>
</div>
</div>
)}
</li>
))}
</ul>
)}
</div>
</div>
)}
</>
)}
{/* NOTIFICATION MODAL */}
{showNotificationModal && (
<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
<div className="bg-white dark:bg-gray-800 p-6 rounded-lg max-w-md w-full">
<div className="flex justify-between items-center mb-4">
<h2 className="text-xl font-semibold">Nowe powiadomienie</h2>
<button onClick={closeModal} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">✕</button>
</div>
<div className="mb-4">
<strong className="text-lg">{showNotificationModal.title}</strong>
<p className="text-gray-700 dark:text-gray-300 mt-2">{showNotificationModal.message}</p>
<small className="text-xs text-gray-500 dark:text-gray-400 block mt-2">{new Date(showNotificationModal.date).toLocaleString()}</small>
</div>
<div className="flex gap-2">
<button onClick={() => { markAsRead(showNotificationModal); closeModal(); }} className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition">Oznacz jako przeczytane</button>
<button onClick={closeModal} className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 transition">Zamknij</button>
</div>
</div>
</div>
)}
</div>
 );
}