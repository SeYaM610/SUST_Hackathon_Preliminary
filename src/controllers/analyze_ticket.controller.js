const {
    validateTicketRequest
} = require("../utils/validation");

const {
    investigateTicket
} = require("../services/investigation.service");

ticketAnalysis = async(req,res)=> {
    try {

        // 1. Validate incoming request.
        const validation = validateTicketRequest(req.body);

        if (!validation.valid) {
            return res.status(validation.statusCode).json({
                error: validation.message
            });
        }

        // 2. Run the investigation.
        const result = await investigateTicket(req.body);

        // 3. Return the structured response.
        return res.status(200).json(result);

    } catch (error) {

        console.error("Ticket analysis error:", error.message);

        return res.status(500).json({
            error: "Unable to analyze ticket."
        });
    }
}

module.exports = {
    ticketAnalysis
}