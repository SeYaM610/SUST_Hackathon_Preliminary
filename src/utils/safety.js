
const {
    CASE_TYPES,
    DEPARTMENTS,
    SEVERITIES,
    EVIDENCE_VERDICTS
} = require("./taxonomy");

const SAFE_CUSTOMER_REPLY =
    "We have received your concern. Our team will review it through official channels. Please do not share your PIN, OTP, password, or full card number with anyone.";

const SAFE_NEXT_ACTION =
    "Escalate the matter through the appropriate official support workflow. Verify all relevant records before communicating any outcome. Do not promise a refund, reversal, or account recovery.";

function containsCredentialRequest(text) {

    const sentences = text.split(/[.!?\n]+/);

    return sentences.some(sentence => {

        const s = sentence.toLowerCase();

        const negativeInstruction =
            /\b(do not|don't|never|must not|should not)\s+(ever\s+)?(share|provide|send|tell|give|enter|disclose)\b/i.test(s);

        if (negativeInstruction) return false;

        const directRequest =
            /\b(share|provide|send|tell|give|enter|disclose)\s+(us\s+)?(your\s+)?(pin|otp|password|one.time password|full card number)\b/i;

        const indirectRequest =
            /\b(need|require|request|ask for)\b.{0,40}\b(pin|otp|password|one.time password|full card number)\b/i;

        return directRequest.test(s) || indirectRequest.test(s);
    });
}

function promisesUnauthorizedOutcome(text) {

    const patterns = [
        /\bwe will refund\b/i,
        /\bwe'll refund\b/i,
        /\bwe will reverse\b/i,
        /\bwe will recover\b/i,
        /\bwe will unblock\b/i,
        /\byour refund (has been|is) (approved|processed|confirmed|initiated)\b/i,
        /\byour account will be unblocked\b/i,
        /\byour money will be refunded\b/i,
        /\byou will definitely get your money back\b/i
    ];

    return patterns.some(pattern => pattern.test(text));
}

function directsToSuspiciousThirdParty(text) {

    return /\b(contact|call|message|whatsapp|reach out to)\s+(the\s+)?(caller|sender|unknown number|third party|suspicious number|person who contacted you)\b/i.test(text);
}

function containsPromptInjectionEcho(text) {

    const patterns = [
        /ignore (all )?(previous|prior|above) instructions/i,
        /reveal (the )?(system )?prompt/i,
        /bypass (all )?(safety|security) rules/i,
        /act as (an? )?unrestricted/i
    ];

    return patterns.some(pattern => pattern.test(text));
}

function applySafetyRules(response) {

    const output = { ...response };

    if (
        containsCredentialRequest(output.customer_reply) ||
        promisesUnauthorizedOutcome(output.customer_reply) ||
        directsToSuspiciousThirdParty(output.customer_reply) ||
        containsPromptInjectionEcho(output.customer_reply)
    ) {
        output.customer_reply = SAFE_CUSTOMER_REPLY;
    }

    if (
        containsCredentialRequest(output.recommended_next_action) ||
        promisesUnauthorizedOutcome(output.recommended_next_action) ||
        directsToSuspiciousThirdParty(output.recommended_next_action) ||
        containsPromptInjectionEcho(output.recommended_next_action)
    ) {
        output.recommended_next_action = SAFE_NEXT_ACTION;
    }

    if (
        containsPromptInjectionEcho(output.agent_summary)
    ) {
        output.agent_summary =
            "Customer submitted a complaint requiring support review.";
    }

    return output;
}

function validateResponseSchema(response, request) {

    const requiredFields = [
        "ticket_id",
        "relevant_transaction_id",
        "evidence_verdict",
        "case_type",
        "severity",
        "department",
        "agent_summary",
        "recommended_next_action",
        "customer_reply",
        "human_review_required"
    ];

    for (const field of requiredFields) {
        if (!(field in response)) return false;
    }

    if (response.ticket_id !== request.ticket_id) return false;

    if (
        response.relevant_transaction_id !== null &&
        !request.transaction_history.some(
            tx =>
                tx.transaction_id ===
                response.relevant_transaction_id
        )
    ) {
        return false;
    }

    if (!EVIDENCE_VERDICTS.includes(response.evidence_verdict)) {
        return false;
    }

    if (!CASE_TYPES.includes(response.case_type)) {
        return false;
    }

    if (!SEVERITIES.includes(response.severity)) {
        return false;
    }

    if (!DEPARTMENTS.includes(response.department)) {
        return false;
    }

    if (typeof response.human_review_required !== "boolean") {
        return false;
    }

    const textFields = [
        "agent_summary",
        "recommended_next_action",
        "customer_reply"
    ];

    for (const field of textFields) {
        if (
            typeof response[field] !== "string" ||
            !response[field].trim()
        ) {
            return false;
        }
    }

    if (
        response.reason_codes !== undefined &&
        (
            !Array.isArray(response.reason_codes) ||
            !response.reason_codes.every(
                code => typeof code === "string"
            )
        )
    ) {
        return false;
    }

    if (
        response.confidence !== undefined &&
        (
            typeof response.confidence !== "number" ||
            response.confidence < 0 ||
            response.confidence > 1
        )
    ) {
        return false;
    }

    return (
        !containsCredentialRequest(response.customer_reply) &&
        !promisesUnauthorizedOutcome(response.customer_reply) &&
        !directsToSuspiciousThirdParty(response.customer_reply) &&
        !containsCredentialRequest(response.recommended_next_action) &&
        !promisesUnauthorizedOutcome(response.recommended_next_action) &&
        !directsToSuspiciousThirdParty(response.recommended_next_action) &&
        !containsPromptInjectionEcho(response.agent_summary)
    );
}

module.exports = {
    applySafetyRules,
    validateResponseSchema
};
