
const {
    TRANSACTION_TYPES,
    TRANSACTION_STATUSES,
    ALLOWED_CHANNELS,
    ALLOWED_LANGUAGES,
    ALLOWED_USER_TYPES
} = require("./taxonomy");

function validateTicketRequest(body) {

    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return {
            valid: false,
            statusCode: 400,
            message: "Request body must be a JSON object."
        };
    }

    // Required fields
    if (
        typeof body.ticket_id !== "string" ||
        !body.ticket_id.trim() ||
        typeof body.complaint !== "string"
    ) {
        return {
            valid: false,
            statusCode: 400,
            message: "ticket_id and complaint are required."
        };
    }

    if (!body.complaint.trim()) {
        return {
            valid: false,
            statusCode: 422,
            message: "Complaint cannot be empty."
        };
    }

    // Optional fields
    if (
        body.language !== undefined &&
        !ALLOWED_LANGUAGES.includes(body.language)
    ) {
        return {
            valid: false,
            statusCode: 400,
            message: "Invalid language."
        };
    }

    if (
        body.channel !== undefined &&
        !ALLOWED_CHANNELS.includes(body.channel)
    ) {
        return {
            valid: false,
            statusCode: 400,
            message: "Invalid channel."
        };
    }

    if (
        body.user_type !== undefined &&
        !ALLOWED_USER_TYPES.includes(body.user_type)
    ) {
        return {
            valid: false,
            statusCode: 400,
            message: "Invalid user_type."
        };
    }

    if (
        body.campaign_context !== undefined &&
        typeof body.campaign_context !== "string"
    ) {
        return {
            valid: false,
            statusCode: 400,
            message: "campaign_context must be a string."
        };
    }

    if (
        body.metadata !== undefined &&
        (
            body.metadata === null ||
            typeof body.metadata !== "object" ||
            Array.isArray(body.metadata)
        )
    ) {
        return {
            valid: false,
            statusCode: 400,
            message: "metadata must be an object."
        };
    }

    // Transaction history
    if (
        body.transaction_history !== undefined &&
        !Array.isArray(body.transaction_history)
    ) {
        return {
            valid: false,
            statusCode: 400,
            message: "transaction_history must be an array."
        };
    }

    const history = body.transaction_history || [];

    for (let i = 0; i < history.length; i++) {

        const tx = history[i];

        if (!tx || typeof tx !== "object" || Array.isArray(tx)) {
            return {
                valid: false,
                statusCode: 400,
                message: `Invalid transaction at index ${i}.`
            };
        }

        if (
            typeof tx.transaction_id !== "string" ||
            !tx.transaction_id.trim() ||
            typeof tx.timestamp !== "string" ||
            !Number.isFinite(Date.parse(tx.timestamp)) ||
            !TRANSACTION_TYPES.includes(tx.type) ||
            typeof tx.amount !== "number" ||
            !Number.isFinite(tx.amount) ||
            tx.amount < 0 ||
            typeof tx.counterparty !== "string" ||
            !TRANSACTION_STATUSES.includes(tx.status)
        ) {
            return {
                valid: false,
                statusCode: 400,
                message: `Invalid transaction fields at index ${i}.`
            };
        }
    }

    return {
        valid: true
    };
}

module.exports = {
    validateTicketRequest
};
