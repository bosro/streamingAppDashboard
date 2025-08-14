'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Loading } from '@/components/ui/loading';
import { Switch } from '@/components/ui/switch';
import { toast } from 'react-hot-toast';
import { Save, RefreshCw, AlertTriangle, Globe, Mail, Shield, Database } from 'lucide-react';

interface Setting {
  key: string;
  value: any;
  description: string;
  category: string;
  type: 'string' | 'number' | 'boolean' | 'json';
}

const settingsCategories = [
  { id: 'app', name: 'Application', icon: Globe },
  { id: 'email', name: 'Email', icon: Mail },
  { id: 'security', name: 'Security', icon: Shield },
  { id: 'database', name: 'Database', icon: Database },
];

export default function SettingsPage() {
  const [activeCategory, setActiveCategory] = useState('app');
  const [settings, setSettings] = useState<Record<string, any>>({});
  const [hasChanges, setHasChanges] = useState(false);
  const queryClient = useQueryClient();

  // Mock settings data
  const mockSettings: Setting[] = [
    {
      key: 'app_name',
      value: 'MyStreamingApp',
      description: 'Application name displayed to users',
      category: 'app',
      type: 'string',
    },
    {
      key: 'maintenance_mode',
      value: false,
      description: 'Enable maintenance mode to prevent user access',
      category: 'app',
      type: 'boolean',
    },
    {
      key: 'max_downloads_standard',
      value: 10,
      description: 'Maximum downloads per month for standard users',
      category: 'app',
      type: 'number',
    },
    {
      key: 'max_downloads_premium',
      value: -1,
      description: 'Maximum downloads per month for premium users (-1 for unlimited)',
      category: 'app',
      type: 'number',
    },
    {
      key: 'smtp_host',
      value: 'smtp.gmail.com',
      description: 'SMTP server hostname',
      category: 'email',
      type: 'string',
    },
    {
      key: 'smtp_port',
      value: 587,
      description: 'SMTP server port',
      category: 'email',
      type: 'number',
    },
    {
      key: 'email_verification_required',
      value: true,
      description: 'Require email verification for new accounts',
      category: 'email',
      type: 'boolean',
    },
    {
      key: 'password_min_length',
      value: 8,
      description: 'Minimum password length',
      category: 'security',
      type: 'number',
    },
    {
      key: 'session_timeout',
      value: 24,
      description: 'Session timeout in hours',
      category: 'security',
      type: 'number',
    },
    {
      key: 'two_factor_required',
      value: false,
      description: 'Require two-factor authentication for admin accounts',
      category: 'security',
      type: 'boolean',
    },
    {
      key: 'backup_frequency',
      value: 'daily',
      description: 'Database backup frequency',
      category: 'database',
      type: 'string',
    },
    {
      key: 'auto_cleanup_enabled',
      value: true,
      description: 'Automatically clean up old logs and temporary files',
      category: 'database',
      type: 'boolean',
    },
  ];

  const updateSettingsMutation = useMutation({
    mutationFn: async (updatedSettings: Record<string, any>) => {
      // Mock API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      return { success: true };
    },
    onSuccess: () => {
      toast.success('Settings updated successfully');
      setHasChanges(false);
      queryClient.invalidateQueries({ queryKey: ['settings'] });
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update settings');
    },
  });

  const handleSettingChange = (key: string, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  const handleSave = () => {
    updateSettingsMutation.mutate(settings);
  };

  const handleReset = () => {
    setSettings({});
    setHasChanges(false);
  };

  const renderSettingInput = (setting: Setting) => {
    const currentValue = settings[setting.key] ?? setting.value;

    switch (setting.type) {
      case 'boolean':
        return (
          <Switch
            checked={currentValue}
            onCheckedChange={(checked: any) => handleSettingChange(setting.key, checked)}
          />
        );
      
      case 'number':
        return (
          <Input
            type="number"
            value={currentValue}
            onChange={(e) => handleSettingChange(setting.key, parseInt(e.target.value))}
            className="w-32"
          />
        );
      
      default:
        return (
          <Input
            value={currentValue}
            onChange={(e) => handleSettingChange(setting.key, e.target.value)}
            className="max-w-md"
          />
        );
    }
  };

  const categorySettings = mockSettings.filter(setting => setting.category === activeCategory);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-metallic-white">Settings</h1>
          <p className="text-metallic-silver">Configure your application settings</p>
        </div>

        {hasChanges && (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={handleReset}
              disabled={updateSettingsMutation.isPending}
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Reset
            </Button>
            <Button
              onClick={handleSave}
              loading={updateSettingsMutation.isPending}
              loadingText="Saving..."
            >
              <Save className="mr-2 h-4 w-4" />
              Save Changes
            </Button>
          </div>
        )}
      </div>

      {/* Warning Banner */}
      {hasChanges && (
        <Card className="border-status-warning bg-status-warning/10">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 text-status-warning" />
              <div>
                <p className="font-medium text-status-warning">Unsaved Changes</p>
                <p className="text-sm text-metallic-silver">
                  You have unsaved changes. Don't forget to save before leaving this page.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Category Navigation */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Categories</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <nav className="space-y-1">
              {settingsCategories.map((category) => {
                const Icon = category.icon;
                const isActive = activeCategory === category.id;
                const categorySettingsCount = mockSettings.filter(s => s.category === category.id).length;

                return (
                  <button
                    key={category.id}
                    onClick={() => setActiveCategory(category.id)}
                    className={`w-full flex items-center justify-between px-4 py-3 text-left transition-colors ${
                      isActive
                        ? 'bg-accent-600 text-metallic-black'
                        : 'text-metallic-silver hover:bg-metallic-gray hover:text-metallic-white'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="h-4 w-4" />
                      <span className="font-medium">{category.name}</span>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {categorySettingsCount}
                    </Badge>
                  </button>
                );
              })}
            </nav>
          </CardContent>
        </Card>

        {/* Settings Content */}
        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle>
                {settingsCategories.find(c => c.id === activeCategory)?.name} Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {categorySettings.map((setting) => (
                <div key={setting.key} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-metallic-white">
                        {setting.key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </label>
                      <p className="text-sm text-metallic-silver">
                        {setting.description}
                      </p>
                    </div>
                    {renderSettingInput(setting)}
                  </div>
                  <div className="border-b border-metallic-lightGray/20"></div>
                </div>
              ))}

              {categorySettings.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-metallic-silver">No settings available in this category.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}