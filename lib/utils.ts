import { clsx, type ClassValue } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatDuration(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) {
    return `${hours}h ${minutes % 60}m`;
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  }
  return `${seconds}s`;
}

export function formatTime(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatRelativeTime(isoString: string): string {
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;

  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

export function getRiskColor(score: number): string {
  if (score >= 81) return 'risk-critical';
  if (score >= 61) return 'risk-high';
  if (score >= 31) return 'risk-medium';
  return 'risk-low';
}

export function getRiskLevel(score: number): 'low' | 'medium' | 'high' | 'critical' {
  if (score >= 81) return 'critical';
  if (score >= 61) return 'high';
  if (score >= 31) return 'medium';
  return 'low';
}

export function getChannelIcon(channel: string): string {
  switch (channel) {
    case 'voice':
      return '📞';
    case 'whatsapp':
      return '💬';
    case 'chat':
      return '🌐';
    case 'sms':
      return '📱';
    case 'email':
      return '📧';
    default:
      return '📡';
  }
}


export function getChannelLabel(channel: string): string {
  switch (channel) {
    case 'voice':
      return 'Voice';
    case 'whatsapp':
      return 'WhatsApp';
    case 'chat':
      return 'Web Chat';
    case 'sms':
      return 'SMS';
    case 'email':
      return 'Email';
    default:
      return channel;
  }
}

export function getAgentFriendlyName(agentId: string): string {
  if (!agentId) return 'Agent';
  
  if (agentId.includes('support')) return 'Support Agent';
  if (agentId.includes('sales')) return 'Sales Agent';
  if (agentId.includes('booking')) return 'Booking Agent';
  if (agentId.includes('faq')) return 'FAQ Agent';
  if (agentId.includes('reminder')) return 'Reminder Agent';
  
  return 'Agent';
}
