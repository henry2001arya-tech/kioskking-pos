const jwt = require('jsonwebtoken')

function auth(req, res, next) {

  try {

    // GET AUTH HEADER

    const authHeader =
      req.headers.authorization

    // NO TOKEN

    if (!authHeader) {

      return res.status(401).json({
        error: 'No token provided'
      })
    }

    // GET TOKEN

    const token =
      authHeader.split(' ')[1]

    // VERIFY TOKEN

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    )

    // SAVE USER DATA

    req.user = decoded

    // NEXT

    next()

  } catch (err) {

    console.log(err)

    return res.status(401).json({
      error: 'Invalid token'
    })
  }
}

module.exports = auth