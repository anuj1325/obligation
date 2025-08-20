# Scheduler App Integration Guide

## 🚀 Integration Options

### Option 1: Component Integration (Recommended)
Add the scheduler as a component within your existing React app.

#### Step 1: Copy Required Files
Copy these files to your existing project:

**Core Files:**
```
src/types/Task.ts
src/contexts/TaskContext.tsx
src/services/IntegrationService.ts
```

**Components:**
```
src/components/Header.tsx
src/components/TaskModal.tsx
src/components/TaskCard.tsx
src/components/DroppableColumn.tsx
src/components/IntegrationPanel.tsx
src/components/views/
  ├── CalendarView.tsx
  ├── ListView.tsx
  ├── BoardView.tsx
  ├── TableView.tsx
  └── GanttView.tsx
```

#### Step 2: Install Dependencies
```bash
npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
npm install react-big-calendar moment
npm install lucide-react uuid
npm install @types/uuid --save-dev
```

#### Step 3: Add CSS for Calendar
Add to your main CSS file:
```css
@import 'react-big-calendar/lib/css/react-big-calendar.css';
```

#### Step 4: Use in Your App
```jsx
import { TaskProvider } from './contexts/TaskContext';
import SchedulerApp from './components/SchedulerApp';

function YourApp() {
  return (
    <div>
      {/* Your existing components */}
      
      <TaskProvider>
        <SchedulerApp />
      </TaskProvider>
    </div>
  );
}
```

#### Step 5: Create Wrapper Component
```jsx
// src/components/SchedulerApp.tsx
import React, { useState } from 'react';
import { ViewType } from '../types/Task';
import Header from './Header';
import CalendarView from './views/CalendarView';
import ListView from './views/ListView';
import BoardView from './views/BoardView';
import TableView from './views/TableView';
import GanttView from './views/GanttView';
import TaskModal from './TaskModal';
import IntegrationPanel from './IntegrationPanel';
import { useTask } from '../contexts/TaskContext';

const SchedulerApp: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewType>('calendar');
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showIntegrations, setShowIntegrations] = useState(false);
  const { addTask } = useTask();

  const handleAddTask = () => {
    setShowTaskModal(true);
  };

  const handleTaskModalSubmit = (taskData: any) => {
    addTask(taskData);
  };

  const renderView = () => {
    switch (currentView) {
      case 'calendar': return <CalendarView />;
      case 'list': return <ListView />;
      case 'board': return <BoardView />;
      case 'table': return <TableView />;
      case 'gantt': return <GanttView />;
      default: return <CalendarView />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        currentView={currentView}
        onViewChange={setCurrentView}
        onAddTask={handleAddTask}
        onOpenIntegrations={() => setShowIntegrations(true)}
      />
      <main className="flex-1">
        {renderView()}
      </main>
      
      <TaskModal
        isOpen={showTaskModal}
        onClose={() => setShowTaskModal(false)}
        onSubmit={handleTaskModalSubmit}
      />
      
      <IntegrationPanel
        isOpen={showIntegrations}
        onClose={() => setShowIntegrations(false)}
      />
    </div>
  );
};

export default SchedulerApp;
```

---

### Option 2: Route-Based Integration
Add scheduler as a separate route in your existing routing system.

#### Step 1: Install React Router (if not already installed)
```bash
npm install react-router-dom
```

#### Step 2: Add Route
```jsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import SchedulerApp from './components/SchedulerApp';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Your existing routes */}
        <Route path="/scheduler" element={
          <TaskProvider>
            <SchedulerApp />
          </TaskProvider>
        } />
      </Routes>
    </BrowserRouter>
  );
}
```

---

### Option 3: Micro-Frontend Integration
Deploy scheduler as a separate micro-frontend.

#### Step 1: Build Standalone Version
```bash
npm run build
```

#### Step 2: Deploy to CDN/Server
Upload build files to your hosting service.

#### Step 3: Embed in Your App
```html
<iframe 
  src="https://your-scheduler-app.com" 
  width="100%" 
  height="800px"
  frameborder="0">
</iframe>
```

---

### Option 4: Modal/Popup Integration
Open scheduler in a modal within your existing app.

#### Step 1: Create Modal Component
```jsx
import React, { useState } from 'react';
import { TaskProvider } from './contexts/TaskContext';
import SchedulerApp from './components/SchedulerApp';

const SchedulerModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50">
      <div className="bg-white rounded-lg m-4 h-[calc(100vh-2rem)] overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-semibold">Task Scheduler</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            ✕
          </button>
        </div>
        <div className="h-[calc(100%-4rem)] overflow-auto">
          <TaskProvider>
            <SchedulerApp />
          </TaskProvider>
        </div>
      </div>
    </div>
  );
};
```

---

## 🔧 **Configuration Options**

### Custom Styling
Override default styles by adding CSS:
```css
/* Custom scheduler styles */
.scheduler-container {
  --primary-color: #your-brand-color;
  --secondary-color: #your-secondary-color;
}
```

### Data Integration
Connect to your existing data source:
```jsx
// Custom data provider
const CustomTaskProvider = ({ children }) => {
  const [tasks, setTasks] = useState([]);

  // Load tasks from your API
  useEffect(() => {
    fetchTasksFromYourAPI().then(setTasks);
  }, []);

  // Your custom task management logic
  const addTask = async (task) => {
    const newTask = await createTaskInYourAPI(task);
    setTasks(prev => [...prev, newTask]);
  };

  return (
    <TaskContext.Provider value={{ tasks, addTask, updateTask, deleteTask }}>
      {children}
    </TaskContext.Provider>
  );
};
```

### API Integration
Connect to your existing backend:
```jsx
// services/TaskService.js
export class TaskService {
  static async fetchTasks() {
    const response = await fetch('/api/tasks');
    return response.json();
  }

  static async createTask(task) {
    const response = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(task)
    });
    return response.json();
  }

  static async updateTask(id, updates) {
    const response = await fetch(`/api/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
    return response.json();
  }
}
```

---

## 🎨 **Customization**

### Theme Integration
Match your existing design system:
```jsx
// Create custom theme
const customTheme = {
  colors: {
    primary: '#your-primary-color',
    secondary: '#your-secondary-color',
    background: '#your-background-color',
  },
  fonts: {
    primary: 'your-font-family',
  }
};

// Apply theme
<ThemeProvider theme={customTheme}>
  <SchedulerApp />
</ThemeProvider>
```

### Feature Customization
Enable/disable features based on your needs:
```jsx
const SchedulerApp = ({ 
  enableIntegrations = true,
  enableExport = true,
  availableViews = ['calendar', 'list', 'board'],
  defaultView = 'calendar'
}) => {
  // Custom implementation
};
```

---

## 📱 **Mobile Responsiveness**
The scheduler is fully responsive and works on:
- Desktop (1200px+)
- Tablet (768px - 1199px)
- Mobile (320px - 767px)

---

## 🔒 **Security Considerations**
- Sanitize all user inputs
- Implement proper authentication
- Use HTTPS for API calls
- Validate data on both client and server
- Implement rate limiting for API endpoints

---

## 🚀 **Performance Optimization**
- Lazy load views that aren't immediately needed
- Implement virtual scrolling for large task lists
- Use React.memo for expensive components
- Optimize re-renders with proper dependency arrays

---

## 📞 **Support**
If you need help with integration:
1. Check the component props and interfaces
2. Review the sample implementations above
3. Test with sample data first
4. Gradually integrate with your existing data

Choose the integration method that best fits your project architecture!