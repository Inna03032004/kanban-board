// ===== Инициализация =====
const todoList = document.getElementById('todo-list');
const inprogressList = document.getElementById('inprogress-list');
const doneList = document.getElementById('done-list');
const taskInput = document.getElementById('task-input');
const addBtn = document.getElementById('add-task-btn');

let dragTask = null; // Текущая перетаскиваемая задача

// ===== Хранилище (localStorage) =====
function getTasks() {
    const tasks = localStorage.getItem('kanbanTasks');
    return tasks ? JSON.parse(tasks) : { todo: [], inprogress: [], done: [] };
}

function saveTasks(tasks) {
    localStorage.setItem('kanbanTasks', JSON.stringify(tasks));
}

// ===== Рендер всех задач =====
function renderBoard() {
    const tasks = getTasks();
    todoList.innerHTML = '';
    inprogressList.innerHTML = '';
    doneList.innerHTML = '';

    tasks.todo.forEach(text => createTaskElement(text, todoList));
    tasks.inprogress.forEach(text => createTaskElement(text, inprogressList));
    tasks.done.forEach(text => createTaskElement(text, doneList));
}

// ===== Создание элемента задачи =====
function createTaskElement(text, list) {
    const task = document.createElement('div');
    task.className = 'task';
    task.draggable = true;
    task.innerHTML = `
        <span class="task-text">${text}</span>
        <button class="delete-btn">✕</button>
    `;

    // Удаление
    task.querySelector('.delete-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        deleteTask(text);
    });

    // Drag & Drop
    task.addEventListener('dragstart', () => {
        task.classList.add('dragging');
        dragTask = { element: task, text: text };
    });

    task.addEventListener('dragend', () => {
        task.classList.remove('dragging');
        dragTask = null;
    });

    list.appendChild(task);
}

// ===== Добавление новой задачи =====
function addTask() {
    const text = taskInput.value.trim();
    if (text === '') return;

    const tasks = getTasks();
    tasks.todo.push(text);
    saveTasks(tasks);
    renderBoard();
    taskInput.value = '';
}

// ===== Удаление задачи =====
function deleteTask(text) {
    const tasks = getTasks();
    // Поиск и удаление во всех колонках
    for (let column of ['todo', 'inprogress', 'done']) {
        const index = tasks[column].indexOf(text);
        if (index !== -1) {
            tasks[column].splice(index, 1);
            break;
        }
    }
    saveTasks(tasks);
    renderBoard();
}

// ===== Перетаскивание между колонками =====
document.querySelectorAll('.task-list').forEach(list => {
    list.addEventListener('dragover', (e) => {
        e.preventDefault(); // Разрешаем сброс
    });

    list.addEventListener('drop', (e) => {
        e.preventDefault();
        if (!dragTask) return;

        const targetList = e.currentTarget;
        const columnId = targetList.closest('.column').dataset.column;
        const tasks = getTasks();
        const text = dragTask.text;

        // Удаляем из старой колонки
        for (let column of ['todo', 'inprogress', 'done']) {
            const index = tasks[column].indexOf(text);
            if (index !== -1) {
                tasks[column].splice(index, 1);
                break;
            }
        }

        // Добавляем в новую колонку
        if (columnId === 'todo') tasks.todo.push(text);
        else if (columnId === 'in-progress') tasks.inprogress.push(text);
        else if (columnId === 'done') tasks.done.push(text);

        saveTasks(tasks);
        renderBoard();
    });
});

// ===== События =====
addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});

// ===== Загружаем доску при старте =====
renderBoard();