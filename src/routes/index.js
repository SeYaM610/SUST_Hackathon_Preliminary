const express = require('express')
const router = express.Router()

const healthRoutes = require("./health.route")
const analyzeTicketRoutes = require("./analyze_ticket.route")

router.use("/health",healthRoutes)
router.use("/analyze-ticket",analyzeTicketRoutes)

module.exports = router