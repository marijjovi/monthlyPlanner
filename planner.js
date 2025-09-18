document.addEventListener('DOMContentLoaded', function() {
    const calendar = document.getElementById('calendar');
    const monthSelect = document.getElementById('month');
    const yearSelect = document.getElementById('year');
    const addMonthBtn = document.getElementById('add-month-btn');
    const newTaskInput = document.getElementById('new-task');
    const addTaskBtn = document.getElementById('add-task-btn');
    
    const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    let selectedMonth = null;
    let tasks = {};
    
    init();
    
    function init() {
        loadFromLocalStorage();
        renderMonthContainers();
        setupEventListeners();
    }
    
    function setupEventListeners() {
        addMonthBtn.addEventListener('click', addMonthContainer);
        addTaskBtn.addEventListener('click', addTask);

        newTaskInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                addTask();
            }
        });
    }

    function addMonthContainer() {
        const month = parseInt(monthSelect.value);
        const year = parseInt(yearSelect.value);
        const monthKey = `${month}-${year}`;
        
        if (!tasks[monthKey]) {
            tasks[monthKey] = [];
            saveToLocalStorage();
            renderMonthContainers();
            // Auto-select the newly added month
            selectMonth(monthKey);
        } 
    }

    function addTask() {
        if (!selectedMonth) {
            return;
        }
        
        const taskText = newTaskInput.value.trim();
        if (taskText) {
            tasks[selectedMonth].push({
                id: Date.now(),
                text: taskText,
                completed: false
            });

            saveToLocalStorage();
            renderMonthContainers();
            newTaskInput.value = '';
        }
    }

    function renderMonthContainers() {
        calendar.innerHTML = '';
        
        const monthKeys = Object.keys(tasks).sort((a, b) => {
            const [aMonth, aYear] = a.split('-').map(Number);
            const [bMonth, bYear] = b.split('-').map(Number);
            
            if (aYear !== bYear) return aYear - bYear;
            return aMonth - bMonth;
        });

        if (monthKeys.length === 0) {
            calendar.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-calendar-plus"></i>
                    <p>No months added yet. Add your first month using the controls above!</p>
                </div>
            `;
            return;
        }
        monthKeys.forEach(monthKey => {
            const [month, year] = monthKey.split('-').map(Number);
            const monthTasks = tasks[monthKey];
            
            const monthContainer = document.createElement('div');
            monthContainer.className = 'month-container';
            monthContainer.dataset.monthKey = monthKey;
            
            if (monthKey === selectedMonth) {
                monthContainer.classList.add('current-month');
            }
            const completedCount = monthTasks.filter(task => task.completed).length;
            
            monthContainer.innerHTML = `
                <div class="month-header">
                    <div class="month-year">${months[month]} ${year}</div>
                </div>
                <div class="tasks"></div>
            `;
            
            const tasksContainer = monthContainer.querySelector('.tasks');
            
            if (monthTasks.length === 0) {
                tasksContainer.innerHTML = `
                    <div class="empty-state">
                    </div>
                `;
            } else {
                monthTasks.forEach(task => {
                    const taskElement = createTaskElement(task);
                    tasksContainer.appendChild(taskElement);
                });
            }

            monthContainer.addEventListener('click', function() {
                selectMonth(monthKey);
            });
            
            calendar.appendChild(monthContainer);
        });
    }
    
    function createTaskElement(task) {
        const taskElement = document.createElement('div');
        taskElement.className = 'task';
        if (task.completed) {
            taskElement.classList.add('completed');
        }
        
        taskElement.innerHTML = `
            <div class="task-content">
                <div class="task-title">${task.text}</div>
            </div>
            <div class="task-actions">
            <button class="complete-btn"> ${task.completed ? 'Undo' : 'Done?'}</button>
                <button class="delete-btn"> Delete</button>
            </div>
        `;





        const completeBtn = taskElement.querySelector('.complete-btn');
        completeBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            task.completed = !task.completed;
            saveToLocalStorage();
            renderMonthContainers();
        });

      

        
        const deleteBtn =taskElement.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            if (confirm('Are you sure you want to delete this task?')) {
                const monthKey = taskElement.closest('.month-container').dataset.monthKey;
                tasks[monthKey] = tasks[monthKey].filter(t => t.id !== task.id);
                saveToLocalStorage();
                renderMonthContainers();
            }
        });
        return taskElement;
    }

   

    function selectMonth(monthKey) {
        selectedMonth = monthKey;
        
        document.querySelectorAll('.month-container').forEach(mc => {
            mc.classList.remove('current-month');
        });
        
        const selectedContainer = document.querySelector(`.month-container[data-month-key="${monthKey}"]`);
        if (selectedContainer) {
            selectedContainer.classList.add('current-month');
        }
    }
    
    function saveToLocalStorage() {
        localStorage.setItem('lifePlannerTasks', JSON.stringify(tasks));
    }
    
    function loadFromLocalStorage() {
        const storedTasks = localStorage.getItem('lifePlannerTasks');
        if (storedTasks) {
            tasks = JSON.parse(storedTasks);
        }
    }
     // Expose function to global scope for onclick attributes if needed
     window.markComplete = function(id) {
        for (const monthKey in tasks) {
            const task = tasks[monthKey].find(t => t.id === id);
            if (task) {
                task.completed = !task.completed;
                saveToLocalStorage();
                renderMonthContainers();
                break;
            }
        }
    };
});

        


