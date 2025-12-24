import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

// ========================================
// INTERFACES
// ========================================

export interface User {
    id: string;
    org_id: string;
    email: string;
    name: string;
    role: string;
}

export interface Activity {
    state: 'SILENCE' | 'THINKING' | 'AI_SPEAKING' | 'USER_SPEAKING' | 'HUMAN';
    since_ms: number;
    silence_ms?: number;
}

export interface Recency {
    last_msg_at_ms: number;
    last_spike_at_ms?: number;
    critical_since_ms?: number | null;
}

export interface Risk {
    score: number;
    trend: 'rising' | 'falling' | 'stable';
    reasons_top2: string[];
    critical_since_ms?: number | null;
}

export interface RecommendedAction {
    primary: 'TAKEOVER' | 'WHISPER' | 'LISTEN' | 'VIEW';
    label?: string;
}

export interface Capabilities {
    listen: boolean;
    whisper: boolean;
    takeover: boolean;
    snooze: boolean;
}

export interface Identity {
    contact_id: string | null;
    display_name: string | null;
    primary_hint: string;
    is_new_contact: boolean;
    is_returning_contact: boolean;
}

export interface Case {
    case_id: string;
    case_type: string;
    status: 'open' | 'pending' | 'closed';
    is_new_case: boolean;
    is_reopen: boolean;
    external_ref: string | null;
    opened_at_ms?: number;
}

export interface FleetThread {
    thread_id: string;
    intent_key: string;
    topic_label: string;
}

export interface Truth {
    run_id: string;
    agent_business_id: string;
    version_id: string;
    langfuse_trace_id: string;
    model_name: string;
}

export interface Locks {
    case_lock_owner: string | null;
    interaction_lock_owner: string | null;
}

export interface FleetRow {
    interaction_id: string;
    org_id: string;
    channel: string;
    direction: 'inbound' | 'outbound';
    state: string;
    activity: Activity;
    started_at_ms: number;
    last_activity_at_ms: number;
    recency: Recency;
    risk: Risk;
    recommended: RecommendedAction;
    capabilities: Capabilities;
    identity: Identity;
    case: Case;
    thread: FleetThread;
    truth?: Truth;
    locks: Locks;
}

export interface Message {
    id: string;
    interaction_id: string;
    role: 'user' | 'assistant' | 'system' | 'tool';
    content: string;
    created_at: string;
    metadata?: {
        sentiment?: 'positive' | 'neutral' | 'negative';
        tool_name?: string;
    };
}

export interface QuickAction {
    id: number;
    label: string;
    directive_text: string;
    hotkey?: string;
}

export interface FocusModel {
    row: FleetRow;
    messages_last_90s: Message[];
    messages_full: Message[];
    case_summary?: {
        subject: string;
        rolling_summary: string;
        key_facts: Record<string, any>;
    };
    quick_actions: QuickAction[];
    interaction?: any; // To satisfy FocusPanel if needed, but row should be enough
}

// ========================================
// HELPER FUNCTIONS
// ========================================

export function isCritical(row: FleetRow): boolean {
    return (row.risk.score >= 80) || !!row.risk.critical_since_ms;
}

export function sortFleetRows(rows: FleetRow[]): FleetRow[] {
    return [...rows].sort((a, b) => {
        // Sort by critical score (desc) then by time (desc)
        const scoreA = a.risk.score;
        const scoreB = b.risk.score;
        if (scoreA !== scoreB) return scoreB - scoreA;
        return b.recency.last_msg_at_ms - a.recency.last_msg_at_ms;
    });
}

export function getRiskReasonLabel(reason: string): string {
    if (reason.startsWith('policy.')) return reason.replace('policy.', '').replace('_', ' ').toUpperCase();
    if (reason.startsWith('escalation.')) return reason.replace('escalation.', '').replace('_', ' ').toUpperCase();
    if (reason.startsWith('tool.')) return reason.replace('tool.', '').replace('_', ' ').toUpperCase();
    if (reason.startsWith('sentiment.')) return reason.replace('sentiment.', '').replace('_', ' ').toUpperCase();
    if (reason.startsWith('billing.')) return reason.replace('billing.', '').replace('_', ' ').toUpperCase();
    return reason.replace('_', ' ');
}

export function getClientChip(row: FleetRow): { label: string; variant: 'new' | 'returning' | 'unknown' } {
    if (row.identity.is_new_contact) return { label: 'New Client', variant: 'new' };
    if (row.identity.is_returning_contact) return { label: 'Returning', variant: 'returning' };
    return { label: 'Unknown', variant: 'unknown' };
}

export function getCaseChip(row: FleetRow): { label: string; variant: 'new' | 'open' | 'reopen' | 'none' } {
    if (row.case.is_new_case) return { label: 'New Case', variant: 'new' };
    if (row.case.is_reopen) return { label: 'Re-opened', variant: 'reopen' };
    if (row.case.status === 'open') return { label: 'Active Case', variant: 'open' };
    return { label: '', variant: 'none' };
}

export function getCaseAge(row: FleetRow): string | null {
    if (!row.case.opened_at_ms) return null;
    const days = Math.floor((Date.now() - row.case.opened_at_ms) / (1000 * 60 * 60 * 24));
    if (days === 0) return 'Today';
    return `${days}d old`;
}

export function getActivityDisplay(activity: Activity): { label: string; color: string } {
    switch (activity.state) {
        case 'SILENCE': return { label: 'Silence', color: 'text-gray-500' };
        case 'THINKING': return { label: 'Thinking', color: 'text-blue-400' };
        case 'AI_SPEAKING': return { label: 'Speaking', color: 'text-purple-400' };
        case 'USER_SPEAKING': return { label: 'User Speaking', color: 'text-blue-400' };
        case 'HUMAN': return { label: 'Human', color: 'text-orange-400' };
        default: return { label: activity.state, color: 'text-gray-400' };
    }
}

export function getPrimaryCTA(row: FleetRow): { label: string; variant: 'critical' | 'normal' } {
    if (row.recommended.primary === 'TAKEOVER') return { label: row.recommended.label || 'Takeover', variant: 'critical' };
    if (row.recommended.primary === 'WHISPER') return { label: 'Whisper', variant: 'normal' };
    if (row.recommended.primary === 'LISTEN') return { label: 'Listen', variant: 'normal' };
    return { label: 'View', variant: 'normal' };
}

export function getRecencyLabel(row: FleetRow): string {
    const diff = Math.max(0, Date.now() - row.recency.last_msg_at_ms);
    const s = Math.floor(diff / 1000);
    if (s < 60) return `${s}s`;
    const m = Math.floor(s / 60);
    if (m < 60) return `${m}m`;
    return `${Math.floor(m / 60)}h`;
}

export function getSlaAge(row: FleetRow): string | null {
    if (!row.risk.critical_since_ms) return null;
    const diff = Math.max(0, Date.now() - row.risk.critical_since_ms);
    const s = Math.floor(diff / 1000);
    const m = Math.floor(s / 60);
    return `${m}m`;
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
