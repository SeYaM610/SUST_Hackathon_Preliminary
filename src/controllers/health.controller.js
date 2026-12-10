healthStatus = async(req,res)=> {
    res.status(200).json({
    status: 'ok',
    uptime: process.uptime(),
    // timestamp: Date.now(),
  });
}

module.exports = {
    healthStatus
}