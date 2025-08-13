const jwt = require("jsonwebtoken");

function roles(rollar){
  return function check(req, res, next){
    const token = req.headers.authorization?.split(' ')?.[1];
    if(!token) res.status(401).json({message: "token not exists"});

    try{
      const data = jwt.verify(token, 'hi')
      if(rollar.includes(data.role)){
        req.user = {data}
      }
      next();
    }catch(e){
      res.status(401).json(e);
    }
  }

}
module.exports = roles;