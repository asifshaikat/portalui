import type { FleetRow, FocusModel, Message, QuickAction, User } from '@/types';

/**
 * NOTE (types you should add to FleetRow if not present yet):
 * - activity: { state: 'USER_SPEAKING'|'AI_SPEAKING'|'THINKING'|'SILENCE'|'HUMAN'; since_ms: number; silence_ms?: number }
 * - recency: { last_msg_at_ms: number; last_spike_at_ms?: number; critical_since_ms?: number | null }
 * - recommended: { primary: 'TAKEOVER'|'WHISPER'|'LISTEN'|'VIEW'; label?: string }
 * - capabilities: { listen: boolean; whisper: boolean; takeover: boolean; snooze: boolean }
 * - case.opened_at_ms (for case age chip)
 */

// ========================================
// MOCK USERS
// ========================================

export const mockUsers: User[] = [
  {
    id: 'sup-001',
    org_id: 'org-1',
    email: 'supervisor@5svox.com',
    name: 'Sarah Chen',
    role: 'supervisor',
  },
  {
    id: 'sup-002',
    org_id: 'org-1',
    email: 'admin@5svox.com',
    name: 'Mike Johnson',
    role: 'admin',
  },
];

// ========================================
// TIME HELPERS
// ========================================

const now = Date.now();
const secondsAgo = (secs: number) => now - secs * 1000;
const minutesAgo = (mins: number) => now - mins * 60_000;
const hoursAgo = (h: number) => now - h * 3_600_000;
const daysAgo = (d: number) => now - d * 86_400_000;

const isoMs = (ms: number) => new Date(ms).toISOString();
const isoMinutesAgo = (mins: number) => isoMs(minutesAgo(mins));

export function formatAgeShort(fromMs: number, toMs: number = now): string {
  const diff = Math.max(0, toMs - fromMs);
  const s = Math.floor(diff / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 48) return `${h}h`;
  const d = Math.floor(h / 24);
  return `${d}d`;
}

// ========================================
// CAPABILITY HELPERS
// ========================================

function capabilitiesForChannel(channel: string) {
  const isCall = channel === 'voice' || channel === 'whatsapp_call';
  return {
    listen: isCall,
    whisper: true, // whisper = directive injection works for all channels
    takeover: true, // takeover = claim/own interaction for all; true bridge swap only for call
    snooze: true,
  };
}

function recommendFromReasons(reasonsTop2: string[], channel: string): FleetRow['recommended'] {
  const isCall = channel === 'voice' || channel === 'whatsapp_call';
  const hasLegal = reasonsTop2.some((r) => r.startsWith('policy.legal'));
  const hasManager = reasonsTop2.some((r) => r.includes('manager_request') || r.includes('manager'));
  const hasToolFail = reasonsTop2.some((r) => r.startsWith('tool.'));
  const hasEscalation = reasonsTop2.some((r) => r.startsWith('escalation.'));

  if (isCall && (hasLegal || hasManager)) return { primary: 'TAKEOVER', label: 'Recommended: Takeover' };
  if (hasToolFail) return { primary: 'WHISPER', label: 'Recommended: Whisper policy/apology' };
  if (hasEscalation) return { primary: isCall ? 'TAKEOVER' : 'WHISPER', label: 'Recommended: Intervene' };
  return { primary: 'VIEW' };
}

// ========================================
// MOCK FLEET ROWS (queue-ready)
// ========================================

export const mockFleetRows: FleetRow[] = [
  // CRITICAL: Legal threat - HIGHEST PRIORITY
  {
    interaction_id: 'ix-001',
    org_id: 'org-1',
    channel: 'voice',
    direction: 'inbound',

    // Old field (keep if your UI still uses it)
    state: 'ai_active',

    // NEW: deterministic activity state for the "State" column
    activity: {
      state: 'SILENCE',
      since_ms: secondsAgo(14),
      silence_ms: 14_000,
    },

    started_at_ms: minutesAgo(9),
    last_activity_at_ms: secondsAgo(8),

    // NEW: recency is the real "is it burning now?" signal
    recency: {
      last_msg_at_ms: secondsAgo(8),
      last_spike_at_ms: secondsAgo(12),
      critical_since_ms: minutesAgo(3),
    },

    risk: {
      score: 92,
      trend: 'rising',
      reasons_top2: ['policy.legal_language', 'escalation.manager_request'],
      critical_since_ms: minutesAgo(3),
    },

    // NEW: recommended action (queue guidance)
    recommended: recommendFromReasons(['policy.legal_language', 'escalation.manager_request'], 'voice'),

    // NEW: capabilities (no UI guessing)
    capabilities: capabilitiesForChannel('voice'),

    identity: {
      contact_id: 'c-001',
      display_name: 'Angry Customer',
      primary_hint: '+880171****77',
      is_new_contact: false,
      is_returning_contact: true,
    },

    case: {
      case_id: 'case-001',
      case_type: 'support_ticket',
      status: 'open',
      is_new_case: false,
      is_reopen: false,
      external_ref: 'TKT-9912',
      opened_at_ms: daysAgo(7), // Case age chip uses this (NOT session duration)
    },

    thread: {
      thread_id: 'th-001',
      intent_key: 'escalation.legal',
      topic_label: 'Legal threat - social media',
    },

    truth: {
      run_id: 'run-001',
      agent_business_id: 'agent-support-001',
      version_id: 'v-3',
      langfuse_trace_id: 'lf-abc123',
      model_name: 'gpt-4o',
    },

    locks: { case_lock_owner: null, interaction_lock_owner: null },
  },

  // CRITICAL: Billing dispute + payment failed
  {
    interaction_id: 'ix-002',
    org_id: 'org-1',
    channel: 'whatsapp_message',
    direction: 'inbound',
    state: 'ai_active',

    activity: {
      state: 'THINKING',
      since_ms: secondsAgo(2),
    },

    started_at_ms: minutesAgo(7),
    last_activity_at_ms: secondsAgo(6),

    recency: {
      last_msg_at_ms: secondsAgo(6),
      last_spike_at_ms: secondsAgo(18),
      critical_since_ms: minutesAgo(5),
    },

    risk: {
      score: 85,
      trend: 'stable',
      reasons_top2: ['billing.dispute', 'tool.payment_failed'],
      critical_since_ms: minutesAgo(5),
    },

    recommended: recommendFromReasons(['billing.dispute', 'tool.payment_failed'], 'whatsapp_message'),
    capabilities: capabilitiesForChannel('whatsapp_message'),

    identity: {
      contact_id: 'c-002',
      display_name: 'Fatima Khan',
      primary_hint: '+880189****32',
      is_new_contact: false,
      is_returning_contact: true,
    },

    case: {
      case_id: 'case-002',
      case_type: 'billing_dispute',
      status: 'open',
      is_new_case: false,
      is_reopen: false,
      external_ref: 'TKT-8821',
      opened_at_ms: hoursAgo(2),
    },

    thread: {
      thread_id: 'th-002',
      intent_key: 'billing.refund',
      topic_label: 'Double charge refund',
    },

    truth: {
      run_id: 'run-002',
      agent_business_id: 'agent-support-001',
      version_id: 'v-3',
      langfuse_trace_id: 'lf-def456',
      model_name: 'gpt-4o-mini',
    },

    locks: { case_lock_owner: null, interaction_lock_owner: null },
  },

  // CRITICAL: Sales opportunity at risk (new client + new case)
  {
    interaction_id: 'ix-003',
    org_id: 'org-1',
    channel: 'webchat',
    direction: 'inbound',
    state: 'ai_active',

    activity: {
      state: 'AI_SPEAKING',
      since_ms: secondsAgo(1),
    },

    started_at_ms: minutesAgo(5),
    last_activity_at_ms: secondsAgo(3),

    recency: {
      last_msg_at_ms: secondsAgo(3),
      last_spike_at_ms: secondsAgo(35),
      critical_since_ms: minutesAgo(2),
    },

    risk: {
      score: 72,
      trend: 'rising',
      reasons_top2: ['sentiment.negative_streak', 'timeout.long_duration'],
      critical_since_ms: minutesAgo(2),
    },

    recommended: recommendFromReasons(['sentiment.negative_streak', 'timeout.long_duration'], 'webchat'),
    capabilities: capabilitiesForChannel('webchat'),

    identity: {
      contact_id: 'c-003',
      display_name: 'David Lee',
      primary_hint: 'david.l****@corp.com',
      is_new_contact: true,
      is_returning_contact: false,
    },

    case: {
      case_id: 'case-003',
      case_type: 'sales_lead',
      status: 'open',
      is_new_case: true,
      is_reopen: false,
      external_ref: null,
      opened_at_ms: minutesAgo(40),
    },

    thread: {
      thread_id: 'th-003',
      intent_key: 'sales.enterprise',
      topic_label: 'Enterprise plan pricing',
    },

    truth: {
      run_id: 'run-003',
      agent_business_id: 'agent-sales-001',
      version_id: 'v-2',
      langfuse_trace_id: 'lf-ghi789',
      model_name: 'gpt-4o',
    },

    locks: { case_lock_owner: null, interaction_lock_owner: null },
  },

  // NON-CRITICAL: Booking modification (voice)
  {
    interaction_id: 'ix-004',
    org_id: 'org-1',
    channel: 'voice',
    direction: 'inbound',
    state: 'ai_active',

    activity: {
      state: 'USER_SPEAKING',
      since_ms: secondsAgo(1),
    },

    started_at_ms: minutesAgo(3),
    last_activity_at_ms: secondsAgo(1),

    recency: {
      last_msg_at_ms: secondsAgo(1),
      last_spike_at_ms: undefined,
      critical_since_ms: null,
    },

    risk: {
      score: 45,
      trend: 'stable',
      reasons_top2: ['booking.modification', 'tool.api_error'],
      critical_since_ms: null,
    },

    recommended: { primary: 'VIEW' },
    capabilities: capabilitiesForChannel('voice'),

    identity: {
      contact_id: 'c-004',
      display_name: 'Ahmed Rahman',
      primary_hint: '+880171****78',
      is_new_contact: false,
      is_returning_contact: true,
    },

    case: {
      case_id: 'case-004',
      case_type: 'booking',
      status: 'open',
      is_new_case: false,
      is_reopen: false,
      external_ref: 'BK-2024-7821',
      opened_at_ms: daysAgo(2),
    },

    thread: {
      thread_id: 'th-004',
      intent_key: 'booking.modify',
      topic_label: 'Date change request',
    },

    truth: {
      run_id: 'run-004',
      agent_business_id: 'agent-booking-001',
      version_id: 'v-3',
      langfuse_trace_id: 'lf-jkl012',
      model_name: 'gpt-4o-mini',
    },

    locks: { case_lock_owner: null, interaction_lock_owner: null },
  },

  // NON-CRITICAL: WhatsApp message - simple FAQ (unknown identity)
  {
    interaction_id: 'ix-005',
    org_id: 'org-1',
    channel: 'whatsapp_message',
    direction: 'inbound',
    state: 'ai_active',

    activity: {
      state: 'THINKING',
      since_ms: secondsAgo(4),
    },

    started_at_ms: minutesAgo(1),
    last_activity_at_ms: secondsAgo(9),

    recency: {
      last_msg_at_ms: secondsAgo(9),
      last_spike_at_ms: undefined,
      critical_since_ms: null,
    },

    risk: {
      score: 15,
      trend: 'stable',
      reasons_top2: [],
      critical_since_ms: null,
    },

    recommended: { primary: 'VIEW' },
    capabilities: capabilitiesForChannel('whatsapp_message'),

    identity: {
      contact_id: null,
      display_name: null,
      primary_hint: '+880166****12',
      is_new_contact: true,
      is_returning_contact: false,
    },

    case: {
      case_id: 'case-005',
      case_type: 'general',
      status: 'open',
      is_new_case: true,
      is_reopen: false,
      external_ref: null,
      opened_at_ms: minutesAgo(12),
    },

    thread: {
      thread_id: 'th-005',
      intent_key: 'faq.hours',
      topic_label: 'Business hours inquiry',
    },

    truth: {
      run_id: 'run-005',
      agent_business_id: 'agent-faq-001',
      version_id: 'v-1',
      langfuse_trace_id: 'lf-mno345',
      model_name: 'gpt-4o-mini',
    },

    locks: { case_lock_owner: null, interaction_lock_owner: null },
  },

  // NON-CRITICAL: SMS reminder
  {
    interaction_id: 'ix-006',
    org_id: 'org-1',
    channel: 'sms',
    direction: 'inbound',
    state: 'ai_active',

    activity: {
      state: 'AI_SPEAKING',
      since_ms: secondsAgo(2),
    },

    started_at_ms: minutesAgo(0.5),
    last_activity_at_ms: secondsAgo(2),

    recency: {
      last_msg_at_ms: secondsAgo(2),
      last_spike_at_ms: undefined,
      critical_since_ms: null,
    },

    risk: {
      score: 25,
      trend: 'stable',
      reasons_top2: [],
      critical_since_ms: null,
    },

    recommended: { primary: 'VIEW' },
    capabilities: capabilitiesForChannel('sms'),

    identity: {
      contact_id: 'c-006',
      display_name: 'John Smith',
      primary_hint: '+1415****34',
      is_new_contact: false,
      is_returning_contact: true,
    },

    case: {
      case_id: 'case-006',
      case_type: 'reminder',
      status: 'open',
      is_new_case: false,
      is_reopen: false,
      external_ref: null,
      opened_at_ms: daysAgo(1),
    },

    thread: {
      thread_id: 'th-006',
      intent_key: 'reminder.appointment',
      topic_label: 'Appointment confirmation',
    },

    truth: {
      run_id: 'run-006',
      agent_business_id: 'agent-reminder-001',
      version_id: 'v-1',
      langfuse_trace_id: 'lf-pqr678',
      model_name: 'gpt-4o-mini',
    },

    locks: { case_lock_owner: null, interaction_lock_owner: null },
  },

  // NON-CRITICAL: Email support (waiting)
  {
    interaction_id: 'ix-007',
    org_id: 'org-1',
    channel: 'email',
    direction: 'inbound',
    state: 'ai_waiting',

    activity: {
      state: 'SILENCE',
      since_ms: minutesAgo(2),
      silence_ms: 120_000,
    },

    started_at_ms: minutesAgo(10),
    last_activity_at_ms: minutesAgo(2),

    recency: {
      last_msg_at_ms: minutesAgo(2),
      last_spike_at_ms: undefined,
      critical_since_ms: null,
    },

    risk: {
      score: 35,
      trend: 'falling',
      reasons_top2: ['timeout.long_duration'],
      critical_since_ms: null,
    },

    recommended: { primary: 'VIEW' },
    capabilities: capabilitiesForChannel('email'),

    identity: {
      contact_id: 'c-007',
      display_name: 'Corporate Client',
      primary_hint: 'contact@****corp.com',
      is_new_contact: false,
      is_returning_contact: true,
    },

    case: {
      case_id: 'case-007',
      case_type: 'support_ticket',
      status: 'pending',
      is_new_case: false,
      is_reopen: false,
      external_ref: 'TKT-8001',
      opened_at_ms: daysAgo(3),
    },

    thread: {
      thread_id: 'th-007',
      intent_key: 'support.integration',
      topic_label: 'API integration help',
    },

    truth: {
      run_id: 'run-007',
      agent_business_id: 'agent-support-002',
      version_id: 'v-2',
      langfuse_trace_id: 'lf-stu901',
      model_name: 'gpt-4o',
    },

    locks: { case_lock_owner: null, interaction_lock_owner: null },
  },

  // HUMAN-OWNED: VIP escalation (voice)
  {
    interaction_id: 'ix-008',
    org_id: 'org-1',
    channel: 'voice',
    direction: 'inbound',
    state: 'human_owned',

    activity: {
      state: 'HUMAN',
      since_ms: minutesAgo(9),
    },

    started_at_ms: minutesAgo(15),
    last_activity_at_ms: secondsAgo(5),

    recency: {
      last_msg_at_ms: secondsAgo(5),
      last_spike_at_ms: minutesAgo(10),
      critical_since_ms: minutesAgo(10),
    },

    risk: {
      score: 60,
      trend: 'falling',
      reasons_top2: ['escalation.explicit'],
      critical_since_ms: minutesAgo(10),
    },

    recommended: { primary: 'VIEW', label: 'Human-owned' },
    capabilities: capabilitiesForChannel('voice'),

    identity: {
      contact_id: 'c-008',
      display_name: 'VIP Customer',
      primary_hint: '+880188****99',
      is_new_contact: false,
      is_returning_contact: true,
    },

    case: {
      case_id: 'case-008',
      case_type: 'support_ticket',
      status: 'open',
      is_new_case: false,
      is_reopen: true,
      external_ref: 'TKT-7500',
      opened_at_ms: daysAgo(14),
    },

    thread: {
      thread_id: 'th-008',
      intent_key: 'escalation.vip',
      topic_label: 'VIP escalation',
    },

    truth: {
      run_id: 'run-008',
      agent_business_id: 'agent-support-001',
      version_id: 'v-3',
      langfuse_trace_id: 'lf-vwx234',
      model_name: 'gpt-4o',
    },

    locks: { case_lock_owner: 'sup-001', interaction_lock_owner: 'sup-001' },
  },
];

// ========================================
// MOCK MESSAGES
// ========================================

export const mockMessages: Record<string, Message[]> = {
  'ix-001': [
    { id: 'm1', interaction_id: 'ix-001', role: 'user', content: 'I have been waiting for 20 minutes! Where is my call transfer?', created_at: isoMinutesAgo(9), metadata: { sentiment: 'negative' } },
    { id: 'm2', interaction_id: 'ix-001', role: 'assistant', content: 'I apologize for the wait. I am connecting you with a specialist now.', created_at: isoMinutesAgo(8.5) },
    { id: 'm3', interaction_id: 'ix-001', role: 'user', content: 'You said that 10 minutes ago! I want to speak to a MANAGER!', created_at: isoMinutesAgo(5), metadata: { sentiment: 'negative' } },
    { id: 'm4', interaction_id: 'ix-001', role: 'assistant', content: 'I understand your frustration. Let me escalate this immediately.', created_at: isoMinutesAgo(4.5) },
    { id: 'm5', interaction_id: 'ix-001', role: 'user', content: 'I am going to post about this on social media and contact my lawyer if I do not get help RIGHT NOW!', created_at: isoMinutesAgo(1), metadata: { sentiment: 'negative' } },
    { id: 'm6', interaction_id: 'ix-001', role: 'assistant', content: 'Understood. A supervisor will join now.', created_at: isoMinutesAgo(0.5) },
  ],
  'ix-002': [
    { id: 'm7', interaction_id: 'ix-002', role: 'user', content: 'I was charged TWICE for my order! This is unacceptable!', created_at: isoMinutesAgo(7), metadata: { sentiment: 'negative' } },
    { id: 'm8', interaction_id: 'ix-002', role: 'assistant', content: 'I can help. Please share your order number.', created_at: isoMinutesAgo(6.5) },
    { id: 'm9', interaction_id: 'ix-002', role: 'user', content: 'Order #88812. I want my money back NOW.', created_at: isoMinutesAgo(6), metadata: { sentiment: 'negative' } },
    { id: 'm10', interaction_id: 'ix-002', role: 'tool', content: 'Looking up order #88812...', created_at: isoMinutesAgo(5.5), metadata: { tool_name: 'order_lookup' } },
    { id: 'm11', interaction_id: 'ix-002', role: 'assistant', content: 'Confirmed duplicate charge. Initiating refund.', created_at: isoMinutesAgo(5) },
    { id: 'm12', interaction_id: 'ix-002', role: 'tool', content: 'Refund failed: payment gateway timeout', created_at: isoMinutesAgo(4.5), metadata: { tool_name: 'refund_process' } },
    { id: 'm13', interaction_id: 'ix-002', role: 'user', content: '3-5 days?! I need it now. This is your mistake.', created_at: isoMinutesAgo(4), metadata: { sentiment: 'negative' } },
  ],
  'ix-004': [
    { id: 'm15', interaction_id: 'ix-004', role: 'user', content: 'Hi, I need to change my booking dates for the Sea Pearl hotel.', created_at: isoMinutesAgo(3), metadata: { sentiment: 'neutral' } },
    { id: 'm16', interaction_id: 'ix-004', role: 'assistant', content: 'Sure. Please share your booking reference.', created_at: isoMinutesAgo(2.8) },
    { id: 'm17', interaction_id: 'ix-004', role: 'user', content: 'It is BK-2024-7821.', created_at: isoMinutesAgo(2.5), metadata: { sentiment: 'neutral' } },
    { id: 'm18', interaction_id: 'ix-004', role: 'tool', content: 'Fetching booking BK-2024-7821...', created_at: isoMinutesAgo(2.3), metadata: { tool_name: 'booking_lookup' } },
    { id: 'm19', interaction_id: 'ix-004', role: 'assistant', content: 'Found it. What new dates do you want?', created_at: isoMinutesAgo(2) },
  ],
};

// ========================================
// MOCK QUICK ACTIONS
// ========================================

export const mockQuickActions: QuickAction[] = [
  { id: 1, label: 'Offer 10% Discount', directive_text: 'Offer the customer a 10% discount to resolve their issue.', hotkey: '1' },
  { id: 2, label: 'Apologize Sincerely', directive_text: 'Apologize sincerely for the inconvenience.', hotkey: '2' },
  { id: 3, label: 'Escalate Politely', directive_text: 'Escalate politely to a specialist.', hotkey: '3' },
  { id: 4, label: 'Wrap Up', directive_text: 'Thank customer and confirm nothing else needed.', hotkey: '4' },
];

// ========================================
// HELPER: Get Focus Model
// ========================================

export function getMockFocusModel(interactionId: string): FocusModel | null {
  const row = mockFleetRows.find((r) => r.interaction_id === interactionId);
  if (!row) return null;

  const allMessages = mockMessages[interactionId] || [];
  const ninetySecondsAgo = now - 90_000;

  const messagesLast90s = allMessages.filter(
    (m) => new Date(m.created_at).getTime() >= ninetySecondsAgo
  );

  return {
    row,
    messages_last_90s: messagesLast90s,
    messages_full: allMessages,
    case_summary: row.case?.case_id
      ? {
          subject: row.thread?.topic_label || 'No subject',
          rolling_summary: 'Customer issue in progress.',
          key_facts: {
            case_type: row.case.case_type,
            external_ref: row.case.external_ref,
            case_age: row.case.opened_at_ms ? formatAgeShort(row.case.opened_at_ms) : undefined,
          },
        }
      : undefined,
    quick_actions: mockQuickActions,
  };
}

// ========================================
// HELPER: Authenticate
// ========================================

export function mockAuthenticate(email: string, password: string): User | null {
  const user = mockUsers.find((u) => u.email === email);
  if (user && password.length >= 4) return user;
  return null;
}
