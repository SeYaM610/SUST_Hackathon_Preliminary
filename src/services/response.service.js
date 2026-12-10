
function buildAgentSummary(caseType, match, evidenceVerdict) {

    const summaries = {
        wrong_transfer:
            "Customer reports a transfer to an unintended recipient.",

        payment_failed:
            "Customer reports a failed payment and possible balance deduction.",

        refund_request:
            "Customer is requesting a refund.",

        duplicate_payment:
            "Customer reports a possible duplicate payment.",

        merchant_settlement_delay:
            "Merchant reports a delayed or missing settlement.",

        agent_cash_in_issue:
            "Customer reports an agent cash-in issue.",

        phishing_or_social_engineering:
            "Customer reports suspicious communication or possible social engineering.",

        other:
            "Customer has submitted a general support complaint."
    };

    let summary = summaries[caseType];

    if (match.transaction) {
        summary +=
            ` Matching transaction: ${match.transaction.transaction_id}, status: ${match.transaction.status}.`;
    } else {
        summary +=
            " No confident matching transaction was found in the supplied history.";
    }

    summary += ` Evidence verdict: ${evidenceVerdict}.`;

    if (caseType === "wrong_transfer" && match.transaction) {
        summary +=
            " The history confirms the transfer record but does not independently verify the recipient's identity.";
    }

    return summary;
}

function buildNextAction(caseType, match) {

    const txId = match.transaction
        ? ` (${match.transaction.transaction_id})`
        : "";

    const actions = {

        wrong_transfer:
            `Escalate to dispute resolution. Verify the recipient and transfer details${txId} using approved internal records. Do not promise a reversal.`,

        payment_failed:
            `Review the payment status and corresponding balance records${txId}. Follow the approved reversal process only if eligible.`,

        refund_request:
            "Review the original transaction and applicable refund policy. Do not confirm a refund before verification and authorization.",

        duplicate_payment:
            `Compare the suspected payments${txId} against the payment and merchant records. Escalate any discrepancy to dispute resolution or payments operations.`,

        merchant_settlement_delay:
            `Check the settlement batch, expected settlement window, and merchant ledger${txId}. Escalate unresolved discrepancies to merchant operations.`,

        agent_cash_in_issue:
            `Verify the agent cash-in record and customer ledger${txId} through the approved agent-operations workflow.`,

        phishing_or_social_engineering:
            "Escalate to fraud risk. Follow approved account-protection procedures and direct the customer to official support channels only.",

        other:
            "Review the complaint and route it to customer support for further clarification through official channels."
    };

    return actions[caseType];
}

function buildCustomerReply(caseType, language, match) {

    const txReference = match.transaction
        ? ` regarding transaction ${match.transaction.transaction_id}`
        : "";

    if (language === "bn") {

        const replies = {

            wrong_transfer:
                "আপনার ভুল নম্বরে টাকা পাঠানোর অভিযোগটি আমরা পেয়েছি। আমাদের টিম বিষয়টি পর্যালোচনা করবে। অনুগ্রহ করে কারও সঙ্গে আপনার PIN, OTP বা পাসওয়ার্ড শেয়ার করবেন না।",

            payment_failed:
                "আপনার পেমেন্ট সংক্রান্ত অভিযোগটি আমরা পেয়েছি। বিষয়টি যাচাই করা হবে। প্রযোজ্য হলে নির্ধারিত অফিসিয়াল প্রক্রিয়ায় ব্যবস্থা নেওয়া হবে।",

            refund_request:
                "আপনার রিফান্ড সংক্রান্ত অনুরোধটি আমরা পেয়েছি। যাচাই শেষে প্রযোজ্য হলে অফিসিয়াল প্রক্রিয়ায় ব্যবস্থা নেওয়া হবে।",

            duplicate_payment:
                "একই পেমেন্ট একাধিকবার হওয়ার অভিযোগটি আমরা পেয়েছি। আমাদের টিম লেনদেনগুলো পর্যালোচনা করবে।",

            merchant_settlement_delay:
                "আপনার সেটেলমেন্ট সংক্রান্ত অভিযোগটি আমরা পেয়েছি। আমাদের টিম বিষয়টি পর্যালোচনা করবে।",

            agent_cash_in_issue:
                "এজেন্টের মাধ্যমে টাকা জমা সংক্রান্ত অভিযোগটি আমরা পেয়েছি। বিষয়টি যাচাই করা হবে।",

            phishing_or_social_engineering:
                "সন্দেহজনক যোগাযোগের বিষয়টি জানানোর জন্য ধন্যবাদ। আপনার PIN, OTP বা পাসওয়ার্ড কাউকে দেবেন না। শুধুমাত্র অফিসিয়াল সাপোর্ট চ্যানেল ব্যবহার করুন।",

            other:
                "আপনার অভিযোগটি আমরা পেয়েছি। আমাদের সাপোর্ট টিম বিষয়টি পর্যালোচনা করবে।"
        };

        return replies[caseType] +
            " অনুগ্রহ করে আপনার PIN, OTP বা পাসওয়ার্ড কারও সঙ্গে শেয়ার করবেন না।";
    }

    const replies = {

        wrong_transfer:
            `We have received your concern${txReference}. Our team will review the transfer through the official process. Please do not share your PIN, OTP, or password with anyone.`,

        payment_failed:
            `We have received your report about the failed payment${txReference}. The available transaction details will be reviewed. Any eligible amount will be handled through official channels after verification. Please do not share your PIN, OTP, or password.`,

        refund_request:
            "We have received your refund request. Our team will review the transaction and applicable policy. Any eligible amount will be handled through official channels after verification.",

        duplicate_payment:
            `We have received your report about a possible duplicate payment${txReference}. Our team will review the transaction records. Please do not share your PIN, OTP, or password with anyone.`,

        merchant_settlement_delay:
            "We have received your settlement-related concern. Our merchant operations team will review the available records.",

        agent_cash_in_issue:
            "We have received your cash-in complaint. Our team will review the available agent and transaction records.",

        phishing_or_social_engineering:
            "Thank you for reporting this suspicious communication. Please do not share your PIN, OTP, or password with anyone. Stop engaging with the suspicious caller or message and use official support channels only.",

        other:
            "We have received your complaint. Our support team will review the matter. Please use official support channels for further communication."
    };

    return replies[caseType];
}

function buildResponse(
    request,
    signals,
    match,
    evidenceVerdict,
    classification
) {

    return {

        ticket_id: request.ticket_id,

        relevant_transaction_id:
            match.transaction
                ? match.transaction.transaction_id
                : null,

        evidence_verdict: evidenceVerdict,

        case_type: classification.caseType,

        severity: classification.severity,

        department: classification.department,

        agent_summary: buildAgentSummary(
            classification.caseType,
            match,
            evidenceVerdict
        ),

        recommended_next_action: buildNextAction(
            classification.caseType,
            match
        ),

        customer_reply: buildCustomerReply(
            classification.caseType,
            signals.language || "en",
            match
        ),

        human_review_required:
            classification.humanReviewRequired,

        reason_codes: classification.reasonCodes
    };
}

module.exports = {
    buildResponse
};
