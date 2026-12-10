
const {
    CASE_DEPARTMENT_MAP
} = require("../utils/taxonomy");

function classifyCase(request, signals, evidenceVerdict, match) {

    const caseType = signals.caseType;

    const amount =
        signals.amount ?? match.transaction?.amount ?? 0;

    const threshold = Number(
        process.env.HIGH_VALUE_THRESHOLD_BDT || 10000
    );

    const highValue =
        Number.isFinite(threshold) &&
        threshold > 0 &&
        amount >= threshold;

    const suspicious =
        caseType === "phishing_or_social_engineering";

    const dispute =
        caseType === "wrong_transfer" ||
        caseType === "duplicate_payment" ||
        (
            caseType === "refund_request" &&
            evidenceVerdict === "inconsistent"
        );

    const requiresTransactionEvidence = [
        "wrong_transfer",
        "payment_failed",
        "duplicate_payment",
        "merchant_settlement_delay",
        "agent_cash_in_issue",
        "refund_request"
    ].includes(caseType);

    const ambiguous =
        requiresTransactionEvidence &&
        evidenceVerdict === "insufficient_data";

    let severity = "low";

    if (
        suspicious &&
        signals.credentialsCompromised
    ) {
        severity = "critical";
    }
    else if (
        suspicious ||
        dispute ||
        highValue ||
        evidenceVerdict === "inconsistent"
    ) {
        severity = "high";
    }
    else if (caseType !== "other") {
        severity = "medium";
    }

    const humanReviewRequired =
        dispute ||
        suspicious ||
        highValue ||
        ambiguous;

    let department = CASE_DEPARTMENT_MAP[caseType];

    if (caseType === "refund_request" && dispute) {
        department = "dispute_resolution";
    }

    const reasonCodes = [caseType];

    if (match.transaction) {
        reasonCodes.push("transaction_match");
    } else {
        reasonCodes.push("no_confident_transaction_match");
    }

    reasonCodes.push(`evidence_${evidenceVerdict}`);

    if (highValue) {
        reasonCodes.push("high_value_transaction");
    }

    if (signals.credentialsCompromised) {
        reasonCodes.push("credentials_reported_compromised");
    }

    if (ambiguous) {
        reasonCodes.push("ambiguous_evidence");
    }

    if (humanReviewRequired) {
        reasonCodes.push("human_review_required");
    }

    return {
        caseType,
        severity,
        department,
        humanReviewRequired,
        reasonCodes
    };
}

module.exports = {
    classifyCase
};
