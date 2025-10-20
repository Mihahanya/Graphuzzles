let express = require('express');
let router = express.Router();

/* GET home page. */
router.get('/solving', function(req, res, next) {
  res.render('solving', { title: 'Graphuzzles', cssFile: 'constructor' });
});

module.exports = router;
