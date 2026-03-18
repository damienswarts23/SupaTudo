import { useState } from 'react';
import './App.css'
//import supabase from './supabase-client';

function App() {
  //Creating a state to hold data for this todo list
  const[todoList, setTodoList] = useState([])

  //to ceep track of the user input/ when typing in the input populate the newTodo var
  const [newTodo, setNewTodo] = useState("")
  return(
    <div>
    {""}
    <h1>Todo list</h1>
    <div>
      <input type="text" placeholder='new Todo...' onChange={(e) => setNewTodo(e.target.value
        
      )} />
      <button>Add Todo Item</button>
    </div>
    <ul></ul>
  </div>

  );
}

export default App;
