const jwt = require('jsonwebtoken');
const User = require('../Models/User')

const protect = async (req, res, next) => {
    let roken = req.headers.authorization && req.headers.authorization.startsWith('Bearer') ? req.headers.authorization.split('')[1] : null;
    
}