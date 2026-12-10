
const EXPECTED_TYPES = {
    wrong_transfer: ["transfer"],
    payment_failed: ["payment"],
    duplicate_payment: ["payment"],
    merchant_settlement_delay: ["settlement"],
    agent_cash_in_issue: ["cash_in"],
    refund_request: ["payment", "transfer", "cash_in", "cash_out"],
    phishing_or_social_engineering: [],
    other: []
};

function normalizeCounterparty(value) {
    const text = String(value || "").trim();

    const digits = text.replace(/\D/g, "");

    if (digits.startsWith("880") && digits.length === 13) {
        return "0" + digits.slice(3);
    }

    // Preserve non-phone IDs such as merchant IDs.
    return digits.length >= 8
        ? digits
        : text.toLowerCase();
}

function sameCounterparty(a, b) {
    return normalizeCounterparty(a) ===
        normalizeCounterparty(b);
}

function findRelevantTransaction(signals, history = []) {

    // Explicitly mentioned transaction ID has priority.
    if (signals.transactionId) {

        const tx = history.find(
            item =>
                item.transaction_id.toLowerCase() ===
                signals.transactionId.toLowerCase()
        );

        return {
            transaction: tx || null,
            duplicateCount: 1,
            matchedBy: tx ? ["transaction_id"] : []
        };
    }

    const expectedTypes =
        EXPECTED_TYPES[signals.caseType] || [];

    const candidates = history
        .filter(tx =>
            expectedTypes.length === 0 ||
            expectedTypes.includes(tx.type)
        )
        .map(tx => {

            let score = 0;
            const matchedBy = [];

            if (
                expectedTypes.length > 0 &&
                expectedTypes.includes(tx.type)
            ) {
                score += 2;
                matchedBy.push("transaction_type");
            }

            if (
                signals.amount !== null &&
                Math.abs(tx.amount - signals.amount) < 0.01
            ) {
                score += 4;
                matchedBy.push("amount");
            }

            if (
                signals.counterparty &&
                sameCounterparty(
                    tx.counterparty,
                    signals.counterparty
                )
            ) {
                score += 4;
                matchedBy.push("counterparty");
            }

            return {
                transaction: tx,
                score,
                matchedBy
            };
        })
        .filter(candidate => candidate.score > 0);

    candidates.sort((a, b) => b.score - a.score);

    if (!candidates.length) {
        return {
            transaction: null,
            duplicateCount: 0,
            matchedBy: []
        };
    }

    const best = candidates[0];
    const second = candidates[1];

    // Do not arbitrarily choose between equally good matches.
    if (
        second &&
        best.score === second.score
    ) {
        return {
            transaction: null,
            duplicateCount: 0,
            matchedBy: []
        };
    }

    // If only one transaction of the expected type exists,
    // it can be a candidate even without an amount or counterparty.
    if (
        best.score === 2 &&
        candidates.length > 1
    ) {
        return {
            transaction: null,
            duplicateCount: 0,
            matchedBy: []
        };
    }

    const selected = best.transaction;

    // Detect possible duplicate payments.
    let duplicateCount = 1;

    if (
        signals.caseType === "duplicate_payment" &&
        signals.amount !== null
    ) {
        duplicateCount = history.filter(tx =>
            tx.type === "payment" &&
            Math.abs(tx.amount - signals.amount) < 0.01 &&
            (
                !signals.counterparty ||
                sameCounterparty(
                    tx.counterparty,
                    signals.counterparty
                )
            )
        ).length;
    }

    return {
        transaction: selected,
        duplicateCount,
        matchedBy: best.matchedBy
    };
}

function evaluateEvidence(caseType, match) {

    const tx = match.transaction;

    if (!tx) {
        return "insufficient_data";
    }

    switch (caseType) {

        case "wrong_transfer":

            if (tx.status === "completed") {
                return "consistent";
            }

            if (
                tx.status === "failed" ||
                tx.status === "reversed"
            ) {
                return "inconsistent";
            }

            return "insufficient_data";


        case "payment_failed":

            if (tx.status === "failed") {
                return "consistent";
            }

            if (tx.status === "completed") {
                return "inconsistent";
            }

            return "insufficient_data";


        case "duplicate_payment":

            return match.duplicateCount >= 2
                ? "consistent"
                : "insufficient_data";


        case "merchant_settlement_delay":

            if (
                tx.status === "pending" ||
                tx.status === "failed" ||
                tx.status === "reversed"
            ) {
                return "consistent";
            }

            if (tx.status === "completed") {
                return "inconsistent";
            }

            return "insufficient_data";


        case "agent_cash_in_issue":

            if (
                tx.status === "pending" ||
                tx.status === "failed" ||
                tx.status === "reversed"
            ) {
                return "consistent";
            }

            return "insufficient_data";


        case "refund_request":
        case "phishing_or_social_engineering":
        case "other":
        default:
            return "insufficient_data";
    }
}

module.exports = {
    findRelevantTransaction,
    evaluateEvidence
};
