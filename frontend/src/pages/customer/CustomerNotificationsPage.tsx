import React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, Loader2 } from 'lucide-react';
import { api, extractErrorMessage } from '../../lib/api';
import { Notification, PaginatedResponse } from '../../types';
import { EmptyState, LoadingSpinner } from '../../components/ui/Components';
import { useToast } from '../../components/ui/Toast';

export const CustomerNotificationsPage: React.FC = () => {
  const qc = useQueryClient();
  const { showToast } = useToast();

  const { data, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => (await api.get<PaginatedResponse<Notification>>('/notifications/')).data.results,
  });

  const markRead = useMutation({
    mutationFn: async (id: number) => api.post(`/notifications/${id}/mark_read/`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notifications'] });
      qc.invalidateQueries({ queryKey: ['customer-dashboard'] });
    },
    onError: (err) => showToast(extractErrorMessage(err), 'error'),
  });

  const markAll = useMutation({
    mutationFn: async () => api.post('/notifications/mark_all_read/'),
    onSuccess: () => {
      showToast('All notifications marked as read');
      qc.invalidateQueries({ queryKey: ['notifications'] });
      qc.invalidateQueries({ queryKey: ['customer-dashboard'] });
    },
    onError: (err) => showToast(extractErrorMessage(err), 'error'),
  });

  if (isLoading) return <LoadingSpinner label="Loading notifications..." />;
  const items = data || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight text-[#171717]">Notifications</h1>
        {items.length > 0 && (
          <button
            type="button"
            disabled={markAll.isPending}
            onClick={() => markAll.mutate()}
            className="px-4 h-10 rounded-xl border border-[#171717]/10 bg-white text-xs font-medium hover:bg-[#F4F4F5] inline-flex items-center gap-2"
          >
            {markAll.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Mark All Read
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="No notifications yet"
          description="Alerts about membership verification, battery swaps, and plan renewals appear here."
        />
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <div
              key={n.id}
              className={`p-4 rounded-xl border flex items-start justify-between gap-4 ${
                n.is_read ? 'bg-white border-[#171717]/10' : 'bg-[#E6F4EF]/60 border-[#0F3D2E]/25'
              }`}
            >
              <div className="flex items-start gap-3">
                <Bell className={`w-4 h-4 mt-0.5 shrink-0 ${n.is_read ? 'text-[#737373]' : 'text-[#0F3D2E]'}`} />
                <div>
                  <h4 className="font-medium text-sm text-[#171717]">{n.title}</h4>
                  <p className="text-xs text-[#525252] mt-1">{n.message}</p>
                  <p className="text-[11px] text-[#737373] mt-1">{new Date(n.created_at).toLocaleString()}</p>
                </div>
              </div>
              {!n.is_read && (
                <button
                  type="button"
                  onClick={() => markRead.mutate(n.id)}
                  className="text-xs font-medium text-[#0F3D2E] hover:underline shrink-0"
                >
                  Mark read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
