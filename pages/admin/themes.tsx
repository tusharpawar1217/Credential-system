import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import AdminLayout from '@/components/AdminLayout';
import RoleGuard from '@/components/RoleGuard';

interface Theme {
  themeId: string;
  name: string;
  description: string;
  layout: 'landscape' | 'portrait';
  colors: {
    primary: string;
    accent: string;
    text: string;
    background: string;
    border: string;
  };
  fonts: {
    title: { family: string; size: number };
    body: { family: string; size: number };
  };
  border: {
    style: 'solid' | 'double' | 'decorative';
    width: number;
    color: string;
  };
  badge: {
    style: 'rounded' | 'rectangular';
    color: string;
  };
  cornerAccents: boolean;
  isPublic: boolean;
  isDefault: boolean;
  institutionId?: string;
  createdAt: string;
}

export default function ThemeManagement() {
  const router = useRouter();
  const [themes, setThemes] = useState<Theme[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingTheme, setEditingTheme] = useState<Theme | null>(null);

  const defaultTheme: Partial<Theme> = {
    name: '',
    description: '',
    layout: 'landscape',
    colors: {
      primary: '#0099FF',
      accent: '#00CCFF',
      text: '#000000',
      background: '#FFFFFF',
      border: '#0099FF'
    },
    fonts: {
      title: { family: 'Times New Roman', size: 36 },
      body: { family: 'Arial', size: 14 }
    },
    border: {
      style: 'solid',
      width: 3,
      color: '#0099FF'
    },
    badge: {
      style: 'rounded',
      color: '#0099FF'
    },
    cornerAccents: true,
    isPublic: false,
    isDefault: false
  };

  const [newTheme, setNewTheme] = useState<Partial<Theme>>(defaultTheme);

  useEffect(() => {
    fetchThemes();
  }, []);

  const fetchThemes = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');

      const response = await fetch('/api/themes/list', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch themes');
      }

      const data = await response.json();
      setThemes(data.themes || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTheme = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setError('');
      setSuccess('');

      const token = localStorage.getItem('token');
      const response = await fetch('/api/themes/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newTheme)
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to create theme');
      }

      setSuccess('Theme created successfully!');
      setShowCreateModal(false);
      setNewTheme(defaultTheme);
      fetchThemes();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleUpdateTheme = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTheme) return;
    
    try {
      setError('');
      setSuccess('');

      const token = localStorage.getItem('token');
      const response = await fetch('/api/themes/update', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(editingTheme)
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to update theme');
      }

      setSuccess('Theme updated successfully!');
      setEditingTheme(null);
      fetchThemes();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDuplicateTheme = async (themeId: string) => {
    try {
      setError('');
      const token = localStorage.getItem('token');
      
      const response = await fetch('/api/themes/duplicate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ themeId })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to duplicate theme');
      }

      setSuccess('Theme duplicated successfully!');
      fetchThemes();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleSetDefault = async (themeId: string) => {
    try {
      setError('');
      const token = localStorage.getItem('token');
      
      const response = await fetch('/api/themes/update', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ themeId, isDefault: true })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to set default theme');
      }

      setSuccess('Default theme updated!');
      fetchThemes();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDeleteTheme = async (themeId: string) => {
    if (!confirm('Are you sure you want to delete this theme?')) return;

    try {
      setError('');
      const token = localStorage.getItem('token');
      
      const response = await fetch('/api/themes/delete', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ themeId })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete theme');
      }

      setSuccess('Theme deleted successfully!');
      fetchThemes();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const ThemeCard = ({ theme }: { theme: Theme }) => (
    <div className="bg-white/3 border border-white/10 rounded-lg p-6 hover:border-blue-500/30 transition-all">
      {/* Theme Preview */}
      <div 
        className="h-32 rounded-lg mb-4 relative overflow-hidden"
        style={{ 
          background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.accent} 100%)` 
        }}
      >
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="text-white font-bold text-2xl" style={{ fontFamily: theme.fonts.title.family }}>
              Certificate
            </div>
            <div className="text-white/80 text-sm mt-1" style={{ fontFamily: theme.fonts.body.family }}>
              Sample Preview
            </div>
          </div>
        </div>
        {theme.isDefault && (
          <div className="absolute top-2 right-2">
            <span className="px-2 py-1 bg-green-500 text-white text-xs font-bold rounded">
              DEFAULT
            </span>
          </div>
        )}
      </div>

      {/* Theme Info */}
      <div className="space-y-2">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-bold text-lg">{theme.name}</h3>
            <p className="text-sm text-white/70 mt-1">{theme.description}</p>
          </div>
          {theme.isPublic && (
            <span className="px-2 py-1 bg-blue-500/10 text-blue-400 text-xs font-medium rounded border border-blue-500/20">
              Public
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs text-white/50">
          <span className="capitalize">{theme.layout}</span>
          <span>•</span>
          <span className="capitalize">{theme.border.style}</span>
          <span>•</span>
          <span className="capitalize">{theme.badge.style}</span>
        </div>

        {/* Color Swatches */}
        <div className="flex gap-2 pt-2">
          <div 
            className="w-6 h-6 rounded border border-white/20" 
            style={{ backgroundColor: theme.colors.primary }}
            title="Primary"
          />
          <div 
            className="w-6 h-6 rounded border border-white/20" 
            style={{ backgroundColor: theme.colors.accent }}
            title="Accent"
          />
          <div 
            className="w-6 h-6 rounded border border-white/20" 
            style={{ backgroundColor: theme.colors.border }}
            title="Border"
          />
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-4">
          <button
            onClick={() => setEditingTheme(theme)}
            className="flex-1 px-3 py-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 rounded text-sm transition-colors"
          >
            Edit
          </button>
          {!theme.isDefault && (
            <button
              onClick={() => handleSetDefault(theme.themeId)}
              className="px-3 py-2 bg-green-500/10 hover:bg-green-500/20 text-green-400 rounded text-sm transition-colors"
              title="Set as default"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </button>
          )}
          <button
            onClick={() => handleDuplicateTheme(theme.themeId)}
            className="px-3 py-2 bg-white/5 hover:bg-white/10 rounded text-sm transition-colors"
            title="Duplicate"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </button>
          {!theme.isPublic && !theme.isDefault && (
            <button
              onClick={() => handleDeleteTheme(theme.themeId)}
              className="px-3 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded text-sm transition-colors"
              title="Delete"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );

  const ThemeEditor = ({ theme, onChange, onSubmit, onCancel, title }: {
    theme: Partial<Theme>;
    onChange: (theme: Partial<Theme>) => void;
    onSubmit: (e: React.FormEvent) => void;
    onCancel: () => void;
    title: string;
  }) => (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-black border border-white/10 rounded-lg max-w-4xl w-full p-6 my-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">{title}</h2>
          <button onClick={onCancel} className="p-2 hover:bg-white/5 rounded-lg transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-6">
          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Theme Name *</label>
              <input
                type="text"
                value={theme.name}
                onChange={(e) => onChange({ ...theme, name: e.target.value })}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Layout</label>
              <select
                value={theme.layout}
                onChange={(e) => onChange({ ...theme, layout: e.target.value as 'landscape' | 'portrait' })}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-blue-500"
              >
                <option value="landscape">Landscape</option>
                <option value="portrait">Portrait</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Description</label>
            <textarea
              value={theme.description}
              onChange={(e) => onChange({ ...theme, description: e.target.value })}
              className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-blue-500"
              rows={2}
            />
          </div>

          {/* Colors */}
          <div>
            <label className="block text-sm font-medium mb-3">Colors</label>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {Object.entries(theme.colors || {}).map(([key, value]) => (
                <div key={key}>
                  <label className="block text-xs text-white/70 mb-1 capitalize">{key}</label>
                  <input
                    type="color"
                    value={value}
                    onChange={(e) => onChange({
                      ...theme,
                      colors: { ...theme.colors!, [key]: e.target.value }
                    })}
                    className="w-full h-10 rounded cursor-pointer"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Border & Badge */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-3">Border Style</label>
              <select
                value={theme.border?.style}
                onChange={(e) => onChange({
                  ...theme,
                  border: { ...theme.border!, style: e.target.value as any }
                })}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-blue-500"
              >
                <option value="solid">Solid</option>
                <option value="double">Double</option>
                <option value="decorative">Decorative</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-3">Badge Style</label>
              <select
                value={theme.badge?.style}
                onChange={(e) => onChange({
                  ...theme,
                  badge: { ...theme.badge!, style: e.target.value as any }
                })}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-blue-500"
              >
                <option value="rounded">Rounded</option>
                <option value="rectangular">Rectangular</option>
              </select>
            </div>
          </div>

          {/* Toggles */}
          <div className="flex gap-6">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={theme.cornerAccents}
                onChange={(e) => onChange({ ...theme, cornerAccents: e.target.checked })}
                className="w-4 h-4 rounded"
              />
              <span className="text-sm">Corner Accents</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={theme.isDefault}
                onChange={(e) => onChange({ ...theme, isDefault: e.target.checked })}
                className="w-4 h-4 rounded"
              />
              <span className="text-sm">Set as Default</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={theme.isPublic}
                onChange={(e) => onChange({ ...theme, isPublic: e.target.checked })}
                className="w-4 h-4 rounded"
              />
              <span className="text-sm">Make Public</span>
            </label>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-500 hover:bg-blue-600 rounded-lg transition-colors"
            >
              {title.includes('Edit') ? 'Update Theme' : 'Create Theme'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return (
    <AdminLayout>
      <RoleGuard allowedRoles={['institution_admin']}>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Theme Management</h1>
              <p className="text-white/70 mt-1">Customize certificate designs</p>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-6 py-3 bg-blue-500 hover:bg-blue-600 rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Create Theme
            </button>
          </div>

          {/* Messages */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 text-red-400">
              {error}
            </div>
          )}
          {success && (
            <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4 text-green-400">
              {success}
            </div>
          )}

          {/* Themes Grid */}
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                <p className="mt-4 text-white/70">Loading themes...</p>
              </div>
            </div>
          ) : themes.length === 0 ? (
            <div className="text-center py-12 bg-white/3 border border-white/10 rounded-lg">
              <svg className="w-16 h-16 text-white/20 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
              </svg>
              <p className="text-white/70">No themes found</p>
              <p className="text-white/50 text-sm mt-1">Create your first theme to get started</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {themes.map((theme) => (
                <ThemeCard key={theme.themeId} theme={theme} />
              ))}
            </div>
          )}
        </div>

        {/* Create Theme Modal */}
        {showCreateModal && (
          <ThemeEditor
            theme={newTheme}
            onChange={setNewTheme}
            onSubmit={handleCreateTheme}
            onCancel={() => {
              setShowCreateModal(false);
              setNewTheme(defaultTheme);
            }}
            title="Create New Theme"
          />
        )}

        {/* Edit Theme Modal */}
        {editingTheme && (
          <ThemeEditor
            theme={editingTheme}
            onChange={(theme) => setEditingTheme(theme as Theme)}
            onSubmit={handleUpdateTheme}
            onCancel={() => setEditingTheme(null)}
            title="Edit Theme"
          />
        )}
      </RoleGuard>
    </AdminLayout>
  );
}
