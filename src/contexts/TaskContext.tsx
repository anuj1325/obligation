import React, { createContext, useContext, useState, ReactNode } from 'react';
import { useEffect } from 'react';
import { Task } from '../types/Task';
import { v4 as uuidv4 } from 'uuid';

interface TaskContextType {
  tasks: Task[];
  addTask: (task: Omit<Task, 'id'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  moveTask: (taskId: string, newStatus: Task['status']) => void;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

const sampleTasks: Task[] = [
  {
    id: '1',
    title: 'Submit Programme for Works',
    description: 'Prepare and submit the programme for upcoming works',
    status: 'todo',
    priority: 'high',
    startDate: new Date(2025, 7, 4), // August 4, 2025
    endDate: new Date(2025, 7, 6),
    assignee: 'Contractor',
    tags: ['planning', 'submission'],
    color: '#3B82F6'
  },
  {
    id: '2',
    title: 'Submit Quality Assurance Plan',
    description: 'Create and submit comprehensive QA plan',
    status: 'todo',
    priority: 'medium',
    startDate: new Date(2025, 7, 5),
    endDate: new Date(2025, 7, 8),
    assignee: 'Authority',
    tags: ['quality', 'planning'],
    color: '#10B981'
  },
  {
    id: '3',
    title: 'Joint site inspection & memorandum',
    description: 'Conduct site inspection with stakeholders',
    status: 'in-progress',
    priority: 'urgent',
    startDate: new Date(2025, 7, 6),
    endDate: new Date(2025, 7, 10),
    assignee: 'Contractor',
    tags: ['inspection', 'site'],
    color: '#F59E0B'
  },
  {
    id: '4',
    title: 'Design Review Meeting',
    description: 'Review architectural designs with the team',
    status: 'done',
    priority: 'medium',
    startDate: new Date(2025, 7, 1),
    endDate: new Date(2025, 7, 2),
    assignee: 'Authority',
    tags: ['design', 'review'],
    color: '#EF4444'
  },
  {
    id: '5',
    title: 'Budget Analysis Report',
    description: 'Analyze project budget and create detailed report',
    status: 'todo',
    priority: 'high',
    startDate: new Date(2025, 7, 12),
    endDate: new Date(2025, 7, 15),
    assignee: 'Contractor',
    tags: ['budget', 'analysis'],
    color: '#8B5CF6'
  }
];

  // For demonstration link tasks in a simple chain: 1 -> 2 -> 3 -> 4 -> 5
  // Add predecessors/successors to sampleTasks
  // Set up the task chain correctly (1 -> 2 -> 3 -> 4 -> 5)
  sampleTasks[0].successors = ['2']; // Task 1 points to 2
  sampleTasks[1].predecessors = ['1'];
  sampleTasks[1].successors = ['3']; // Task 2 points to 3
  sampleTasks[2].predecessors = ['2'];
  sampleTasks[2].successors = ['4']; // Task 3 points to 4
  sampleTasks[3].predecessors = ['3'];
  sampleTasks[3].successors = ['5']; // Task 4 points to 5
  sampleTasks[4].predecessors = ['4'];

export const TaskProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [tasks, setTasks] = useState<Task[]>([]);

  // Load tasks from localStorage on component mount
  useEffect(() => {
    const savedTasks = localStorage.getItem('scheduler-tasks');
    if (savedTasks) {
      try {
        const parsedTasks = JSON.parse(savedTasks).map((task: any) => ({
          ...task,
          startDate: new Date(task.startDate),
          endDate: new Date(task.endDate),
        }));
        setTasks(parsedTasks);
      } catch (error) {
        console.error('Error loading tasks from localStorage:', error);
        setTasks(sampleTasks);
      }
    } else {
      // If no saved tasks, use sample tasks
      setTasks(sampleTasks);
    }
  }, []);

  // Save tasks to localStorage whenever tasks change
  useEffect(() => {
    if (tasks.length > 0) {
      localStorage.setItem('scheduler-tasks', JSON.stringify(tasks));
    }
  }, [tasks]);

  const addTask = (taskData: Omit<Task, 'id'>) => {
    const newTask: Task = {
      ...taskData,
      id: uuidv4(),
    };
    setTasks(prev => [...prev, newTask]);
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(task => 
      task.id === id ? { ...task, ...updates } : task
    ));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(task => task.id !== id));
  };

  const moveTask = (taskId: string, newStatus: Task['status']) => {
    updateTask(taskId, { status: newStatus });
  };

  return (
    <TaskContext.Provider value={{ tasks, addTask, updateTask, deleteTask, moveTask }}>
      {children}
    </TaskContext.Provider>
  );
};

export const useTask = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTask must be used within a TaskProvider');
  }
  return context;
};