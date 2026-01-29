/**
 * Task Manager Application
 * Manages tasks with add, delete, and completion functionality
 */

class TaskManager {
    constructor() {
        // DOM Elements
        this.taskForm = document.getElementById('taskForm');
        this.taskInput = document.getElementById('taskInput');
        this.tasksList = document.getElementById('tasksList');
        this.emptyState = document.getElementById('emptyState');
        this.taskStats = document.getElementById('taskStats');
        this.clearCompletedBtn = document.getElementById('clearCompletedBtn');
        this.totalTasksSpan = document.getElementById('totalTasks');
        this.completedCountSpan = document.getElementById('completedCount');
        this.remainingCountSpan = document.getElementById('remainingCount');

        // Local storage key
        this.STORAGE_KEY = 'tasks';

        // Initialize
        this.tasks = this.loadTasks();
        this.init();
    }

    /**
     * Initialize the application
     */
    init() {
        this.attachEventListeners();
        this.render();
    }

    /**
     * Attach event listeners
     */
    attachEventListeners() {
        this.taskForm.addEventListener('submit', (e) => this.handleAddTask(e));
        this.clearCompletedBtn.addEventListener('click', () => this.clearCompleted());

        // Keyboard support: Escape to clear input
        this.taskInput.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.taskInput.value = '';
            }
        });
    }

    /**
     * Handle add task form submission
     */
    handleAddTask(e) {
        e.preventDefault();
        const taskText = this.taskInput.value.trim();

        if (!taskText) {
            this.taskInput.focus();
            return;
        }

        this.addTask(taskText);
        this.taskInput.value = '';
        this.taskInput.focus();
    }

    /**
     * Add a new task
     */
    addTask(text) {
        const task = {
            id: Date.now(),
            text: text,
            completed: false,
            createdAt: new Date().toLocaleString(),
        };

        this.tasks.unshift(task);
        this.saveTasks();
        this.render();

        // Announce to screen readers
        this.announce(`Task "${text}" added`);
    }

    /**
     * Delete a task
     */
    deleteTask(id) {
        const taskIndex = this.tasks.findIndex((task) => task.id === id);
        if (taskIndex > -1) {
            const taskText = this.tasks[taskIndex].text;
            this.tasks.splice(taskIndex, 1);
            this.saveTasks();
            this.render();

            // Announce to screen readers
            this.announce(`Task "${taskText}" deleted`);
        }
    }

    /**
     * Toggle task completion status
     */
    toggleTask(id) {
        const task = this.tasks.find((task) => task.id === id);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.render();

            // Announce to screen readers
            const status = task.completed ? 'completed' : 'not completed';
            this.announce(`Task "${task.text}" marked as ${status}`);
        }
    }

    /**
     * Clear all completed tasks
     */
    clearCompleted() {
        const completedCount = this.tasks.filter((t) => t.completed).length;

        if (completedCount === 0) return;

        if (confirm(`Delete ${completedCount} completed task(s)?`)) {
            this.tasks = this.tasks.filter((task) => !task.completed);
            this.saveTasks();
            this.render();
            this.announce(`${completedCount} completed task(s) deleted`);
        }
    }

    /**
     * Render the task list
     */
    render() {
        // Clear the list
        this.tasksList.innerHTML = '';

        // Update empty state
        if (this.tasks.length === 0) {
            this.emptyState.style.display = 'flex';
            this.taskStats.style.display = 'none';
            this.clearCompletedBtn.style.display = 'none';
            this.totalTasksSpan.textContent = '0';
            return;
        }

        this.emptyState.style.display = 'none';
        this.taskStats.style.display = 'flex';

        // Render tasks
        this.tasks.forEach((task) => {
            const taskItem = this.createTaskElement(task);
            this.tasksList.appendChild(taskItem);
        });

        // Update stats
        this.updateStats();

        // Show/hide clear button
        const hasCompleted = this.tasks.some((t) => t.completed);
        this.clearCompletedBtn.style.display = hasCompleted ? 'block' : 'none';
    }

    /**
     * Create a task list item element
     */
    createTaskElement(task) {
        const li = document.createElement('li');
        li.className = `task-item${task.completed ? ' completed' : ''}`;
        li.setAttribute('role', 'listitem');

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'task-checkbox';
        checkbox.checked = task.completed;
        checkbox.setAttribute('aria-label', `Mark "${task.text}" as ${task.completed ? 'incomplete' : 'complete'}`);
        checkbox.addEventListener('change', () => this.toggleTask(task.id));

        const content = document.createElement('div');
        content.className = 'task-content';

        const textSpan = document.createElement('span');
        textSpan.className = 'task-text';
        textSpan.textContent = task.text;

        const metaSpan = document.createElement('span');
        metaSpan.className = 'task-meta';
        metaSpan.textContent = `Added: ${task.createdAt}`;

        content.appendChild(textSpan);
        content.appendChild(metaSpan);

        const actions = document.createElement('div');
        actions.className = 'task-actions';

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'btn-delete';
        deleteBtn.textContent = '✕';
        deleteBtn.setAttribute('aria-label', `Delete "${task.text}"`);
        deleteBtn.addEventListener('click', () => {
            if (confirm(`Delete "${task.text}"?`)) {
                this.deleteTask(task.id);
            }
        });

        actions.appendChild(deleteBtn);

        li.appendChild(checkbox);
        li.appendChild(content);
        li.appendChild(actions);

        return li;
    }

    /**
     * Update task statistics
     */
    updateStats() {
        const completed = this.tasks.filter((task) => task.completed).length;
        const remaining = this.tasks.length - completed;

        this.totalTasksSpan.textContent = this.tasks.length;
        this.completedCountSpan.textContent = completed;
        this.remainingCountSpan.textContent = remaining;
    }

    /**
     * Save tasks to local storage
     */
    saveTasks() {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.tasks));
    }

    /**
     * Load tasks from local storage
     */
    loadTasks() {
        try {
            const stored = localStorage.getItem(this.STORAGE_KEY);
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('Error loading tasks:', error);
            return [];
        }
    }

    /**
     * Announce messages to screen readers
     */
    announce(message) {
        const announcement = document.createElement('div');
        announcement.setAttribute('role', 'status');
        announcement.setAttribute('aria-live', 'polite');
        announcement.setAttribute('aria-atomic', 'true');
        announcement.className = 'visually-hidden';
        announcement.textContent = message;

        document.body.appendChild(announcement);

        // Remove after announcement
        setTimeout(() => {
            announcement.remove();
        }, 1000);
    }
}

/**
 * Initialize the application when DOM is ready
 */
document.addEventListener('DOMContentLoaded', () => {
    new TaskManager();
});
