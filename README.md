# ⚡ My To-Do List

> **Stay focused. Get things done.**

A sleek and modern **To-Do List app** built using **React** and **Supabase**.  
This project was made to keep task management simple, clean, and smooth while still looking cool.

With this app, users can:

- ➕ **Create** new tasks
- 📖 **Read** saved tasks
- ✏️ **Update** existing tasks
- 🗑️ **Delete** tasks

All tasks are stored in **Supabase**, which means the app is not just a front-end design — it actually works with a real backend database.

---

## 🌌 Overview

This project is a full **CRUD To-Do List application** with a dark futuristic vibe.  
It has a clean interface, glowing accents, and a simple workflow that helps users stay productive without distractions.

The goal of the project was to build something that is:

- **Functional**
- **Modern**
- **Easy to use**
- **Connected to a real database**

---

## 🛠️ Tech Stack

- **React** – Frontend
- **Supabase** – Backend and database
- **CSS** – Custom styling
- **JavaScript** – App logic

---

## ✨ Features

- Add tasks instantly
- View all saved tasks
- Edit tasks when needed
- Delete tasks you no longer need
- Store data using Supabase
- Clean dark-mode interface with a neon glow vibe

---

## 🖥️ Interface

This is the main look and feel of the app.

![](./Todo%20pics/Interface.png)

The interface was designed to feel modern and minimal:
- dark background
- glowing teal accents
- soft card layout
- simple task input section

---

## ➕ Create Task

Users can add a new task by typing into the input field and clicking the **Add** button.

| UI | Database |
|----|----------|
| ![](./Todo%20pics/create.png) | ![](./Todo%20pics/createDB.png) |

### What happens:
- The user enters a task
- The task is sent to Supabase
- The new task is saved in the database
- The task appears in the list

---

## 📖 Read Tasks

The app fetches tasks from Supabase and displays them on the screen.

| UI | Database |
|----|----------|
| ![](./Todo%20pics/read.png) | ![](./Todo%20pics/readDB.png) |

### What happens:
- The app loads existing tasks from the database
- Users can see all tasks clearly in the interface
- This makes it easy to keep track of what still needs to be done

---

## ✏️ Update Task

Tasks can be edited whenever needed.

| UI | Database |
|----|----------|
| ![](./Todo%20pics/update.png) | ![](./Todo%20pics/updateDB.png) |

### What happens:
- The user selects a task to edit
- The task text is updated
- The changes are saved back to Supabase
- The updated version is shown in the list

---

## 🗑️ Delete Task

Tasks can also be removed once they are completed or no longer needed.

| UI | Database |
|----|----------|
| ![](./Todo%20pics/delete.png) | ![](./Todo%20pics/deleteDB.png) |

### What happens:
- The user clicks the delete option
- The task is removed from Supabase
- The task disappears from the list

---

## 🔥 CRUD Breakdown

### **Create**
Adds a brand new task to the database.

### **Read**
Displays all tasks stored in the database.

### **Update**
Allows users to change an existing task.

### **Delete**
Removes tasks from the database permanently.

---

## 🚀 Why I Built This

I built this project to practice working with:

- React components
- State management
- Supabase integration
- Database operations
- CRUD functionality
- UI design with a strong visual vibe

This project helped me understand how a front end connects to a backend service and how data flows through a real application.

---

## 📂 Project Setup

To run this project locally:

```bash
npm install
npm run dev
```
---

## 👨‍💻 Author

**Damien Swarts**  
Diploma in ICT – Applications Development  
CPUT