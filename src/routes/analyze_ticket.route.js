const express = require('express')
const router = express.Router()

const analyzeTicketController = require('../controllers/analyze_ticket.controller')

router.post("/",analyzeTicketController.ticketAnalysis)

module.exports = router