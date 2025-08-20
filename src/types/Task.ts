export interface Task {
  id: string;
  title: string;
  description?: string;
  status: 'todo' | 'in-progress' | 'done';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  startDate: Date;
  endDate: Date;
  assignee?: string;
  tags?: string[];
  color?: string;
  // Optional predecessor / successor relationships (list of task ids)
  predecessors?: string[];
  successors?: string[];
  
}

export type ViewType = 'list' | 'board' | 'table' | 'calendar' | 'gantt';