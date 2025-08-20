import { Task } from '../types/Task';
import { IntegrationConfig, ExportFormat } from '../types/Integration';

export class IntegrationService {
  // Webhook Integration
  static async sendWebhook(config: any, event: string, data: any) {
    try {
      const response = await fetch(config.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Event-Type': event,
          ...(config.secret && { 'X-Webhook-Secret': config.secret }),
        },
        body: JSON.stringify({
          event,
          timestamp: new Date().toISOString(),
          data,
        }),
      });
      
      return response.ok;
    } catch (error) {
      console.error('Webhook failed:', error);
      return false;
    }
  }

  // REST API Integration
  static async syncWithAPI(config: any, tasks: Task[]) {
    try {
      const response = await fetch(`${config.baseUrl}/tasks/sync`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.apiKey}`,
          ...config.headers,
        },
        body: JSON.stringify({ tasks }),
      });
      
      if (response.ok) {
        return await response.json();
      }
      throw new Error('API sync failed');
    } catch (error) {
      console.error('API sync failed:', error);
      throw error;
    }
  }

  // Export Functions
  static exportToJSON(tasks: Task[], options: ExportFormat) {
    const filteredTasks = this.filterTasksByOptions(tasks, options);
    const data = {
      exportDate: new Date().toISOString(),
      tasks: filteredTasks,
      metadata: {
        totalTasks: filteredTasks.length,
        format: options.format,
      },
    };
    
    return JSON.stringify(data, null, 2);
  }

  static exportToCSV(tasks: Task[], options: ExportFormat) {
    const filteredTasks = this.filterTasksByOptions(tasks, options);
    const headers = ['ID', 'Title', 'Description', 'Status', 'Priority', 'Start Date', 'End Date', 'Assignee', 'Tags'];
    
    const csvContent = [
      headers.join(','),
      ...filteredTasks.map(task => [
        task.id,
        `"${task.title}"`,
        `"${task.description || ''}"`,
        task.status,
        task.priority,
        task.startDate.toISOString(),
        task.endDate.toISOString(),
        `"${task.assignee || ''}"`,
        `"${task.tags?.join(';') || ''}"`,
      ].join(','))
    ].join('\n');
    
    return csvContent;
  }

  static exportToICAL(tasks: Task[], options: ExportFormat) {
    const filteredTasks = this.filterTasksByOptions(tasks, options);
    
    const icalContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Task Scheduler//EN',
      'CALSCALE:GREGORIAN',
      ...filteredTasks.flatMap(task => [
        'BEGIN:VEVENT',
        `UID:${task.id}@taskscheduler.com`,
        `DTSTART:${this.formatICALDate(task.startDate)}`,
        `DTEND:${this.formatICALDate(task.endDate)}`,
        `SUMMARY:${task.title}`,
        `DESCRIPTION:${task.description || ''}`,
        `STATUS:${task.status.toUpperCase()}`,
        `PRIORITY:${this.mapPriorityToICAL(task.priority)}`,
        'END:VEVENT',
      ]),
      'END:VCALENDAR',
    ].join('\r\n');
    
    return icalContent;
  }

  // Slack Integration
  static async sendToSlack(webhookUrl: string, task: Task, action: string) {
    const message = {
      text: `Task ${action}: ${task.title}`,
      attachments: [
        {
          color: this.getSlackColor(task.priority),
          fields: [
            { title: 'Status', value: task.status, short: true },
            { title: 'Priority', value: task.priority, short: true },
            { title: 'Assignee', value: task.assignee || 'Unassigned', short: true },
            { title: 'Due Date', value: task.endDate.toLocaleDateString(), short: true },
          ],
        },
      ],
    };

    return fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(message),
    });
  }

  // Microsoft Teams Integration
  static async sendToTeams(webhookUrl: string, task: Task, action: string) {
    const message = {
      '@type': 'MessageCard',
      '@context': 'http://schema.org/extensions',
      themeColor: this.getTeamsColor(task.priority),
      summary: `Task ${action}`,
      sections: [
        {
          activityTitle: `Task ${action}: ${task.title}`,
          activitySubtitle: task.description,
          facts: [
            { name: 'Status', value: task.status },
            { name: 'Priority', value: task.priority },
            { name: 'Assignee', value: task.assignee || 'Unassigned' },
            { name: 'Due Date', value: task.endDate.toLocaleDateString() },
          ],
        },
      ],
    };

    return fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(message),
    });
  }

  // Google Calendar Integration (requires OAuth)
  static async syncToGoogleCalendar(accessToken: string, tasks: Task[]) {
    const calendarId = 'primary';
    const events = tasks.map(task => ({
      summary: task.title,
      description: task.description,
      start: { dateTime: task.startDate.toISOString() },
      end: { dateTime: task.endDate.toISOString() },
      colorId: this.mapPriorityToGoogleColor(task.priority),
    }));

    const promises = events.map(event =>
      fetch(`https://www.googleapis.com/calendar/v3/calendars/${calendarId}/events`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(event),
      })
    );

    return Promise.all(promises);
  }

  // Helper methods
  private static filterTasksByOptions(tasks: Task[], options: ExportFormat) {
    let filtered = tasks;
    
    if (!options.includeCompleted) {
      filtered = filtered.filter(task => task.status !== 'done');
    }
    
    if (options.dateRange) {
      filtered = filtered.filter(task => 
        task.startDate >= options.dateRange!.start && 
        task.endDate <= options.dateRange!.end
      );
    }
    
    return filtered;
  }

  private static formatICALDate(date: Date): string {
    return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  }

  private static mapPriorityToICAL(priority: string): string {
    const mapping = { urgent: '1', high: '3', medium: '5', low: '7' };
    return mapping[priority as keyof typeof mapping] || '5';
  }

  private static getSlackColor(priority: string): string {
    const colors = { urgent: 'danger', high: 'warning', medium: 'good', low: '#36a64f' };
    return colors[priority as keyof typeof colors] || 'good';
  }

  private static getTeamsColor(priority: string): string {
    const colors = { urgent: 'FF0000', high: 'FFA500', medium: '0078D4', low: '00AA00' };
    return colors[priority as keyof typeof colors] || '0078D4';
  }

  private static mapPriorityToGoogleColor(priority: string): string {
    const colors = { urgent: '11', high: '6', medium: '1', low: '2' };
    return colors[priority as keyof typeof colors] || '1';
  }
}