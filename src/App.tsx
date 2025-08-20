import React, { useState } from 'react';
import { TaskProvider } from './contexts/TaskContext';
import { ViewType } from './types/Task';
import Header, { AssigneeFilterType } from './components/Header';
import CalendarView from './components/views/CalendarView';
import ListView from './components/views/ListView';
import BoardView from './components/views/BoardView';
import TableView from './components/views/TableView';
import GanttView from './components/views/GanttView';
import TaskModal from './components/TaskModal';
import IntegrationPanel from './components/IntegrationPanel';
import { useTask } from './contexts/TaskContext';

const AppContent: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewType>('calendar');
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showIntegrations, setShowIntegrations] = useState(false);
  const [assigneeFilter, setAssigneeFilter] = useState<AssigneeFilterType>('both');
  const { addTask, tasks } = useTask();

  const handleAddTask = () => {
    setShowTaskModal(true);
  };

  const handleTaskModalSubmit = (taskData: any) => {
    addTask(taskData);
  };

  // Filter tasks by assignee
  const filteredTasks = tasks.filter(task => {
    if (assigneeFilter === 'both') return true;
    if (!task.assignee) return false;
    return task.assignee.toLowerCase() === assigneeFilter;
  });

  const renderView = () => {
    switch (currentView) {
      case 'calendar':
        return <CalendarView tasks={filteredTasks} />;
      case 'list':
        return <ListView tasks={filteredTasks} />;
      case 'board':
        return <BoardView tasks={filteredTasks} />;
      case 'table':
        return <TableView tasks={filteredTasks} />;
      case 'gantt':
        return <GanttView tasks={filteredTasks} />;
      default:
        return <CalendarView tasks={filteredTasks} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        currentView={currentView}
        onViewChange={setCurrentView}
        onAddTask={handleAddTask}
        onOpenIntegrations={() => setShowIntegrations(true)}
        assigneeFilter={assigneeFilter}
        onAssigneeFilterChange={setAssigneeFilter}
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

function App() {
  return (
    <TaskProvider>
      <AppContent />
    </TaskProvider>
  );
}

export default App;