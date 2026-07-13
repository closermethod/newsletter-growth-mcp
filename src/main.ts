#!/usr/bin/env node
/**
 * Newsletter Growth MCP Server v1.0
 * By Elisabeth Hitz — growth loops, welcome sequences, and monetization
 * readiness for the only audience you actually own.
 *
 * 6 tools for AI agents helping creators and operators build a list that
 * pays: growth loop selection, welcome-sequence architecture, subject-line
 * auditing, list-metric interpretation, and a monetization-readiness read.
 *
 * The premise: platform followers are rented, the list is owned. Every
 * platform strategy that doesn't end in an email address is building on
 * someone else's land.
 *
 * DISCLAIMER: Structured frameworks from documented email practice. Author
 * runs paid per-click newsletter sponsorships on her own list; thresholds
 * are practitioner ranges, not guarantees. Not legal advice (CAN-SPAM/GDPR).
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";

// =====================================================
// SERVER METADATA
// =====================================================
const MCP_META = {
  server: "newsletter-growth-mcp",
  version: "1.0.0",
  last_verified: "2026-Q3",
  author: "Elisabeth Hitz",
  homepage: "https://elisabethhitz.com",
  github: "https://github.com/closermethod/newsletter-growth-mcp",
  family_note: "Part of the closermethod MCP family. Pairs with creator-deals-mcp (sponsorship deal terms) and outreach-deliverability-mcp (inbox placement).",
  practitioner_note: "Author monetizes her own list with per-click sponsorships; engagement thresholds below are the ones sponsors actually pay on."
} as const;

// =====================================================
// GROWTH LOOPS
// =====================================================
const GROWTH_LOOPS: Record<string, any> = {
  lead_magnet: {
    mechanism: "Specific artifact (swipe file, template, calculator) gated by email, promoted where your reach already is.",
    when_it_wins: "You have platform reach and zero list. Highest-converting cold loop there is.",
    execution_rules: ["The magnet solves ONE sharp problem in under 10 minutes of the subscriber's time", "Artifact-named CTAs ('the 5 pitches') double vague ones ('my free guide')", "Deliver instantly AND by email — the email trains the open habit"],
    failure_mode: "A magnet broader than your paid offer. It attracts an audience your product can't serve."
  },
  social_repurpose: {
    mechanism: "Platform content ends with the artifact CTA; newsletter expands what the short-form opened.",
    when_it_wins: "Consistent short-form output already exists. Zero extra content cost.",
    execution_rules: ["One CTA per piece, artifact-first", "The newsletter must deliver MORE than the video did, or the loop dies at one issue"],
    failure_mode: "Reposting the same content to the list. Subscribers came for depth; give them the director's cut."
  },
  cross_promo: {
    mechanism: "Newsletter swap: you recommend theirs, they recommend yours. Audience-adjacent, not audience-identical.",
    when_it_wins: "500+ engaged subscribers (enough to offer real value back).",
    execution_rules: ["Swap with lists your size ±2x — asymmetric swaps breed resentment", "Write their blurb in YOUR voice; house-voice recs out-convert pasted copy", "Track with distinct links; a swap that sends 5 clicks isn't a channel"],
    failure_mode: "Swapping with audience-identical lists (you share subscribers already) instead of adjacent ones."
  },
  referral: {
    mechanism: "Subscribers earn artifacts for referrals (1 referral = X, 5 = Y).",
    when_it_wins: "1k+ engaged list with a strong content promise. Below that, the math rarely moves.",
    execution_rules: ["Rewards are content artifacts (vault access, swipe files), not merch", "First reward at ONE referral — friction kills referral programs more than reward quality"],
    failure_mode: "Launching it too early and reading the silence as failure. It's a multiplier, not a starter."
  },
  sponsorship_swap: {
    mechanism: "Free ad slot in yours for a slot in theirs — the paid-sponsorship mechanic used as a growth trade.",
    when_it_wins: "You already run a sponsor slot format and can trade inventory instead of cash.",
    execution_rules: ["Same placement quality you'd sell — burying trades teaches partners you bury sponsors", "Trade with lists whose readers match your WHO, not just whose size matches"],
    failure_mode: "Treating it as filler. Every slot trains readers whether slots are worth reading."
  }
};

// =====================================================
// WELCOME SEQUENCE ARCHITECTURE
// =====================================================
const WELCOME_SEQUENCE = {
  why: "The welcome sequence earns the open habit while attention is highest (email 1 open rates run 2-3x normal). Skipping it wastes the hottest attention you'll ever get from a subscriber.",
  shape: [
    { email: 1, timing: "instant", job: "DELIVER the promised artifact + one-line who you are + set the cadence expectation. Nothing else. No pitch.", subject_shape: "Your [artifact name] is here" },
    { email: 2, timing: "day 1", job: "RECEIPT story: the strongest proof behind why you're worth reading. Story format, one lesson.", subject_shape: "How [specific result] actually happened" },
    { email: 3, timing: "day 3", job: "QUICK WIN: one immediately usable tactic. Establishes 'opening = getting value'.", subject_shape: "[Specific tactic] in [timeframe]" },
    { email: 4, timing: "day 5", job: "SEGMENT: ask one question or offer two artifact paths — the reply/click tells you who they are.", subject_shape: "Quick question" },
    { email: 5, timing: "day 7", job: "SOFT OFFER: the paid thing, framed as the obvious next step for the segment that engaged. One CTA.", subject_shape: "If [magnet] helped, this is the full version" },
    { email: 6, timing: "day 10", job: "CLOSE THE LOOP: last-call framing on the offer + fold into the regular cadence. Honest scarcity only.", subject_shape: "Last note on [offer]" }
  ],
  rules: ["One job per email — a delivery email that also pitches does neither", "Plain text over designed templates for creator lists; it reads personal and dodges promo tabs", "Every email replies-welcome; replies are deliverability gold and segment data"]
};

// =====================================================
// SUBJECT LINE AUDIT
// =====================================================
const SUBJECT_SPAM = ["free!!!", "act now", "limited time", "100% free", "cash", "winner", "urgent", "$$", "!!!", "don't miss", "last chance", "guaranteed"];

function auditSubjectLine(subject: string) {
  const issues: any[] = [];
  if (subject.length > 55) issues.push({ rule: "length", detail: `${subject.length} chars — mobile clients truncate around ~40-55. Front-load the hook.` });
  if (subject.length < 15) issues.push({ rule: "too_short", detail: "Under ~15 chars rarely carries a curiosity hook. Short works only when the word itself is loaded.", severity: "consider" });
  if ((subject.match(/[A-Z]{4,}/g) || []).length) issues.push({ rule: "all_caps", detail: "ALL-CAPS words raise spam scoring and read as shouting." });
  if ((subject.match(/!/g) || []).length > 1) issues.push({ rule: "exclamations", detail: "Multiple exclamation marks: spam signal." });
  for (const w of SUBJECT_SPAM) { if (subject.toLowerCase().includes(w)) { issues.push({ rule: "spam_phrase", detail: `"${w}" pattern-matches promo filters.` }); break; } }
  if (/^(re:|fwd:)/i.test(subject.trim())) issues.push({ rule: "fake_thread", detail: "Fake Re:/Fwd: is deceptive and filter-flagged." });
  const hasSpecific = /\d/.test(subject) || /"[^"]+"/.test(subject);
  if (!hasSpecific) issues.push({ rule: "specificity", detail: "No number or quoted specific. Not mandatory, but specifics lift opens on value-promise subjects.", severity: "consider" });
  return {
    verdict: issues.filter(i => i.severity !== "consider").length === 0 ? "PASS" : "NEEDS WORK",
    char_count: subject.length,
    issues,
    principle: "The subject sells the open, the first line sells the read, the content sells the next open. Never spend trust the content can't repay."
  };
}

// =====================================================
// LIST METRICS
// =====================================================
const METRIC_READS: Record<string, any> = {
  open_rate: {
    healthy: "40-60% for small creator lists (post-privacy inflation included); 30-40% acceptable at scale",
    warning: "<30% on a sub-5k list = content promise drift or deliverability trouble",
    diagnostic: "Falling opens with stable clicks = counting artifact; falling opens AND clicks = content or inbox placement. Check both before rewriting subjects."
  },
  click_rate: {
    healthy: "3-8% per send on engaged creator lists; the metric sponsors actually buy",
    warning: "<1.5% = links buried, too many links, or content-audience drift",
    diagnostic: "One primary link per send lifts CTR more than better copy. Position beats persuasion."
  },
  growth_rate: {
    healthy: "5-10%/month net while actively running a loop; spikes follow lead-magnet pushes",
    warning: "Net-negative months = unsubscribe problem (promise drift) or dead acquisition, different fixes",
    diagnostic: "Always read growth NET of unsubs. 500 in + 400 out is churn, not growth."
  },
  unsubscribe_rate: {
    healthy: "<0.5% per send; spikes after off-promise sends are information, not disaster",
    warning: ">1% per send repeatedly = the content promise and the sends have diverged",
    diagnostic: "Unsubs after a launch sequence are the cost of selling; unsubs after value sends are a promise problem."
  },
  reply_rate: {
    healthy: "Any consistent replies at all — most lists get none. Replies are deliverability gold and segment data",
    warning: "Zero replies ever = broadcast-shaped content with no reply hooks",
    diagnostic: "Ask ONE answerable question per send. Reply volume follows question quality."
  }
};

// =====================================================
// MONETIZATION READINESS
// =====================================================
function monetizationRead(subscribers: number, open_rate?: number, click_rate?: number) {
  const paths: any[] = [];
  const opens = open_rate ?? 0, clicks = click_rate ?? 0;
  if (subscribers >= 200 && opens >= 35) paths.push({ path: "own_product", readiness: "READY", note: "Your own offer monetizes engagement, not size. A 200-person list at 40%+ opens can sell a first product. This is the highest-margin path and the one you control." });
  else paths.push({ path: "own_product", readiness: "BUILD FIRST", note: "Under ~200 engaged subscribers, sell 1:1 or presell to validate instead of launching to silence." });
  if (subscribers >= 500 && clicks >= 3) paths.push({ path: "per_click_sponsorships", readiness: "READY", note: "Per-click sponsor networks pay on engagement, not list size. A niche 500-person list with 5%+ CTR earns real money per send. Negotiate placement + rewrite sponsor blurbs in your voice." });
  else paths.push({ path: "per_click_sponsorships", readiness: subscribers >= 500 ? "FIX CTR FIRST" : "GROW FIRST", note: "Per-click pays on clicks; below ~3% CTR the math disappoints. Fix link architecture before selling slots." });
  if (subscribers >= 2000 && opens >= 35) paths.push({ path: "flat_rate_placements", readiness: "READY", note: "Direct flat-fee sponsors typically enter around 2k+ engaged. Price on opens x niche density, never raw list size. Keep a rate floor." });
  else paths.push({ path: "flat_rate_placements", readiness: "NOT YET", note: "Flat-fee sponsors buy predictable reach; under ~2k engaged, per-click and own-product pay better." });
  return {
    input: { subscribers, open_rate, click_rate },
    paths,
    sequencing: "Own product → per-click sponsorships → flat placements. Most creators run them stacked, not sequentially exclusive.",
    core_rule: "Engagement monetizes; size impresses. A 520-person list at 43% opens out-earns a 10k list at 12%."
  };
}

// =====================================================
// MCP SERVER
// =====================================================
const server = new Server({ name: "newsletter-growth-mcp", version: "1.0.0" }, { capabilities: { tools: {} } });

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "get_growth_loop",
      description: "Get a newsletter growth loop with mechanism, when it wins, execution rules, and failure mode. Loops: lead_magnet, social_repurpose, cross_promo, referral, sponsorship_swap. Omit for all loops + selection logic.",
      inputSchema: { type: "object", properties: { loop: { type: "string", enum: Object.keys(GROWTH_LOOPS) } } }
    },
    {
      name: "get_welcome_sequence",
      description: "The 6-email welcome sequence architecture: per-email job, timing, and subject shape (deliver → receipt → quick win → segment → soft offer → close), plus the one-job-per-email rules.",
      inputSchema: { type: "object", properties: {} }
    },
    {
      name: "audit_subject_line",
      description: "Audit an email subject line: mobile truncation length, all-caps, spam phrases, fake Re:/Fwd:, specificity. Returns PASS/NEEDS WORK.",
      inputSchema: { type: "object", properties: { subject: { type: "string" } }, required: ["subject"] }
    },
    {
      name: "interpret_list_metric",
      description: "Interpret a list metric against practitioner ranges: open_rate, click_rate, growth_rate, unsubscribe_rate, reply_rate. Returns healthy range, warning threshold, and the diagnostic.",
      inputSchema: { type: "object", properties: { metric: { type: "string", enum: Object.keys(METRIC_READS) } }, required: ["metric"] }
    },
    {
      name: "get_monetization_readiness",
      description: "Given subscriber count (and optionally open/click rates as percents), returns readiness verdicts for the three monetization paths: own product, per-click sponsorships, flat-rate placements, with sequencing. Engagement monetizes; size impresses.",
      inputSchema: {
        type: "object",
        properties: {
          subscribers: { type: "number", description: "Current list size" },
          open_rate: { type: "number", description: "Optional: average open rate percent" },
          click_rate: { type: "number", description: "Optional: average click rate percent" }
        },
        required: ["subscribers"]
      }
    },
    {
      name: "get_full_pack",
      description: "The complete newsletter library in one payload: growth loops, welcome sequence, metric reads.",
      inputSchema: { type: "object", properties: {} }
    }
  ]
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  const a = args as any;
  const wrap = (obj: any) => ({ content: [{ type: "text" as const, text: JSON.stringify({ ...obj, _meta: MCP_META }, null, 2) }] });

  if (name === "get_growth_loop") {
    if (a.loop) {
      const l = GROWTH_LOOPS[a.loop];
      if (!l) return wrap({ error: "Unknown loop. See enum." });
      return wrap({ loop: a.loop, ...l });
    }
    return wrap({ selection_logic: "Reach but no list → lead_magnet. Output but no depth channel → social_repurpose. 500+ engaged → add cross_promo. 1k+ → consider referral. Selling slots already → sponsorship_swap.", loops: GROWTH_LOOPS });
  }
  if (name === "get_welcome_sequence") return wrap(WELCOME_SEQUENCE);
  if (name === "audit_subject_line") {
    if (!a.subject) return wrap({ error: "Provide the subject line as 'subject'." });
    return wrap(auditSubjectLine(a.subject));
  }
  if (name === "interpret_list_metric") {
    const m = METRIC_READS[a.metric];
    if (!m) return wrap({ error: "Unknown metric. See enum." });
    return wrap({ metric: a.metric, ...m });
  }
  if (name === "get_monetization_readiness") {
    if (typeof a.subscribers !== "number") return wrap({ error: "Provide 'subscribers' as a number." });
    return wrap(monetizationRead(a.subscribers, a.open_rate, a.click_rate));
  }
  if (name === "get_full_pack") {
    return wrap({
      pack: "Newsletter Growth MCP — Complete Library v1.0",
      author: "Elisabeth Hitz",
      modules: { growth_loops: GROWTH_LOOPS, welcome_sequence: WELCOME_SEQUENCE, metric_reads: METRIC_READS }
    });
  }
  return wrap({ error: "Unknown tool" });
});

const transport = new StdioServerTransport();
await server.connect(transport);
