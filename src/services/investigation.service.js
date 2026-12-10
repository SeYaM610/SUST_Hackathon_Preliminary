
const {
    analyzeComplaint
} = require("./complaint.service");

const {
    findRelevantTransaction,
    evaluateEvidence
} = require("./transaction.service");

const {
    classifyCase
} = require("./classification.service");

const {
    buildResponse
} = require("./response.service");

const {
    applySafetyRules,
    validateResponseSchema
} = require("../utils/safety");


async function investigateTicket(request) {

    const normalizedRequest = {
        ...request,
        transaction_history: request.transaction_history || []
    };

    // 1. Understand the natural-language complaint using Gemini.
    const signals = await analyzeComplaint(
        normalizedRequest.complaint
    );

    // Prefer the language explicitly provided by the harness.
    if (normalizedRequest.language) {
        signals.language = normalizedRequest.language;
    }

    // 2. Find the relevant transaction using backend logic.
    const match = findRelevantTransaction(
        signals,
        normalizedRequest.transaction_history
    );

    // 3. Evaluate the evidence.
    const evidenceVerdict = evaluateEvidence(
        signals.caseType,
        match
    );

    // 4. Classify, assign severity and route.
    const classification = classifyCase(
        normalizedRequest,
        signals,
        evidenceVerdict,
        match
    );

    // 5. Generate the response fields.
    let response = buildResponse(
        normalizedRequest,
        signals,
        match,
        evidenceVerdict,
        classification
    );

    // 6. Apply safety rules.
    response = applySafetyRules(response);

    // 7. Validate the final JSON.
    const valid = validateResponseSchema(
        response,
        normalizedRequest
    );

    if (!valid) {
        throw new Error("Final response validation failed.");
    }

    return response;
}

module.exports = {
    investigateTicket
};
