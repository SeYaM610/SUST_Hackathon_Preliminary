const ALLOWED_LANGUAGES = ["en", "bn", "mixed"];

const ALLOWED_CHANNELS = [
    "in_app_chat",
    "call_center",
    "email",
    "merchant_portal",
    "field_agent"
];

const ALLOWED_USER_TYPES = [
    "customer",
    "merchant",
    "agent",
    "unknown"
];

const TRANSACTION_TYPES = [
    "transfer",
    "payment",
    "cash_in",
    "cash_out",
    "settlement",
    "refund"
];

const TRANSACTION_STATUSES = [
    "completed",
    "failed",
    "pending",
    "reversed"
];

const EVIDENCE_VERDICTS = [
    "consistent",
    "inconsistent",
    "insufficient_data"
];

const CASE_TYPES = [
    "wrong_transfer",
    "payment_failed",
    "refund_request",
    "duplicate_payment",
    "merchant_settlement_delay",
    "agent_cash_in_issue",
    "phishing_or_social_engineering",
    "other"
];

const SEVERITIES = [
    "low",
    "medium",
    "high",
    "critical"
];

const DEPARTMENTS = [
    "customer_support",
    "dispute_resolution",
    "payments_ops",
    "merchant_operations",
    "agent_operations",
    "fraud_risk"
];

const CASE_DEPARTMENT_MAP = {
    wrong_transfer: "dispute_resolution",
    payment_failed: "payments_ops",
    refund_request: "customer_support",
    duplicate_payment: "payments_ops",
    merchant_settlement_delay: "merchant_operations",
    agent_cash_in_issue: "agent_operations",
    phishing_or_social_engineering: "fraud_risk",
    other: "customer_support"
};

module.exports = {
    ALLOWED_LANGUAGES,
    ALLOWED_CHANNELS,
    ALLOWED_USER_TYPES,
    CASE_TYPES,
    DEPARTMENTS,
    SEVERITIES,
    EVIDENCE_VERDICTS,
    TRANSACTION_TYPES,
    TRANSACTION_STATUSES,
    CASE_DEPARTMENT_MAP
};
