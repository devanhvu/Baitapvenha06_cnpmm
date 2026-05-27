const httpStatus = require("http-status").status || require("http-status");




const fetchAccountAPI = async (req, res) => {
    const user = req.user
    res.status(httpStatus[200]).json({
        data: {
            user
        }
    }
    )
}

export default {
    fetchAccountAPI
}