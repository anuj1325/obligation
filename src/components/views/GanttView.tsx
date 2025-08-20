import React, { useState } from 'react';
import { useTask } from '../../contexts/TaskContext';
import { Task } from '../../types/Task';
import TaskModal from '../TaskModal';

interface GanttViewProps {
  tasks: Task[];
}

const GanttView: React.FC<GanttViewProps> = ({ tasks }) => {
  const { updateTask } = useTask();
  const [selectedTask, setSelectedTask] = useState<Task | undefined>(undefined);
  const [showModal, setShowModal] = useState(false);


  // Calculate the date range for the Gantt chart
  const getDatesRange = () => {
    if (tasks.length === 0) return { startDate: new Date(), endDate: new Date() };
    
    const dates = tasks.flatMap(task => [task.startDate, task.endDate]);
    const minDate = new Date(Math.min(...dates.map(d => d.getTime())));
    const maxDate = new Date(Math.max(...dates.map(d => d.getTime())));
    
    // Extend the range slightly
    minDate.setDate(minDate.getDate() - 7);
    maxDate.setDate(maxDate.getDate() + 7);
    
    return { startDate: minDate, endDate: maxDate };
  };

  const { startDate, endDate } = getDatesRange();
  const totalDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));

  const generateDateHeaders = () => {
    const headers = [];
    const current = new Date(startDate);
    
    for (let i = 0; i < totalDays; i++) {
      headers.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    
    return headers;
  };

  const getTaskPosition = (task: Task) => {
    const taskStart = Math.max(0, Math.floor((task.startDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)));
    const taskEnd = Math.min(totalDays, Math.ceil((task.endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)));
    const duration = taskEnd - taskStart;
    
    return {
      left: `${(taskStart / totalDays) * 100}%`,
      width: `${(duration / totalDays) * 100}%`,
    };
  };

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
    setShowModal(true);
  };

  const handleModalSubmit = (taskData: Omit<Task, 'id'>) => {
    if (selectedTask) {
      updateTask(selectedTask.id, taskData);
    }
  };

  const dateHeaders = generateDateHeaders();

  // visual layout constants
  const dayWidth = 40; // px per day (matches minWidth used in headers)
  const containerWidthPx = Math.max(800, totalDays * dayWidth);
  const rowHeight = 64; // px per task row

  const formatTaskDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }).format(date);
  };

  return (
    <div className="bg-white">
      <div className="p-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Gantt Chart</h2>
          <p className="text-gray-600 mt-1">Timeline view of all tasks</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <div className="min-w-full">
              {/* Header */}
              <div className="flex border-b border-gray-200">
                <div className="w-80 px-6 py-3 bg-gray-50 text-sm font-medium text-gray-700 border-r border-gray-200 flex-shrink-0">
                  Task
                </div>
                <div className="w-48 px-6 py-3 bg-gray-50 text-sm font-medium text-gray-700 border-r border-gray-200 flex items-center flex-shrink-0">
                  Assignee(s)
                </div>
                <div className="flex-1 bg-gray-50">
                  <div className="border-b border-gray-200">
                    <div className="flex" style={{ minWidth: `${containerWidthPx}px` }}>
                      {dateHeaders.map((date, index) => {
                        const month = new Intl.DateTimeFormat('en-US', { month: 'short' }).format(date);
                        const prevMonth = index > 0 ? new Intl.DateTimeFormat('en-US', { month: 'short' }).format(dateHeaders[index - 1]) : null;
                        // Only show month label when month changes or at the start
                        return prevMonth !== month || index === 0 ? (
                          <div
                            key={`month-${index}`}
                            className="flex-1 px-2 py-2 text-xs font-medium text-gray-600"
                            style={{ minWidth: '40px' }}
                          >
                            {month}
                          </div>
                        ) : (
                          <div
                            key={`month-${index}`}
                            className="flex-1"
                            style={{ minWidth: '40px' }}
                          />
                        );
                      })}
                    </div>
                  </div>
                  <div className="flex relative" style={{ minWidth: `${containerWidthPx}px` }}>
                    {/* connectors SVG (behind bars) */}
                    <svg
                      className="absolute left-0 top-0 pointer-events-none"
                      width={containerWidthPx}
                      height={Math.max(0, tasks.length * rowHeight)}
                      style={{ zIndex: 10 }}
                    >
                      <defs>
                        <marker 
                          id="arrowhead" 
                          viewBox="0 0 10 10" 
                          refX="9" 
                          refY="5"
                          markerWidth="6" 
                          markerHeight="6" 
                          orient="auto"
                        >
                          <path d="M 0 0 L 10 5 L 0 10 z" fill="#94A3B8" />
                        </marker>
                      </defs>
                      {tasks.map((task, ti) => {
                        if (!task.successors?.length) return null;

                        // Predecessor bar position
                        const predStartIndex = Math.max(0, Math.floor((task.startDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)));
                        const predEndIndex = Math.min(totalDays, Math.ceil((task.endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)));
                        const predLeftPx = (predStartIndex / totalDays) * containerWidthPx;
                        const predWidthPx = ((predEndIndex - predStartIndex) / totalDays) * containerWidthPx;
                        const y1 = ti * rowHeight + rowHeight / 2;
                        const x1 = predLeftPx + predWidthPx; // end of predecessor bar

                        return task.successors.map(succId => {
                          const succIdx = tasks.findIndex(t => t.id === succId);
                          if (succIdx === -1) return null;
                          const succTask = tasks[succIdx];
                          const succStartIndex = Math.max(0, Math.floor((succTask.startDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)));
                          const succLeftPx = (succStartIndex / totalDays) * containerWidthPx;
                          const y2 = succIdx * rowHeight + rowHeight / 2;
                          const x2 = succLeftPx; // start of successor bar

                          // Draw a straight dashed line from end of predecessor bar to start of successor bar
                          const path = `M ${x1} ${y1} L ${x2} ${y2}`;

                          return (
                            <g key={`${task.id}-to-${succId}`}>
                              <path
                                d={path}
                                fill="none"
                                stroke="#94A3B8"
                                strokeWidth="1"
                                strokeDasharray="4 4"
                                markerEnd="url(#arrowhead)"
                                className="transition-all duration-200"
                              />
                            </g>
                          );
                        });
                      })}
                    </svg>
                    {dateHeaders.map((date, index) => (
                      <div
                        key={index}
                        className="flex-1 px-2 py-3 text-xs text-center text-gray-600 border-r border-gray-200"
                        style={{ minWidth: '40px' }}
                      >
                        <div>{date.getDate()}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Tasks */}
              <div className="divide-y divide-gray-200">
                {tasks.map((task) => (
                  <div key={task.id} className="flex hover:bg-gray-50">
                    <div className="w-80 px-6 py-4 border-r border-gray-200 flex-shrink-0">
                      <div className="flex items-center space-x-3">
                        <div
                          className="w-3 h-3 rounded-full flex-shrink-0"
                          style={{ backgroundColor: task.color }}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium text-gray-900 truncate">
                            {task.title}
                          </div>
                          <div className="text-xs text-gray-500">
                            {formatTaskDate(task.startDate)} - {formatTaskDate(task.endDate)}
                          </div>
                          
                        </div>
                      </div>
                    </div>
                    <div className="w-48 px-6 py-4 border-r border-gray-200 flex items-center flex-shrink-0">
                      {task.assignee ? (
                        <div className="flex items-center space-x-3 w-full">
                          <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                            <span className="text-xs font-medium text-white">
                              {task.assignee.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <span className="text-sm text-gray-700 truncate">{task.assignee}</span>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-3 w-full">
                          <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center">
                            <span className="text-xs font-medium text-gray-500">?</span>
                          </div>
                          <span className="text-sm text-gray-400 truncate">Unassigned</span>
                        </div>
                      )}
                    </div>
                    <div 
                      className="flex-1 relative py-4"
                      style={{ minWidth: `${Math.max(800, totalDays * 40)}px` }}
                    >
                      <div
                        className="absolute top-1/2 transform -translate-y-1/2 h-6 rounded cursor-pointer hover:opacity-80 transition-opacity flex items-center justify-center"
                        style={{
                          backgroundColor: task.color,
                          ...getTaskPosition(task),
                        }}
                        onClick={() => handleTaskClick(task)}
                      >
                        <span className="text-white text-xs font-medium px-2 truncate">
                          {task.title}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <TaskModal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setSelectedTask(undefined);
        }}
        onSubmit={handleModalSubmit}
        task={selectedTask}
      />
    </div>
  );
};

export default GanttView;