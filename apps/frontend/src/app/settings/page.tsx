'use client';

import { useEffect, useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Settings, ArrowLeft, Bell, Shield, Code, Zap, LogOut, ChevronRight, ToggleRight } from 'lucide-react';
import Link from 'next/link';

interface UserSettings {
  emailNotifications: boolean;
  dailyDigest: boolean;
  criticalAlerts: boolean;
  automatedReviews: boolean;
  customRules: boolean;
  slackIntegration: boolean;
}

export default function SettingsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [settings, setSettings] = useState<UserSettings>({
    emailNotifications: true,
    dailyDigest: false,
    criticalAlerts: true,
    automatedReviews: true,
    customRules: false,
    slackIntegration: false
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    }
  }, [status, router]);

  useEffect(() => {
    if (status === 'authenticated') {
      fetchSettings();
    }
  }, [status]);

  async function fetchSettings() {
    try {
      const response = await fetch('/api/settings');
      if (response.ok) {
        const data = await response.json();
        setSettings(data);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  }

  async function handleSettingChange(key: keyof UserSettings, value: boolean) {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    
    setSaving(true);
    try {
      const response = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSettings)
      });
      
      if (response.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      }
    } catch (error) {
      console.error('Error saving settings:', error);
    } finally {
      setSaving(false);
    }
  }

  async function handleSignOut() {
    await signOut({ callbackUrl: '/auth/signin' });
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-slate-400">Loading settings...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      {/* Header */}
      <div className="bg-slate-800 border-b border-slate-700">
        <div className="max-w-4xl mx-auto px-6 py-8">
          <Link href="/dashboard" className="flex items-center gap-2 text-blue-400 hover:text-blue-300 mb-4 inline-block">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-br from-blue-500 to-cyan-500 p-3 rounded-lg">
              <Settings className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Settings</h1>
              <p className="text-slate-400">Manage your preferences and integrations</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        {saved && (
          <div className="mb-6 bg-emerald-500/20 border border-emerald-500/50 text-emerald-400 px-4 py-3 rounded-lg">
            ✓ Settings saved successfully
          </div>
        )}

        {/* Notifications Section */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden mb-6">
          <div className="px-6 py-4 bg-slate-700/50 border-b border-slate-700 flex items-center gap-3">
            <Bell className="w-5 h-5 text-blue-400" />
            <h2 className="text-lg font-bold text-white">Notifications</h2>
          </div>
          <div className="p-6 space-y-4">
            <SettingToggle
              label="Email Notifications"
              description="Receive email updates about code reviews"
              value={settings.emailNotifications}
              onChange={(value) => handleSettingChange('emailNotifications', value)}
              disabled={saving}
            />
            <SettingToggle
              label="Daily Digest"
              description="Get a daily summary of all reviews and issues"
              value={settings.dailyDigest}
              onChange={(value) => handleSettingChange('dailyDigest', value)}
              disabled={saving}
            />
            <SettingToggle
              label="Critical Alerts"
              description="Immediate notification for critical issues"
              value={settings.criticalAlerts}
              onChange={(value) => handleSettingChange('criticalAlerts', value)}
              disabled={saving}
            />
          </div>
        </div>

        {/* Code Review Settings */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden mb-6">
          <div className="px-6 py-4 bg-slate-700/50 border-b border-slate-700 flex items-center gap-3">
            <Code className="w-5 h-5 text-purple-400" />
            <h2 className="text-lg font-bold text-white">Code Review Settings</h2>
          </div>
          <div className="p-6 space-y-4">
            <SettingToggle
              label="Automated Reviews"
              description="Automatically create reviews for all pull requests"
              value={settings.automatedReviews}
              onChange={(value) => handleSettingChange('automatedReviews', value)}
              disabled={saving}
            />
            <SettingToggle
              label="Custom Rules"
              description="Define custom code review rules for your team"
              value={settings.customRules}
              onChange={(value) => handleSettingChange('customRules', value)}
              disabled={saving}
            />
          </div>
        </div>

        {/* Integrations Section */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden mb-6">
          <div className="px-6 py-4 bg-slate-700/50 border-b border-slate-700 flex items-center gap-3">
            <Zap className="w-5 h-5 text-yellow-400" />
            <h2 className="text-lg font-bold text-white">Integrations</h2>
          </div>
          <div className="p-6 space-y-4">
            <SettingToggle
              label="Slack Integration"
              description="Send review notifications to your Slack workspace"
              value={settings.slackIntegration}
              onChange={(value) => handleSettingChange('slackIntegration', value)}
              disabled={saving}
            />
            <div className="border-t border-slate-700 pt-4 mt-4">
              <button className="flex items-center justify-between w-full p-4 rounded-lg hover:bg-slate-700/50 transition">
                <div className="flex items-center gap-3">
                  <Shield className="w-5 h-5 text-emerald-400" />
                  <div className="text-left">
                    <p className="font-medium text-white">GitHub Integration</p>
                    <p className="text-sm text-slate-400">Connected</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-500" />
              </button>
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl overflow-hidden">
          <div className="px-6 py-4 bg-red-500/20 border-b border-red-500/30">
            <h2 className="text-lg font-bold text-red-400">Danger Zone</h2>
          </div>
          <div className="p-6">
            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface SettingToggleProps {
  label: string;
  description: string;
  value: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
}

function SettingToggle({ label, description, value, onChange, disabled }: SettingToggleProps) {
  return (
    <div className="flex items-center justify-between p-4 rounded-lg bg-slate-700/20 hover:bg-slate-700/40 transition">
      <div>
        <p className="font-medium text-white">{label}</p>
        <p className="text-sm text-slate-400">{description}</p>
      </div>
      <button
        onClick={() => onChange(!value)}
        disabled={disabled}
        className={`relative inline-flex h-8 w-14 items-center rounded-full transition ${
          value ? 'bg-emerald-500' : 'bg-slate-600'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
      >
        <span
          className={`inline-block h-6 w-6 transform rounded-full bg-white transition ${
            value ? 'translate-x-7' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}
