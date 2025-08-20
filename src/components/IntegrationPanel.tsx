import React, { useState } from 'react';
import { X, Webhook, Download, Share2, Settings, ExternalLink } from 'lucide-react';
import { IntegrationService } from '../services/IntegrationService';
import { useTask } from '../contexts/TaskContext';
import { ExportFormat } from '../types/Integration';

interface IntegrationPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const IntegrationPanel: React.FC<IntegrationPanelProps> = ({ isOpen, onClose }) => {
  const { tasks } = useTask();
  const [activeTab, setActiveTab] = useState<'export' | 'webhooks' | 'apis'>('export');
  const [webhookUrl, setWebhookUrl] = useState('');
  const [apiConfig, setApiConfig] = useState({ baseUrl: '', apiKey: '' });
  const [exportFormat, setExportFormat] = useState<ExportFormat>({
    format: 'json',
    includeCompleted: true,
  });

  if (!isOpen) return null;

  const handleExport = () => {
    let content = '';
    let filename = '';
    let mimeType = '';

    switch (exportFormat.format) {
      case 'json':
        content = IntegrationService.exportToJSON(tasks, exportFormat);
        filename = 'tasks.json';
        mimeType = 'application/json';
        break;
      case 'csv':
        content = IntegrationService.exportToCSV(tasks, exportFormat);
        filename = 'tasks.csv';
        mimeType = 'text/csv';
        break;
      case 'ical':
        content = IntegrationService.exportToICAL(tasks, exportFormat);
        filename = 'tasks.ics';
        mimeType = 'text/calendar';
        break;
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleWebhookTest = async () => {
    if (!webhookUrl) return;
    
    const success = await IntegrationService.sendWebhook(
      { url: webhookUrl },
      'test',
      { message: 'Test webhook from Task Scheduler' }
    );
    
    alert(success ? 'Webhook test successful!' : 'Webhook test failed!');
  };

  const tabs = [
    { id: 'export', label: 'Export & Import', icon: Download },
    { id: 'webhooks', label: 'Webhooks', icon: Webhook },
    { id: 'apis', label: 'API Integration', icon: Share2 },
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full m-4 max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Integrations</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex">
          {/* Sidebar */}
          <div className="w-64 bg-gray-50 border-r border-gray-200">
            <nav className="p-4 space-y-2">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors ${
                      activeTab === tab.id
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Content */}
          <div className="flex-1 p-6 overflow-y-auto">
            {activeTab === 'export' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Export Tasks</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Export Format
                      </label>
                      <select
                        value={exportFormat.format}
                        onChange={(e) => setExportFormat({ ...exportFormat, format: e.target.value as any })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="json">JSON</option>
                        <option value="csv">CSV</option>
                        <option value="ical">iCalendar (.ics)</option>
                      </select>
                    </div>

                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="includeCompleted"
                        checked={exportFormat.includeCompleted}
                        onChange={(e) => setExportFormat({ ...exportFormat, includeCompleted: e.target.checked })}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor="includeCompleted" className="ml-2 text-sm text-gray-700">
                        Include completed tasks
                      </label>
                    </div>

                    <button
                      onClick={handleExport}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Export Tasks
                    </button>
                  </div>
                </div>

                <div className="border-t pt-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Integrations</h3>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 border border-gray-200 rounded-lg">
                      <h4 className="font-medium text-gray-900 mb-2">Google Calendar</h4>
                      <p className="text-sm text-gray-600 mb-3">Sync tasks to your Google Calendar</p>
                      <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                        Connect <ExternalLink className="w-4 h-4 inline ml-1" />
                      </button>
                    </div>

                    <div className="p-4 border border-gray-200 rounded-lg">
                      <h4 className="font-medium text-gray-900 mb-2">Outlook Calendar</h4>
                      <p className="text-sm text-gray-600 mb-3">Sync tasks to Outlook Calendar</p>
                      <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                        Connect <ExternalLink className="w-4 h-4 inline ml-1" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'webhooks' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Webhook Configuration</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Webhook URL
                      </label>
                      <input
                        type="url"
                        value={webhookUrl}
                        onChange={(e) => setWebhookUrl(e.target.value)}
                        placeholder="https://your-app.com/webhook"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div className="flex space-x-3">
                      <button
                        onClick={handleWebhookTest}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Test Webhook
                      </button>
                      <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                        Save Configuration
                      </button>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Popular Webhook Integrations</h3>
                  
                  <div className="space-y-3">
                    <div className="p-4 border border-gray-200 rounded-lg">
                      <h4 className="font-medium text-gray-900 mb-2">Slack</h4>
                      <p className="text-sm text-gray-600 mb-3">Send task updates to Slack channels</p>
                      <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                        https://hooks.slack.com/services/YOUR/SLACK/WEBHOOK
                      </code>
                    </div>

                    <div className="p-4 border border-gray-200 rounded-lg">
                      <h4 className="font-medium text-gray-900 mb-2">Microsoft Teams</h4>
                      <p className="text-sm text-gray-600 mb-3">Send notifications to Teams channels</p>
                      <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                        https://outlook.office.com/webhook/YOUR/TEAMS/WEBHOOK
                      </code>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'apis' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">REST API Integration</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        API Base URL
                      </label>
                      <input
                        type="url"
                        value={apiConfig.baseUrl}
                        onChange={(e) => setApiConfig({ ...apiConfig, baseUrl: e.target.value })}
                        placeholder="https://api.your-app.com/v1"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        API Key
                      </label>
                      <input
                        type="password"
                        value={apiConfig.apiKey}
                        onChange={(e) => setApiConfig({ ...apiConfig, apiKey: e.target.value })}
                        placeholder="Your API key"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                      Test Connection
                    </button>
                  </div>
                </div>

                <div className="border-t pt-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">API Documentation</h3>
                  
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-medium text-gray-900 mb-2">Available Endpoints</h4>
                    <div className="space-y-2 text-sm">
                      <div><code className="bg-white px-2 py-1 rounded">GET /api/tasks</code> - Fetch all tasks</div>
                      <div><code className="bg-white px-2 py-1 rounded">POST /api/tasks</code> - Create new task</div>
                      <div><code className="bg-white px-2 py-1 rounded">PUT /api/tasks/:id</code> - Update task</div>
                      <div><code className="bg-white px-2 py-1 rounded">DELETE /api/tasks/:id</code> - Delete task</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default IntegrationPanel;